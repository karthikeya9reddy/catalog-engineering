import {canonical,fail,qty,type Table,type Diagnostic} from '../data';
import {assertQualityTable,exactAmount,isoDate,knownIdentity} from './profile';
export const fieldTypes=['TEXT','DECIMAL','INTEGER','ISO_DATE','BOOLEAN'] as const;
export type FieldType=typeof fieldTypes[number];
export type FieldSpec={id:string;role:'IDENTITY'|'PROTECTED'|'SUPPLIER_METADATA';sourceColumnRef:string;label:string;type:FieldType;required:boolean;allowBlank:boolean};
export type QualitySchema={schemaVersion:1;id:string;projectId:string;revision:number;name:string;fieldSpecs:FieldSpec[];uniqueKeys:string[][];extraFields:'ALLOW'|'WARN'|'BLOCK'};
export const qualityKinds=['REQUIRED','FIELD_TYPE','VALUE_IN_SET','LENGTH_RANGE','NUMERIC_RANGE','UNIQUE_TUPLE','MAX_INVALID_SHARE_BPS','REQUIRED_FIELDS_TOGETHER','RELATION_EXISTS'] as const;
export type QualityKind=typeof qualityKinds[number];
export type QualityRule={id:string;kind:QualityKind;severity:Diagnostic['severity'];fieldIds:string[];parameters:Record<string,unknown>};
export type QualitySuite={schemaVersion:1;id:string;revision:number;name:string;rules:QualityRule[]};
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v:unknown,max=120):v is string=>typeof v==='string'&&!!v.trim()&&v.length<=max;
const int=(v:unknown,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max;
const exact=(v:unknown,ks:string[]):v is Record<string,unknown>=>obj(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const error=(s:string):never=>fail('QUALITY_CONFIG',s);
export function safeQualityJson(value:unknown,bytes=256*1024){
 let count=0;const visit=(v:unknown,d:number)=>{
  if(++count>100000||d>16)error('Configuration complexity exceeded');
  if(v===null||typeof v==='boolean'||typeof v==='string'||typeof v==='number'&&Number.isFinite(v))return;
  if(!v||typeof v!=='object'||!Array.isArray(v)&&Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)error('Invalid JSON value');
  for(const k of Object.keys(v as object)){if(['constructor','prototype','__proto__'].includes(k))error('Forbidden property');const desc=Object.getOwnPropertyDescriptor(v,k);if(!desc||!('value' in desc))error('Invalid property');visit(desc!.value,d+1)}
 };visit(value,0);if(new TextEncoder().encode(canonical(value)).byteLength>bytes)error('Configuration byte limit');
}
// Deliberately conservative: metadata eligibility is explicit and limited to safe descriptive labels.
// Any identity/key mapping overrides the label, including custom-named identity fields.
const metadataHeader=(h:string)=>/^(category|category label|brand display label|color label|colour label)$/i.test(h.trim());
export const repairEligible=(f:FieldSpec,s:QualitySchema,protectedColumns:string[]=[])=>f.role==='SUPPLIER_METADATA'&&f.type==='TEXT'&&metadataHeader(f.sourceColumnRef)&&!knownIdentity(f.sourceColumnRef)&&!protectedColumns.includes(f.sourceColumnRef)&&!s.uniqueKeys.some(k=>k.includes(f.id));
export function validateSchema(value:unknown):QualitySchema{
 safeQualityJson(value);
 if(!exact(value,['schemaVersion','id','projectId','revision','name','fieldSpecs','uniqueKeys','extraFields'])||value.schemaVersion!==1||!str(value.id)||!str(value.projectId)||!str(value.name)||!int(value.revision)||!value.revision||!Array.isArray(value.fieldSpecs)||!value.fieldSpecs.length||value.fieldSpecs.length>100||!Array.isArray(value.uniqueKeys)||value.uniqueKeys.length>100||!['ALLOW','WARN','BLOCK'].includes(String(value.extraFields)))error('Invalid schema');
 const s=value as QualitySchema,ids=new Set<string>(),refs=new Set<string>();
 for(const f of s.fieldSpecs){
  if(!exact(f,['id','role','sourceColumnRef','label','type','required','allowBlank'])||!str(f.id)||!str(f.label)||!str(f.sourceColumnRef,65536)||ids.has(f.id)||refs.has(f.sourceColumnRef)||!['IDENTITY','PROTECTED','SUPPLIER_METADATA'].includes(f.role)||!fieldTypes.includes(f.type)||typeof f.required!=='boolean'||typeof f.allowBlank!=='boolean')error('Invalid or duplicate field');
  if((f.role==='IDENTITY'||knownIdentity(f.sourceColumnRef))&&f.type!=='TEXT')error('Identity fields must remain TEXT');
  ids.add(f.id);refs.add(f.sourceColumnRef);
 }
 const tuples=new Set<string>();
 for(const key of s.uniqueKeys){if(!Array.isArray(key)||!key.length||key.length>100||new Set(key).size!==key.length||key.some(k=>!ids.has(k))||tuples.has(canonical([...key].sort())))error('Invalid or duplicate unique key');tuples.add(canonical([...key].sort()))}
 for(const f of s.fieldSpecs)if(f.role==='SUPPLIER_METADATA'&&!repairEligible(f,s))error('Unknown or protected metadata mapping');
 return structuredClone(s);
}
export function validateQualitySuite(value:unknown,schema:QualitySchema):QualitySuite{
 safeQualityJson(value,1024*1024);
 if(!exact(value,['schemaVersion','id','revision','name','rules'])||value.schemaVersion!==1||!str(value.id)||!str(value.name)||!int(value.revision)||!value.revision||!Array.isArray(value.rules)||value.rules.length>100)error('Invalid suite');
 const s=value as QualitySuite,prior=new Map<string,QualityRule>(),fields=new Set(schema.fieldSpecs.map(f=>f.id));
 for(const r of s.rules){
  if(!exact(r,['id','kind','severity','fieldIds','parameters'])||!str(r.id)||prior.has(r.id)||/^(schema-|key-|extra-fields)/.test(r.id)||/-(missing|ambiguous)$/.test(r.id)||!qualityKinds.includes(r.kind)||!['BLOCK','WARN','INFO'].includes(r.severity)||!Array.isArray(r.fieldIds)||r.fieldIds.length>100||new Set(r.fieldIds).size!==r.fieldIds.length||r.fieldIds.some(f=>!fields.has(f))||!obj(r.parameters))error('Unknown or invalid quality rule');
  const p=r.parameters;
  if(r.kind==='MAX_INVALID_SHARE_BPS'){if(r.fieldIds.length||!exact(p,['limit','ruleId'])||!int(p.limit,10000)||typeof p.ruleId!=='string'||!['FIELD_TYPE','VALUE_IN_SET','LENGTH_RANGE','NUMERIC_RANGE'].includes(prior.get(p.ruleId)?.kind??''))error('Invalid prior field rule reference')}
  else{
   if(!r.fieldIds.length||!['UNIQUE_TUPLE','REQUIRED_FIELDS_TOGETHER','RELATION_EXISTS'].includes(r.kind)&&r.fieldIds.length!==1)error('Invalid field scope');
   if(r.kind==='FIELD_TYPE'){if(!exact(p,['type'])||!fieldTypes.includes(p.type as FieldType))error('Invalid type')}
   else if(r.kind==='VALUE_IN_SET'){if(!exact(p,['values'])||!Array.isArray(p.values)||!p.values.length||p.values.length>100||p.values.some(v=>typeof v!=='string')||new TextEncoder().encode(canonical(p.values)).byteLength>65536)error('Invalid literal set')}
   else if(r.kind==='LENGTH_RANGE'){if(!exact(p,['min','max'])||!int(p.min,65536)||!int(p.max,65536)||p.min>p.max)error('Invalid length range')}
   else if(r.kind==='NUMERIC_RANGE'){if(!exact(p,['min','max'])||typeof p.min!=='string'||typeof p.max!=='string'||exactAmount(p.min)===undefined||exactAmount(p.max)===undefined||exactAmount(p.min)!>exactAmount(p.max)!)error('Invalid numeric range')}
   else if(r.kind==='RELATION_EXISTS'){if(!exact(p,['referenceId'])||!str(p.referenceId))error('Explicit local reference required')}
   else if(!exact(p,[]))error('Unexpected parameters');
  }
  prior.set(r.id,r);
 }
 return structuredClone(s);
}
export function fieldMatches(value:string,type:FieldType){switch(type){case 'TEXT':return true;case 'DECIMAL':return exactAmount(value)!==undefined;case 'INTEGER':try{qty(value);return true}catch{return false}case 'ISO_DATE':return isoDate(value);case 'BOOLEAN':return /^(true|false)$/i.test(value)}}
export const present=(v:string|undefined):boolean=>v!==undefined&&!!v.trim();
export const literalSetContains=(v:string,values:readonly string[])=>values.includes(v);
export function textLengthRange(v:string,min:number,max:number){const length=Array.from(v).length;return length>=min&&length<=max}
export type QualityCheck={ruleId:string;severity:Diagnostic['severity'];status:'PASS'|'FAIL'|'NA';count:number;rows:number[];numerator:number;denominator:number;groups?:number;reason?:string;rowPreviewTruncated?:boolean};
function check(id:string,severity:Diagnostic['severity'],rows:number[],denominator:number,reason?:string,groups?:number):QualityCheck{return {ruleId:id,severity,status:reason?'NA':rows.length?'FAIL':'PASS',count:rows.length,rows,numerator:rows.length,denominator,...(groups===undefined?{}:{groups}),...(reason?{reason}:{})}}
export function qualityChecks(t:Table,rawSchema:QualitySchema,rawSuite:QualitySuite,refs:Record<string,{table:Table;columns:string[]}>={},detailRule?:string){
 assertQualityTable(t);const schema=validateSchema(rawSchema),suite=validateQualitySuite(rawSuite,schema),checks:QualityCheck[]=[],indices=new Map(schema.fieldSpecs.map(f=>[f.id,t.headers.indexOf(f.sourceColumnRef)]));
 let relationBudget=500000;
 const indicesOf=(ids:string[])=>ids.map(id=>indices.get(id)??-1);
 const tuple=(cs:number[],id:string,severity:Diagnostic['severity'])=>{
  if(cs.includes(-1))return check(id,severity,[],0,'Required mapping unavailable');
  const groups=new Map<string,number[]>(),missing:number[]=[];let eligible=0;
  t.rows.forEach((r,i)=>{const vals=cs.map(c=>r[c]);if(!vals.every(present)){missing.push(i+1);return}eligible++;const key=canonical(vals),group=groups.get(key)??[];group.push(i+1);groups.set(key,group)});
  const d=[...groups.values()].filter(a=>a.length>1);if(missing.length)checks.push(check(id+'-missing','BLOCK',missing,t.rows.length));return check(id,severity,d.flat().sort((a,b)=>a-b),eligible,eligible?undefined:'No complete key',d.length);
 };
 for(const f of schema.fieldSpecs){const c=indices.get(f.id)!;if(c===-1){if(f.required)checks.push(check('schema-'+f.id,'BLOCK',[],0,'Required field unmapped'));continue}
  const numericIdentity=(f.role==='IDENTITY'||knownIdentity(f.sourceColumnRef)||schema.uniqueKeys.some(k=>k.includes(f.id)));
  const affected:number[]=[];t.rows.forEach((r,i)=>{const v=r[c];if(numericIdentity&&t.numeric?.[i]?.includes(c)||(!present(v)?!f.allowBlank||f.required:!fieldMatches(v,f.type)))affected.push(i+1)});checks.push(check('schema-'+f.id,'BLOCK',affected,t.rows.length,t.rows.length?undefined:'No data rows'));
 }
 schema.uniqueKeys.forEach((k,i)=>checks.push(tuple(indicesOf(k),'key-'+(i+1),'BLOCK')));
 const extra=t.headers.filter(h=>!schema.fieldSpecs.some(f=>f.sourceColumnRef===h));
 if(extra.length&&schema.extraFields!=='ALLOW')checks.push({...check('extra-fields',schema.extraFields,[],t.headers.length),status:'FAIL',count:extra.length,numerator:extra.length});
 for(const r of suite.rules){
  const cs=indicesOf(r.fieldIds),p=r.parameters;
  if(cs.includes(-1)){checks.push(check(r.id,r.severity,[],0,'Required mapping unavailable'));continue}
  if(r.kind==='UNIQUE_TUPLE'){checks.push(tuple(cs,r.id,r.severity));continue}
  if(r.kind==='MAX_INVALID_SHARE_BPS'){const prev=checks.find(c=>c.ruleId===p.ruleId);if(!prev||!prev.denominator||prev.status==='NA'){checks.push(check(r.id,r.severity,[],0,'No eligible denominator'));continue}const pass=BigInt(prev.numerator)*10000n<=BigInt(prev.denominator)*BigInt(p.limit as number);checks.push({...check(r.id,r.severity,pass?[]:prev.rows,prev.denominator),numerator:prev.numerator,status:pass?'PASS':'FAIL'});continue}
  let reference:Map<string,number>|undefined;
  if(r.kind==='RELATION_EXISTS'){
   const ref=Object.hasOwn(refs,String(p.referenceId))?refs[String(p.referenceId)]:undefined;
   if(!ref||ref.columns.length!==cs.length||new Set(ref.columns).size!==ref.columns.length){checks.push(check(r.id,r.severity,[],0,'Explicit reference unavailable'));continue}assertQualityTable(ref.table);if(ref.table.rows.length+t.rows.length>relationBudget){checks.push(check(r.id,r.severity,[],0,'Reference index budget exceeded'));continue}relationBudget-=ref.table.rows.length+t.rows.length;
   const rc=ref.columns.map(c=>ref.table.headers.indexOf(c));if(rc.includes(-1)||ref.table.numeric?.some(row=>rc.some(c=>row.includes(c)))||t.numeric?.some(row=>cs.some(c=>row.includes(c)))){checks.push(check(r.id,r.severity,[],0,'Reference mapping unavailable or numeric identity'));continue}
   reference=new Map();for(const row of ref.table.rows){const vals=rc.map(c=>row[c]);if(vals.every(present)){const key=canonical(vals);reference.set(key,(reference.get(key)??0)+1)}}
  }
  const affected:number[]=[],ambiguous:number[]=[];let eligible=0;
  t.rows.forEach((row,i)=>{const vals=cs.map(c=>row[c]),v=vals[0],has=vals.every(present);if(!has&&!['REQUIRED','REQUIRED_FIELDS_TOGETHER'].includes(r.kind))return;eligible++;
   let pass=true;switch(r.kind){case 'REQUIRED':pass=has;break;case 'FIELD_TYPE':pass=fieldMatches(v,p.type as FieldType);break;case 'VALUE_IN_SET':pass=literalSetContains(v,p.values as string[]);break;case 'LENGTH_RANGE':{pass=textLengthRange(v,Number(p.min),Number(p.max));break}case 'NUMERIC_RANGE':{const n=exactAmount(v);pass=n!==undefined&&n>=exactAmount(p.min as string)!&&n<=exactAmount(p.max as string)!;break}case 'REQUIRED_FIELDS_TOGETHER':pass=has||vals.every(v=>!present(v));break;case 'RELATION_EXISTS':{const count=reference?.get(canonical(vals))??0;if(count>1){ambiguous.push(i+1);pass=true}else pass=count===1;break}}
   if(!pass)affected.push(i+1);
  });checks.push(check(r.id,r.severity,affected,eligible,eligible?undefined:'No eligible rows'));if(ambiguous.length)checks.push(check(r.id+'-ambiguous',r.severity,ambiguous,eligible));
 }
 const failures=checks.filter(c=>c.status!=='PASS'),rows=new Set<number>();for(const c of failures)for(const r of c.rows)rows.add(r);let remaining=1000;const bounded=checks.map(c=>{const p=c.ruleId===detailRule?c.rows:c.rows.slice(0,remaining);if(c.ruleId!==detailRule)remaining-=p.length;return {...c,rows:p,rowPreviewTruncated:p.length<c.rows.length}});return {checks:bounded,coverage:checks.some(c=>c.status==='NA')?'PARTIAL' as const:'FULL' as const,blocked:failures.some(c=>c.severity==='BLOCK'),warnings:failures.some(c=>c.severity==='WARN'),eventCount:failures.reduce((n,c)=>n+c.count,0),affectedRows:rows.size};
}

/** Portable configuration never carries source rows, project identity or approvals. */
export function portableQualityConfig(schema:QualitySchema,suite:QualitySuite){
 const {projectId,...portable}=validateSchema(schema);void projectId;
 return canonical({schemaVersion:1,kind:'CE_QUALITY_CONFIG',schema:portable,suite:validateQualitySuite(suite,schema)});
}
export function importQualityConfig(text:string,projectId:string){
 if(new TextEncoder().encode(text).byteLength>1024*1024||!str(projectId))error('Portable configuration exceeds limit');
 let value:unknown;try{value=JSON.parse(text)}catch{error('Malformed JSON')}
 safeQualityJson(value,1024*1024);
 if(!exact(value,['schemaVersion','kind','schema','suite'])||value.schemaVersion!==1||value.kind!=='CE_QUALITY_CONFIG'||!obj(value.schema)||Object.hasOwn(value.schema,'projectId'))error('Unsupported portable configuration');
 const config=value as {schema:Record<string,unknown>;suite:unknown};
 const old=validateSchema({...config.schema,projectId}),suite=validateQualitySuite(config.suite,old);
 const fieldIds=new Map(old.fieldSpecs.map(f=>[f.id,crypto.randomUUID()])),ruleIds=new Map(suite.rules.map(r=>[r.id,crypto.randomUUID()]));
 const schema=validateSchema({...old,id:crypto.randomUUID(),revision:1,fieldSpecs:old.fieldSpecs.map(f=>({...f,id:fieldIds.get(f.id)!})),uniqueKeys:old.uniqueKeys.map(k=>k.map(f=>fieldIds.get(f)!))});
 return {schema,suite:validateQualitySuite({...suite,id:crypto.randomUUID(),revision:1,rules:suite.rules.map(r=>({...r,id:ruleIds.get(r.id)!,fieldIds:r.fieldIds.map(f=>fieldIds.get(f)!),parameters:r.kind==='MAX_INVALID_SHARE_BPS'?{...r.parameters,ruleId:ruleIds.get(String(r.parameters.ruleId))!}:r.parameters}))},schema)};
}

/** Cheap shared prerequisite check; worker still validates all draft integrity and rules. */
export function candidatePrerequisite(table:Table,schema:QualitySchema):string|null{
 if(!table.rows.length)return 'Empty source cannot become a candidate';
 if(!schema.uniqueKeys.some(k=>k.every(id=>schema.fieldSpecs.find(f=>f.id===id)?.role==='IDENTITY')))return 'Explicit identity key required before candidate export';
 if(table.numeric?.some(r=>r.length))return 'Numeric worksheet cells may lose formatting; convert them to text in source workbook first';
 return null;
}
