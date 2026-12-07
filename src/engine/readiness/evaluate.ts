import {digest,fail,money,type Table,limits} from '../data';
import {diagnoseShopify} from '../shopify';
import {profile,evidenceVersion,type Selection} from './profiles';
import {validateSelection} from './plans';
import {safeQualityJson} from '../quality/schema';
export type Status='PASS_CHECKED'|'FAIL'|'UNKNOWN'|'NOT_APPLICABLE';
export type Check={ruleId:string;field:string;status:Status;checked:number;failed:number;unknown:number;rows:number[];reason:string;evidence:{url:string;section:string;date:string}};
export type ReadinessRequest={table:Table;selections:Selection[];excluded:number[];revision:number;confirmed:boolean};
export function validateTable(t:Table){if(!t||!Array.isArray(t.headers)||!Array.isArray(t.rows)||t.headers.length<1||t.headers.length>limits.cols||t.rows.length>50000||(t.rows.length+1)*t.headers.length>limits.cells||new Set(t.headers).size!==t.headers.length||t.headers.some(h=>typeof h!=='string'||!h.trim()||h.length>limits.cell)||t.rows.some(r=>!Array.isArray(r)||r.length!==t.headers.length||r.some(x=>typeof x!=='string'||x.length>limits.cell)))fail('READINESS','Invalid source table or resource limit');}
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
  const evidence={url:p.documentUrl,section:p.section,date:'2026-12-07'};
  const add=(ruleId:string,field:string,status:Status,checked:number,failed:number,unknown:number,rows:number[],reason:string)=>{events+=failed;rows.forEach(r=>{if(r>1)affected.add(r)});checks.push({ruleId,field,status,checked,failed,unknown,rows:rows.slice(0,1000),reason,evidence:{...evidence,section:s.id==='google'?(field==='price'||field==='availability'?'Price and availability':field==='item_group_id'?'Detailed product description / Item group ID':'Basic product data'):evidence.section}})};
  const unknown=(id:string,f:string,reason:string)=>add(id,f,'UNKNOWN',0,0,t.rows.length,[],reason);
  const test=(id:string,f:string,fn:(v:string,i:number)=>boolean,reason:string)=>{
   const index=s.mapping[f];if(index===null||index===undefined){unknown(id,f,'Confirm the source column for this field');return}
   const failures:number[]=[];let unc=0;
   t.rows.forEach((r,i)=>{if(t.numeric?.[i]?.includes(index)&&['id','sku','store_id','handle','item_group_id','parent'].includes(f)){unc++;return}if(!fn(r[index],i))failures.push(record(t,i))});
   add(id,f,failures.length?'FAIL':unc||!t.rows.length?'UNKNOWN':'PASS_CHECKED',t.rows.length-unc,failures.length,unc,failures,reason)
  };
  const duplicates=(field:string)=>{
   const idx=s.mapping[field];if(idx===null||idx===undefined){unknown(field+'-unique',field,'No confirmed identity column');return}
   const index=new Map<string,number[]>();t.rows.forEach((r,i)=>{const k=r[idx];if(k){const a=index.get(k)??[];a.push(record(t,i));index.set(k,a)}});
   const rows=[...index.values()].filter(a=>a.length>1).flat();
   add(field+'-unique',field,rows.length?'FAIL':t.rows.length?'PASS_CHECKED':'UNKNOWN',t.rows.length,rows.length,0,rows,'Exact nonblank identifiers must be distinct in this snapshot')
  };
  for(const f of p.fields.filter(f=>f.required))if(s.mapping[f.id]===null)unknown(f.id+'-mapping',f.id,'Required mapping missing');
  if(s.id==='google'){
   const scoped=s.context.purpose==='online'&&s.context.country==='US'&&s.context.currency==='USD'&&s.context.language==='en';
   if(!scoped)unknown('context','context','Select standard online US / USD / English scope; other contexts unverified');
   for(const field of ['id','title','description'])test(field+'-present',field,v=>!!v.trim()&&(field==='id'?v.length<=50:field==='title'?v.length<=150:v.length<=5000),'Missing or outside documented text length');
   duplicates('id');for(const f of ['link','image_link'])test(f+'-syntax',f,safeUrl,'Absolute HTTP(S) URL syntax only; no fetch');
   test('availability-enum','availability',v=>['in_stock','out_of_stock','preorder','backorder'].includes(v),'Use an explicit documented availability value');
   if(scoped)test('price-format','price',v=>{const m=/^(\d+(?:\.\d{1,2})?) USD$/.exec(v);if(!m)return false;try{money(m[1]);return true}catch{return false}},'Expected exact supported amount followed by USD; no currency conversion');else unknown('price-format','price','Currency context not supported');
   if(s.mapping.item_group_id!==null){test('group-format','item_group_id',v=>v===''||v.length<=50,'Nonblank group IDs must fit the documented length; grouping semantics unverified');unknown('variant-context','item_group_id','Variant group consistency and required distinguishing attributes need additional evidence');}
  }else if(s.id==='woocommerce'){
   if(s.context.purpose!=='source')unknown('scope','context','Only source snapshot diagnostics supported');
   test('known-type','type',v=>['simple','variable','variation'].includes(v),'Only simple, variable and variation rows covered; other types outside this subset');
   test('name-present','title',v=>!!v.trim(),'Product name absent');
   if(s.mapping.sku!==null)duplicates('sku');if(s.mapping.store_id!==null)duplicates('store_id');
   const identityRows:number[]=[];t.rows.forEach((_,i)=>{if(!value(t,i,s.mapping.sku)&&!value(t,i,s.mapping.store_id))identityRows.push(record(t,i))});
   add('identity-evidence','sku',identityRows.length?'UNKNOWN':'PASS_CHECKED',t.rows.length-identityRows.length,0,identityRows.length,[],'SKU or store-local ID evidence missing; additional identifier rules unverified');
   const skuIndex=new Map<string,number>(),idIndex=new Map<string,number>();t.rows.forEach((_,i)=>{for(const [f,index] of [['sku',skuIndex],['store_id',idIndex]] as const){const v=value(t,i,s.mapping[f]);if(v)index.set(v,(index.get(v)??0)+1)}});
   test('parent-reference','parent',(v,i)=>value(t,i,s.mapping.type)!=='variation'||!!v&&(v.startsWith('id:')?idIndex.get(v.slice(3))===1:skuIndex.get(v)===1),'Variation needs unambiguous parent reference inside snapshot; missing may be outside snapshot');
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
  return {id:p.profileId,version:p.profileVersion,context:s.context,scope:p.scope,status:!t.rows.length||checks.some(c=>c.status==='UNKNOWN')?'INCOMPLETE':checks.some(c=>c.status==='FAIL')?'CHECKED_FAIL':'CHECKED_PASS',coverage,checks,events,affectedRows:affected.size,external:p.external};
 });
 const mappingCoverage=t.headers.map((_,i)=>({column:i,profiles:selections.map(s=>({id:s.id,status:q.excluded.includes(i)?'EXCLUDED':Object.values(s.mapping).includes(i)?'REPRESENTED':'NOT_REPRESENTED'}))}));
 return {schemaVersion:1 as const,revision:q.revision,sourceDigest:await digest({headers:t.headers,rows:t.rows,hash:t.hash,numeric:t.numeric??null}),runDigest:await digest({hash:t.hash,headers:t.headers,rows:t.rows,selections,excluded:q.excluded,revision:q.revision,evidenceVersion}),ruleEvidenceVersion:evidenceVersion,rows:t.rows.length,columns:t.headers.length,results,mappingCoverage};
}
export type ReadinessResult=Awaited<ReturnType<typeof evaluateReadiness>>;
