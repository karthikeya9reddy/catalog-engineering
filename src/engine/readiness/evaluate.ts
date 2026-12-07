import {digest,fail,money,type Table,limits} from '../data';
import {diagnoseShopify} from '../shopify';
import {profile,evidenceVersion,ruleEvidence,type Selection} from './profiles';
import {validateSelection} from './plans';
import {safeQualityJson,present,literalSetContains,textLengthRange} from '../quality/schema';
export type Status='PASS_CHECKED'|'FAIL'|'UNKNOWN'|'NOT_APPLICABLE';
export type Check={ruleId:string;field:string;status:Status;checked:number;failed:number;unknown:number;rows:number[];reason:string;evidence:{url:string;section:string;date:string}};
export type ReadinessRequest={table:Table;selections:Selection[];excluded:number[];revision:number;confirmed:boolean};
export function validateTable(t:Table){if(!t||!Array.isArray(t.headers)||!Array.isArray(t.rows)||t.headers.length<1||t.headers.length>limits.cols||t.rows.length>50000||(t.rows.length+1)*t.headers.length>limits.cells||new Set(t.headers).size!==t.headers.length||t.headers.some(h=>typeof h!=='string'||!h.trim()||h.length>limits.cell)||t.rows.some(r=>!Array.isArray(r)||r.length!==t.headers.length||r.some(x=>typeof x!=='string'||x.length>limits.cell)))fail('READINESS','Invalid source table or resource limit');
 if(typeof t.hash!=='string'||t.hash.length>128||t.numeric!==undefined&&(!Array.isArray(t.numeric)||t.numeric.length!==t.rows.length||t.numeric.some(r=>!Array.isArray(r)||new Set(r).size!==r.length||r.some(i=>!Number.isSafeInteger(i)||i<0||i>=t.headers.length))))fail('READINESS','Invalid table metadata');
 if(t.sourceCoordinates){const c=t.sourceCoordinates;if(!['CSV_LOGICAL_RECORD','XLSX_PHYSICAL_ROW'].includes(c.coordinate)||!Number.isSafeInteger(c.headerRecord)||c.headerRecord<1||!Array.isArray(c.dataRecords)||c.dataRecords.length!==t.rows.length||c.dataRecords.some((r,i)=>!Number.isSafeInteger(r)||r<=(i?c.dataRecords[i-1]:c.headerRecord)))fail('READINESS','Invalid source coordinates');}
 let units=0;for(const r of [t.headers,...t.rows])for(const cell of r){units+=cell.length;if(units>50*1024*1024)fail('READINESS','Expanded table exceeds local text budget; split the source')}
}
export const sourceDigest=(t:Table)=>digest(t);
export async function verifyReadinessSource(t:Table,expected:string){
 validateTable(t);if(typeof expected!=='string'||!/^[a-f0-9]{64}$/.test(expected)||await sourceDigest(t)!==expected)fail('READINESS','Source reference changed; rerun readiness checks');
 return true;
}
export const safeUrl=(s:string)=>{if(!/^https?:\/\/[^/?#@]+(?:[/?#]|$)/i.test(s)||/[\s\u0000-\u001f\u007f\\]/u.test(s))return false;try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password}catch{return false}};
export function value(t:Table,r:number,index:number|null|undefined){return index===null||index===undefined?undefined:t.rows[r][index]}
export const record=(t:Table,i:number)=>t.sourceCoordinates?.dataRecords[i]??i+2;
export function checkBudget(rows:number,rules:number){if(rules>300||rows*rules>5_000_000)fail('READINESS_LIMIT','Choose fewer profiles or split the source; no partial check performed')}
export async function evaluateReadiness(q:ReadinessRequest){
 const {table:t}=q;validateTable(t);safeQualityJson({selections:q.selections,excluded:q.excluded,revision:q.revision});if(q.confirmed!==true||!Number.isSafeInteger(q.revision)||q.revision<0||!Array.isArray(q.selections)||q.selections.length<1||q.selections.length>3)fail('READINESS','Confirm one to three profile mappings');
 const selections=q.selections.map(s=>validateSelection(s,t.headers.length));if(new Set(selections.map(s=>s.id)).size!==selections.length)fail('READINESS','Duplicate profile');
 for(const s of selections){for(const f of ['price','retail_price']){const i=s.mapping[f];if(i!==null&&i!==undefined&&/cost|wholesale/i.test(t.headers[i]))fail('READINESS','Known cost column cannot be mapped as retail price')}}
 if(!Array.isArray(q.excluded)||new Set(q.excluded).size!==q.excluded.length||q.excluded.some(i=>!Number.isInteger(i)||i<0||i>=t.headers.length)||selections.some(s=>Object.values(s.mapping).some(i=>i!==null&&q.excluded.includes(i))))fail('READINESS','Invalid exclusions');
 checkBudget(t.rows.length,selections.length*20);
 const results=selections.map(s=>{
  const p=profile(s.id),checks:Check[]=[],affected=new Set<number>();let events=0;
  const add=(ruleId:string,field:string,status:Status,checked:number,failed:number,unknown:number,rows:number[],reason:string)=>{
   const evidence=ruleEvidence(s.id,ruleId);if(status!=='UNKNOWN'&&!evidence.reviewed){status='UNKNOWN';checked=0;failed=0;unknown=t.rows.length;rows=[];reason='Rule evidence not current or verified; execution result disabled'}
   events+=failed;rows.forEach(r=>{if(r>1)affected.add(r)});checks.push({ruleId,field,status,checked,failed,unknown,rows:rows.slice(0,1000),reason,evidence:{url:evidence.url,section:evidence.section,date:evidence.date}})
  };
  const unknown=(id:string,f:string,reason:string)=>add(id,f,'UNKNOWN',0,0,t.rows.length,[],reason);
  const test=(id:string,f:string,fn:(v:string,i:number)=>boolean,reason:string)=>{
   const index=s.mapping[f];if(index===null||index===undefined){unknown(id,f,'Confirm the source column for this field');return}
   const failures:number[]=[];let unc=0;
   t.rows.forEach((r,i)=>{if(t.numeric?.[i]?.includes(index)&&['id','sku','store_id','handle','item_group_id','parent'].includes(f)){unc++;return}if(!fn(r[index],i))failures.push(record(t,i))});
   add(id,f,failures.length?'FAIL':unc||!t.rows.length?'UNKNOWN':'PASS_CHECKED',t.rows.length-unc,failures.length,unc,failures,reason)
  };
  const duplicates=(field:string)=>{
   const idx=s.mapping[field];if(idx===null||idx===undefined){unknown(field+'-unique',field,'No confirmed identity column');return}
   const index=new Map<string,number[]>();let unc=0;t.rows.forEach((r,i)=>{const k=r[idx];if(t.numeric?.[i]?.includes(idx)){unc++;return}if(k){const a=index.get(k)??[];a.push(record(t,i));index.set(k,a)}});
   const rows=[...index.values()].filter(a=>a.length>1).flat();
   add(field+'-unique',field,rows.length?'FAIL':unc||!t.rows.length?'UNKNOWN':'PASS_CHECKED',t.rows.length-unc,rows.length,unc,rows,'Exact nonblank identifiers must be distinct in this snapshot')
  };
  for(const f of p.fields.filter(f=>f.required))if(s.mapping[f.id]===null)unknown(f.id+'-mapping',f.id,'Required mapping missing');
  if(s.id==='google'){
   const scoped=s.context.purpose==='online'&&s.context.country==='US'&&s.context.currency==='USD'&&s.context.language==='en';
   if(!scoped)unknown('context','context','Select standard online US / USD / English scope; other contexts unverified');
   for(const field of ['id','title','description'])test(field+'-present',field,v=>present(v)&&textLengthRange(v,1,field==='id'?50:field==='title'?150:5000),'Missing or outside documented text length');
   duplicates('id');for(const f of ['link','image_link'])test(f+'-syntax',f,safeUrl,'Absolute HTTP(S) URL syntax only; no fetch');
   if(s.mapping.availability!==null&&/^(?:stock|stock quantity|quantity|qty|inventory|inventory quantity)$/i.test(t.headers[s.mapping.availability]))unknown('availability-enum','availability','Stock quantity does not establish availability semantics; map a status column');else test('availability-enum','availability',v=>literalSetContains(v,['in_stock','out_of_stock','preorder','backorder']),'Use an explicit documented availability value');
   if(scoped)test('price-format','price',v=>{const m=/^(\d+(?:\.\d{1,2})?) USD$/.exec(v);if(!m)return false;try{money(m[1]);return true}catch{return false}},'Expected exact supported amount followed by USD; no currency conversion');else unknown('price-format','price','Currency context not supported');
   if(s.mapping.item_group_id!==null){test('group-format','item_group_id',v=>v===''||textLengthRange(v,1,50),'Nonblank group IDs must fit the documented length; grouping semantics unverified');unknown('variant-context','item_group_id','Variant group consistency and required distinguishing attributes need additional evidence');}
  }else if(s.id==='woocommerce'){
   if(s.context.purpose!=='source')unknown('scope','context','Only source snapshot diagnostics supported');
   test('known-type','type',v=>literalSetContains(v,['simple','variable','variation']),'Only simple, variable and variation rows covered; other types outside this subset');
   test('name-present','title',present,'Product name absent');
   if(s.mapping.sku!==null)duplicates('sku');if(s.mapping.store_id!==null)duplicates('store_id');
   const identityRows:number[]=[];t.rows.forEach((_,i)=>{if(!(['sku','store_id'] as const).some(f=>!!value(t,i,s.mapping[f])&&!t.numeric?.[i]?.includes(s.mapping[f]!)))identityRows.push(record(t,i))});
   add('identity-evidence','sku',identityRows.length?'UNKNOWN':'PASS_CHECKED',t.rows.length-identityRows.length,0,identityRows.length,[],'SKU or store-local ID evidence missing; additional identifier rules unverified');
   const skuIndex=new Map<string,number[]>(),idIndex=new Map<string,number[]>();t.rows.forEach((_,i)=>{for(const [f,index] of [['sku',skuIndex],['store_id',idIndex]] as const){const v=value(t,i,s.mapping[f]);if(v&&!t.numeric?.[i]?.includes(s.mapping[f]!)){const existing=index.get(v)??[];existing.push(i);index.set(v,existing)}}});
   const parentFailures:number[]=[],parentUnknown:number[]=[];let parentChecked=0;
   t.rows.forEach((_,i)=>{if(value(t,i,s.mapping.type)!=='variation')return;const v=value(t,i,s.mapping.parent);if(!v||t.numeric?.[i]?.includes(s.mapping.parent!)){parentUnknown.push(record(t,i));return}const candidates=(v.startsWith('id:')?idIndex.get(v.slice(3)):skuIndex.get(v))??[];if(!candidates.length){parentUnknown.push(record(t,i));return}parentChecked++;if(candidates.length!==1||candidates[0]===i||value(t,candidates[0],s.mapping.type)!=='variable')parentFailures.push(record(t,i))});
   add('parent-reference','parent',parentFailures.length?'FAIL':parentUnknown.length?'UNKNOWN':parentChecked?'PASS_CHECKED':s.mapping.type===null?'UNKNOWN':'NOT_APPLICABLE',parentChecked,parentFailures.length,parentUnknown.length,parentFailures,'Variation parent must resolve to one distinct variable product; absent/outside snapshot references remain unknown');
   if(parentUnknown.length) add('parent-coverage','parent','UNKNOWN',0,0,parentUnknown.length,[],'Variation parent absent, unconfirmed, numeric or outside snapshot');
   unknown('version','context','Installed WooCommerce version and variation eligibility unverified');
  }else{
   const direct=p.fields.every(f=>{const i=s.mapping[f.id];return i!==null&&f.aliases.includes(t.headers[i])});
   if(!direct||t.sheet)unknown('shopify-dialect','handle','Original recognized Shopify CSV headers required; mapped translations do not establish native compatibility');
   else{const d=diagnoseShopify(t),rows=d.rows.map(r=>Number(r.row));add('existing-validator','handle',rows.length?'FAIL':t.rows.length?'PASS_CHECKED':'UNKNOWN',t.rows.length,rows.length,0,rows,'Existing narrow Shopify source diagnostic; review original validator for details')}
   if(s.context.purpose==='overwrite'){
    const blank:number[]=[];const protectedCols=t.headers.flatMap((h,i)=>['Vendor','Title','SKU','Variant SKU','Option1 name','Option1 Name','Option1 value','Option1 Value'].includes(h)?[i]:[]);
    t.rows.forEach((r,i)=>{if(protectedCols.some(j=>!r[j].trim())||!['option_name','option_value'].every(f=>s.mapping[f]!==null))blank.push(record(t,i))});
    add('overwrite-risk','handle',blank.length?'FAIL':'UNKNOWN',t.rows.length,blank.length,blank.length?0:t.rows.length,blank,'Blank protected fields or missing option dependencies may overwrite existing data; no overwrite approval');
   }else if(s.context.purpose!=='source')unknown('scope','context','Select source or overwrite risk inspection');
  }
  const coverage=p.fields.map(f=>({field:f.id,status:s.mapping[f.id]!==null?'MAPPED':f.aliases.filter(a=>t.headers.includes(a)).length>1?'AMBIGUOUS':'UNMAPPED',required:f.required}));
  return {id:p.profileId,version:p.profileVersion,context:s.context,scope:p.scope,status:!t.rows.length||checks.some(c=>c.status==='UNKNOWN'||c.unknown>0)?'INCOMPLETE':checks.some(c=>c.status==='FAIL')?'CHECKED_FAIL':'CHECKED_PASS',coverage,checks,events,affectedRows:affected.size,external:p.external};
 });
 const mappingCoverage=t.headers.map((_,i)=>({column:i,profiles:selections.map(s=>({id:s.id,status:q.excluded.includes(i)?'EXCLUDED':Object.values(s.mapping).includes(i)?'REPRESENTED':'NOT_REPRESENTED'}))}));
 const binding=await sourceDigest(t);
 return {schemaVersion:1 as const,revision:q.revision,sourceDigest:binding,runDigest:await digest({sourceDigest:binding,selections,excluded:q.excluded,revision:q.revision,evidenceVersion}),ruleEvidenceVersion:evidenceVersion,rows:t.rows.length,columns:t.headers.length,results,mappingCoverage};
}
export type ReadinessResult=Awaited<ReturnType<typeof evaluateReadiness>>;
