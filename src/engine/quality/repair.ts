import {evaluatePolicies} from '../intelligence/policy';
import {canonical,csv,digest,fail,type Table} from '../data';
import {validateSchema,repairEligible,type QualitySchema,type QualitySuite} from './schema';
import {assertQualityTable} from './profile';
export type RepairRequest={fieldId:string;rows:number[];kind:'TRIM'|'COLLAPSE_ASCII_SPACES'|'REPLACE_EXACT_TEXT'|'SET_EXPLICIT_TEXT';value?:string;old?:string;reason:string};
type Cell={row:number;column:number;before:string;after:string};
type Delta={cells:Cell[];reason?:string};
export type RepairPlan={sourceDigest:string;draftDigest:string;revision:number;schemaDigest:string;request:RepairRequest;cells:Cell[]};
export type Draft={source:Table;current:Table;sourceDigest:string;draftDigest:string;schemaDigest:string;revision:number;undo:Delta[];redo:Delta[];redoDiscarded:boolean};
const bytes=(x:unknown)=>new TextEncoder().encode(canonical(x)).byteLength;
const err=(s:string):never=>fail('REPAIR',s);
const tableDigest=(t:Table)=>digest({hash:t.hash,headers:t.headers,rows:t.rows,sheet:t.sheet??null,numeric:t.numeric??null,...(t.sourceCoordinates?{sourceCoordinates:t.sourceCoordinates}:{})});
export async function validateDraft(d:Draft,s:QualitySchema){
 assertQualityTable(d.source);assertQualityTable(d.current);
 if(d.sourceDigest!==await tableDigest(d.source)||d.draftDigest!==await tableDigest(d.current)||d.schemaDigest!==await digest(validateSchema(s)))err('Draft/source/schema revision mismatch');
 if(!Number.isSafeInteger(d.revision)||d.revision<1||d.source.hash!==d.current.hash||canonical(d.source.headers)!==canonical(d.current.headers)||d.source.rows.length!==d.current.rows.length||canonical(d.source.numeric)!==canonical(d.current.numeric)||canonical(d.source.sourceCoordinates)!==canonical(d.current.sourceCoordinates))err('Structure or protected provenance changed');
 const allowed=new Set(s.fieldSpecs.filter(f=>repairEligible(f,s)).map(f=>d.source.headers.indexOf(f.sourceColumnRef)));
 for(let i=0;i<d.source.rows.length;i++)for(let c=0;c<d.source.headers.length;c++)if(!allowed.has(c)&&d.source.rows[i][c]!==d.current.rows[i][c])err('Protected field changed');
 if(!Array.isArray(d.undo)||!Array.isArray(d.redo)||d.undo.length+d.redo.length>20||bytes([d.undo,d.redo])>10*1024*1024)err('Undo budget reached');
 // Replay the bounded approval history; altered metadata cannot bypass the plan/approval path.
 const values=new Map<number,string>();
 const replay=(delta:Delta)=>{if(!Array.isArray(delta.cells)||delta.cells.length>10000||!delta.cells.length)err('Invalid repair history');const seen=new Set<number>();for(const c of delta.cells){const i=c.row-1,key=i*d.source.headers.length+c.column;if(!Number.isSafeInteger(i)||i<0||i>=d.source.rows.length||!allowed.has(c.column)||seen.has(key)||typeof c.before!=='string'||typeof c.after!=='string'||c.before===c.after||(values.get(key)??d.source.rows[i][c.column])!==c.before)err('Invalid repair history');seen.add(key);values.set(key,c.after)}};
 for(const delta of d.undo)replay(delta);
 for(let i=0;i<d.source.rows.length;i++)for(const c of allowed)if((values.get(i*d.source.headers.length+c)??d.source.rows[i][c])!==d.current.rows[i][c])err('Unapproved metadata change');
 for(const delta of [...d.redo].reverse())replay(delta);

}
export async function createDraft(source:Table,schema:QualitySchema):Promise<Draft>{
 assertQualityTable(source);const schemaDigest=await digest(validateSchema(schema)),sourceDigest=await tableDigest(source);
 const immutable=structuredClone(source);return {source:immutable,current:immutable,sourceDigest,draftDigest:sourceDigest,schemaDigest,revision:1,undo:[],redo:[],redoDiscarded:false};
}
export async function planRepair(d:Draft,s:QualitySchema,r:RepairRequest):Promise<RepairPlan>{
 await validateDraft(d,s);const f=s.fieldSpecs.find(f=>f.id===r.fieldId);
 if(!f||!repairEligible(f,s))err('Unknown or protected field');
 const c=d.current.headers.indexOf(f!.sourceColumnRef);
 if(c<0||!Array.isArray(r.rows)||!r.rows.length||r.rows.length>10000||new Set(r.rows).size!==r.rows.length||r.rows.some(i=>!Number.isSafeInteger(i)||i<1||i>d.current.rows.length)||typeof r.reason!=='string'||!r.reason.trim()||r.reason.length>500||!['TRIM','COLLAPSE_ASCII_SPACES','REPLACE_EXACT_TEXT','SET_EXPLICIT_TEXT'].includes(r.kind))err('Invalid repair scope');
 if(['SET_EXPLICIT_TEXT','REPLACE_EXACT_TEXT'].includes(r.kind)&&(typeof r.value!=='string'||r.value.length>65536)||r.kind==='REPLACE_EXACT_TEXT'&&(typeof r.old!=='string'||r.old.length>65536))err('Explicit literal required');
 const cells:Cell[]=[];let size=0;
 for(const row of [...r.rows].sort((a,b)=>a-b)){const before=d.current.rows[row-1][c];let after=before;
  switch(r.kind){case 'TRIM':after=before.trim();break;case 'COLLAPSE_ASCII_SPACES':after=before.replace(/(?<=\S) {2,}(?=\S)/g,' ');break;case 'REPLACE_EXACT_TEXT':if(before!==r.old)err('Exact replacement source mismatch');after=r.value!;break;case 'SET_EXPLICIT_TEXT':after=r.value!;break}
  if(before===after)continue;
  size+=new TextEncoder().encode(after).byteLength;if(size>1024*1024)err('Replacement byte budget exceeded');
  cells.push({row,column:c,before,after});
 }
 if(!cells.length)err('No changed cells in plan');
 return {sourceDigest:d.sourceDigest,draftDigest:d.draftDigest,revision:d.revision,schemaDigest:d.schemaDigest,request:structuredClone(r),cells};
}
async function change(d:Draft,s:QualitySchema,delta:Delta,reverse:boolean,undo:Delta[],redo:Delta[],discarded=false){
 const rows=d.current.rows.slice();const copied=new Set<number>();
 for(const c of delta.cells){const i=c.row-1,field=s.fieldSpecs.find(f=>d.current.headers[c.column]===f.sourceColumnRef);if(!field||!repairEligible(field,s)||!rows[i]||rows[i][c.column] !== (reverse?c.after:c.before))err('Invalid or stale cell');if(!copied.has(i)){rows[i]=rows[i].slice();copied.add(i)}rows[i][c.column]=reverse?c.before:c.after}
 const current={...d.current,rows},next:Draft={...d,current,draftDigest:await tableDigest(current),revision:d.revision+1,undo,redo,redoDiscarded:discarded};await validateDraft(next,s);return next;
}
export async function applyRepair(d:Draft,s:QualitySchema,p:RepairPlan,approved:boolean){
 if(approved!==true)err('Explicit approval required');
 if(p.revision!==d.revision||p.draftDigest!==d.draftDigest)err('stale plan');
 const fresh=await planRepair(d,s,p.request);if(canonical(p)!==canonical(fresh))err('Plan no longer matches exact preview');
 if(d.undo.length>=20||bytes([...d.undo,{cells:fresh.cells}])>10*1024*1024)err('Undo budget reached; start another session');
 const delta={cells:fresh.cells,reason:fresh.request.reason};return change(d,s,delta,false,[...d.undo,delta],[],!!d.redo.length);
}
export async function moveRepair(d:Draft,s:QualitySchema,direction:'undo'|'redo'){
 await validateDraft(d,s);if(direction!=='undo'&&direction!=='redo')err('Unknown history operation');
 const source=direction==='undo'?d.undo:d.redo,delta=source.at(-1);if(!delta)err('No revision available');
 return direction==='undo'?change(d,s,delta!,true,d.undo.slice(0,-1),[...d.redo,delta!]):change(d,s,delta!,false,[...d.undo,delta!],d.redo.slice(0,-1));
}
export async function candidateExport(d:Draft,s:QualitySchema,suite:QualitySuite,explicit:boolean,warningsConfirmed:boolean,references?:Record<string,{table:Table;columns:string[]}>){
 if(explicit!==true)err('Explicit candidate download required');await validateDraft(d,s);
 if(!d.current.rows.length)err('Empty source cannot become a candidate');
 if(!s.uniqueKeys.some(k=>k.every(id=>s.fieldSpecs.find(f=>f.id===id)?.role==='IDENTITY')))err('Explicit identity key required before candidate export');
 if(d.current.numeric?.some(r=>r.length))err('Numeric worksheet cells may lose formatting; convert them to text in source workbook first');
 const analysis=evaluatePolicies({kind:'DATASET',table:d.current,schema:s,suite,references});
 if(analysis.blocked||analysis.warnings&&warningsConfirmed!==true)err('Blocking or unacknowledged quality checks');
 const content=csv([d.current.headers,...d.current.rows]);
 return {filename:'CE_DERIVED_SUPPLIER_NOT_FOR_STORE_IMPORT.csv',content,manifest:{schemaVersion:1,status:'DRAFT_CANDIDATE_VALIDATED',sourceDigest:d.source.hash,draftDigest:d.draftDigest,schemaRevision:s.revision,suiteRevision:suite.revision,approvedPatchCount:d.undo.reduce((n,x)=>n+x.cells.length,0),coverage:{rows:d.current.rows.length,columns:d.current.headers.length},limitations:['Generic supplier candidate only; not a store import file','Fresh explicit input selection and independent reconciliation required']}};
}

