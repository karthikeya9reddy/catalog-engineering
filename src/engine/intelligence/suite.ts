import {fail,canonical} from '../data';
import type {StudioInput,Review,Issue} from '../operations';
import type {FieldLineage} from './lineage';
export const kinds=['MAX_AFFECTED_COUNT','MAX_CHANGED_SHARE_BPS','MAX_UNRESOLVED_COUNT','LINEAGE_COMPLETE','VARIANT_INVARIANT','MAX_INCREASE_BPS','MAX_ABSOLUTE_DELTA','REQUIRED','UNCHANGED','NONNEGATIVE','CURRENCY_EQUALS','MIN_AVAILABLE','MAX_AVAILABLE'] as const;
export type RuleKind=typeof kinds[number];
export type Scope={kind:'run'}|{kind:'supplier'|'variant';keys:string[]};
export type Rule={id:string;kind:RuleKind;scope:Scope;severity:'BLOCK'|'WARN'|'INFO';parameters:Record<string,unknown>};
export type Suite={schemaVersion:1;id:string;revision:number;name:string;rules:Rule[]};
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const keys=(x:Record<string,unknown>,fields:string[])=>Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const str=(x:unknown,max=100)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const integer=(x:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0&&x<=max;
export function validateSuite(value:unknown):Suite{
 if(!object(value)||!keys(value,['schemaVersion','id','revision','name','rules'])||value.schemaVersion!==1||!str(value.id)||!str(value.name)||!integer(value.revision)||value.revision===0||!Array.isArray(value.rules)||value.rules.length>100||new TextEncoder().encode(JSON.stringify(value)).length>1048576)fail('SUITE','Invalid or oversized suite');
 const ids=new Set<string>();
 for(const r of value.rules){if(!object(r)||!keys(r,['id','kind','scope','severity','parameters'])||!str(r.id)||ids.has(String(r.id))||typeof r.kind!=='string'||!kinds.includes(r.kind as RuleKind)||(typeof r.severity!=='string'||!['BLOCK','WARN','INFO'].includes(r.severity))||!object(r.parameters)||!object(r.scope))fail('SUITE','Invalid or unknown rule');ids.add(String(r.id));
  const scope=r.scope;if(scope.kind==='run'){if(!keys(scope,['kind']))fail('SUITE','Unknown scope fields')}else if((typeof scope.kind!=='string'||!['supplier','variant'].includes(scope.kind))||!keys(scope,['kind','keys'])||!Array.isArray(scope.keys)||!scope.keys.length||scope.keys.length>50000||scope.keys.some(k=>!str(k,65536))||new Set(scope.keys).size!==scope.keys.length)fail('SUITE','Invalid scope');
  const p=r.parameters,kind=r.kind as RuleKind;
  if(['MAX_AFFECTED_COUNT','MAX_UNRESOLVED_COUNT','MAX_CHANGED_SHARE_BPS','MAX_INCREASE_BPS','MAX_ABSOLUTE_DELTA','MIN_AVAILABLE','MAX_AVAILABLE'].includes(kind)){if(!keys(p,['limit'])||!integer(p.limit,kind==='MAX_CHANGED_SHARE_BPS'?10000:kind==='MAX_INCREASE_BPS'?100000:kind==='MAX_ABSOLUTE_DELTA'?1e13:Number.MAX_SAFE_INTEGER))fail('SUITE','Invalid limit');if(['MIN_AVAILABLE','MAX_AVAILABLE'].includes(kind)&&r.severity!=='INFO')fail('SUITE','Availability is informational only')}
  else if(['REQUIRED','UNCHANGED','NONNEGATIVE'].includes(kind)){if(!keys(p,['field'])||(typeof p.field!=='string'||!['cost','sku','gtin','quantity','variant'].includes(p.field)))fail('SUITE','Unsupported field')}
  else if(kind==='CURRENCY_EQUALS'){if(!keys(p,['currency'])||(typeof p.currency!=='string'||!['USD','EUR','GBP','INR'].includes(p.currency)))fail('SUITE','Invalid currency')}
  else if(!keys(p,[]))fail('SUITE','Unexpected parameters')
 }
 return value as Suite;
}
export const copySuite=(suite:Suite,id:string)=>validateSuite({...suite,id,revision:1,name:suite.name+' copy'});
export const serializeSuite=(suite:Suite)=>canonical(validateSuite(suite));
export function evaluateSuite(suite:Suite,input:StudioInput,reviews:Review[],issues:Issue[],lineage:FieldLineage[]){
 const valid=validateSuite(suite),allKeys=new Set(reviews.map(r=>r.key)),sources=new Set(input.suppliers.map(s=>s.id)),changed=(r:Review)=>r.after!==null&&r.after!==r.before,lin=new Set(lineage.map(l=>l.variantKey));
 return valid.rules.map(rule=>{
  const {scope,kind,parameters:p}=rule,limit=BigInt(typeof p.limit==='number'?p.limit:0),scopeKeys=scope.kind==='run'?[]:scope.keys,selection=new Set(scopeKeys);
  const scoped=scope.kind==='run'?reviews:scope.kind==='variant'?reviews.filter(r=>selection.has(r.key)):reviews.filter(r=>r.offers.some(o=>selection.has(o.source)));
  const missing=scope.kind==='variant'?scopeKeys.some(k=>!allKeys.has(k)):scope.kind==='supplier'?scopeKeys.some(k=>!sources.has(k)):false;
  const scopedRows=new Set(scoped.map(r=>r.row)),changedRows=scoped.filter(changed),affected=new Set<string>();let status:'PASS'|'FAIL'|'NA'='PASS',evidence:Record<string,unknown>={eligible:scoped.length,changed:changedRows.length};
  const set=(rows:Review[])=>rows.forEach(r=>affected.add(r.key));
  if(missing){status='NA';evidence.reason='Required scope missing'}
  else switch(kind){
   case 'MAX_AFFECTED_COUNT':if(BigInt(changedRows.length)>limit)set(changedRows);break;
   case 'MAX_CHANGED_SHARE_BPS':if(!scoped.length){status='NA';evidence.reason='Zero eligible denominator'}else{evidence={...evidence,numerator:changedRows.length,denominator:scoped.length,basisPoints:Math.floor(changedRows.length*10000/scoped.length)};if(BigInt(changedRows.length)*10000n>BigInt(scoped.length)*limit)set(changedRows)}break;
   case 'MAX_UNRESOLVED_COUNT':{const unresolved=issues.filter(i=>['UNMATCHED','CONFLICT'].includes(i.code)&&(scope.kind==='run'||scope.kind==='supplier'&&(selection.has(i.source)||i.code==='CONFLICT'&&i.source===input.baseline.id&&scopedRows.has(i.row))||scope.kind==='variant'&&scopedRows.has(i.row)&&i.source===input.baseline.id));evidence.unresolved=unresolved.length;if(BigInt(unresolved.length)>limit){status='FAIL';unresolved.forEach(i=>affected.add(JSON.stringify([i.source,i.row])))}break}
   case 'LINEAGE_COMPLETE':set(changedRows.filter(r=>!lin.has(r.key)));break;
   case 'VARIANT_INVARIANT':case 'UNCHANGED':if(kind==='VARIANT_INVARIANT'&&issues.some(i=>i.code==='VARIANT_RELATIONSHIP')){status='FAIL';set(scoped)}else if(kind==='VARIANT_INVARIANT'&&!input.baseline.table.headers.includes('Handle')&&!input.baseline.table.headers.includes('URL handle')){status='NA';evidence.reason='No supported variant layout'}else if(kind==='UNCHANGED'&&p.field==='cost')set(changedRows);else if(kind==='UNCHANGED'&&p.field==='quantity'){status='NA';evidence.reason='Supplier quantity is not merchant inventory'}break;
   case 'MAX_INCREASE_BPS':set(changedRows.filter(r=>BigInt(r.after!)>BigInt(r.before)&&(BigInt(r.before)===0n||(BigInt(r.after!)-BigInt(r.before))*10000n>BigInt(r.before)*limit)));break;
   case 'MAX_ABSOLUTE_DELTA':set(changedRows.filter(r=>{const d=BigInt(r.after!)-BigInt(r.before);return (d<0n?-d:d)>limit}));break;
   case 'CURRENCY_EQUALS':if(input.currency!==p.currency){status='FAIL';set(scoped)}break;
   case 'REQUIRED':{const field=p.field;if(field==='cost')set(scoped.filter(r=>r.before===''||r.status==='blocked'));else if(field==='sku'||field==='gtin'){const mapping=input.baseline.mapping[field];const col=input.baseline.table.headers.indexOf(mapping);if(col<0){status='NA';evidence.reason='Field not mapped'}else set(scoped.filter(r=>!input.baseline.table.rows[r.row-2]?.[col]))}else if(field==='quantity')set(scoped.filter(r=>r.quantity===null));else if(!input.baseline.table.headers.includes('Handle')&&!input.baseline.table.headers.includes('URL handle')){status='NA';evidence.reason='Variant layout unavailable'}break}
   case 'NONNEGATIVE':if(p.field==='cost')set(scoped.filter(r=>BigInt(r.before)<0n||r.after!==null&&BigInt(r.after)<0n));else if(p.field==='quantity')set(scoped.filter(r=>r.quantity!==null&&r.quantity<0));else{status='NA';evidence.reason='Not a numeric field'}break;
   case 'MIN_AVAILABLE':case 'MAX_AVAILABLE':if(!scoped.some(r=>r.quantity!==null)){status='NA';evidence.reason='Availability not mapped'}else set(scoped.filter(r=>r.quantity!==null&&(kind==='MIN_AVAILABLE'?BigInt(r.quantity)<limit:BigInt(r.quantity)>limit)));break;
  }
  if(affected.size&&status==='PASS')status='FAIL';
  return {suiteId:valid.id,suiteVersion:valid.revision,ruleId:rule.id,kind,severity:rule.severity,status,count:affected.size,affectedKeys:[...affected],preview:[...affected].slice(0,20),evidence,remedy:status==='PASS'?'No action':status==='NA'?'Provide required scope or evidence; rerun':'Review affected rows and revise inputs or policy; rerun'};
 });
}