/** Narrow normalized suggestions only; no automatic patch or identity grouping. */
export function metadataGroups(t:Table,rawSchema:QualitySchema,fieldId:string){
 assertQualityTable(t);const s=validateSchema(rawSchema),f=s.fieldSpecs.find(f=>f.id===fieldId);
 if(!f||!repairEligible(f,s))return err('Choose an explicitly eligible metadata field');
 const c=t.headers.indexOf(f.sourceColumnRef);if(c<0)return err('Unmapped field');
 const groups=new Map<string,Map<string,number>>();let distinct=0;
 for(const row of t.rows){const value=row[c],normalized=value.trim().replace(/(?<=\S) {2,}(?=\S)/g,' ');if(!normalized)continue;let group=groups.get(normalized);if(!group){group=new Map();groups.set(normalized,group)}if(!group.has(value)&&++distinct>50000)return {coverage:'UNAVAILABLE' as const,totalGroups:0,groups:[]};group.set(value,(group.get(value)??0)+1)}
 const matches=[...groups].filter(([,v])=>v.size>1);let remaining=1024*1024;const preview: {normalized:string;variants:{value:string;count:number}[];totalVariants:number;totalRows:number}[]=[];
 for(const [normalized,variants] of matches.slice(0,100)){const entry={normalized,variants:[...variants].slice(0,20).map(([value,count])=>({value,count})),totalVariants:variants.size,totalRows:[...variants.values()].reduce((a,b)=>a+b,0)};const size=bytes(entry);if(size>remaining)break;remaining-=size;preview.push(entry)}
 return {coverage:'FULL' as const,totalGroups:matches.length,groups:preview,previewLimited:preview.length<matches.length||preview.some(g=>g.variants.length<g.totalVariants)};
}
