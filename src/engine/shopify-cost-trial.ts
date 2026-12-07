/**
 * Unpublished synthetic-store trial only. No worker/UI route or merchant
 * export entitlement. The source profile must be replaced/verified against
 * a real disposable store export before the production gate can open.
 */
import {canonical,csv,decimal,digest,fail,money,parseCSV,readCSV,unsafeCell,variantKey} from './data';
import {runStudio,type StudioInput} from './operations';

const sourceProfile=['URL handle','Title','Option1 name','Option1 value','Option2 name','Option2 value','SKU','Cost per item','Price','Inventory quantity','Description','Status'];
const outputIndexes=[0,1,2,3,4,5,7];
const outputHeaders=outputIndexes.map(i=>sourceProfile[i]);
const profile='shopify-current-synthetic-two-option-trial-v1';

export function assertShopifyByteLimit(content:string):number{
 const bytes=new TextEncoder().encode(content).byteLength;
 if(bytes>15_000_000)fail('FILE_LIMIT','Shopify trial output exceeds 15,000,000 UTF-8 bytes');
 return bytes;
}

export async function prepareShopifyCostTrial(request:{input:StudioInput;raw:ArrayBuffer;approval:{digest:string;warnings:boolean}}){
 // Snapshot caller state before any asynchronous operation.
 const input=structuredClone(request.input),approval={...request.approval},raw=request.raw.slice(0);
 if(raw.byteLength>15_000_000)fail('FILE_LIMIT','Trial baseline exceeds 15,000,000 bytes');
 const table=await readCSV(raw,',',true),baseline=input.baseline;
 if(baseline.table.sheet||baseline.table.numeric||baseline.table.hash!==table.hash||
    canonical([baseline.table.headers,baseline.table.rows])!==canonical([table.headers,table.rows]))
  fail('BASELINE','Original CSV does not match the approved baseline');
 if(canonical(table.headers)!==canonical(sourceProfile)||baseline.mapping.cost!=='Cost per item'||
    baseline.mapping.sku!=='SKU'||baseline.mapping.gtin||baseline.mapping.quantity||!table.rows.length)
  fail('PROFILE','Unsupported synthetic trial source profile or mapping');
 baseline.table=table;
 const groups=new Map<string,{names:string;rows:number[]}>(),identities=new Set<string>(),skus=new Set<string>();
 let previous='';
 for(const [index,row] of table.rows.entries()){
  const [handle,title,n1,v1,n2,v2,sku,cost]=row;
  if(row.some(unsafeCell)||row.some(value=>value.includes('\0')))fail('FORMULA','Unsafe trial source cell');
  if(!/^ce-trial-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle)||!/^CE-TRIAL-[0-9]+$/.test(sku))
   fail('TRIAL_ONLY','Only reserved synthetic trial identities are permitted');
  if(!n1.trim()||!v1.trim()||Boolean(n2)!==Boolean(v2)||n2&&!n2.trim()||v2&&!v2.trim())
   fail('OPTION','Incomplete variant option tuple');
  if(n2&&n1===n2)fail('OPTION','Duplicated option names');
  money(cost);
  const key=variantKey(handle,n2?[n1,v1,n2,v2]:[n1,v1]);
  if(identities.has(key)||skus.has(sku))fail('IDENTITY','Duplicate variant tuple or SKU');
  identities.add(key);skus.add(sku);
  const names=canonical([n1,n2]),group=groups.get(handle);
  if(group){
   if(previous!==handle||title!==''||group.names!==names)
    fail('LAYOUT','Unsupported continuation row or noncontiguous product group');
   group.rows.push(index);
  }else{
   if(!title.trim())fail('LAYOUT','Product head requires a title');
   groups.set(handle,{names,rows:[index]});
  }
  previous=handle;
 }
 const run=await runStudio(input);
 if(!run.canExport||approval.digest!==run.digest||run.issues.some(i=>i.severity==='WARN')&&!approval.warnings)
  fail('GATE','Fresh reviewed cost-only approval required');
 if(run.reviews.length!==table.rows.length)fail('IDENTITY','Review row set differs from baseline');
 const changes=new Map<number,string>(),affected=new Set<string>();
 for(const [i,review] of run.reviews.entries()){
  const row=table.rows[i];
  if(review.row!==i+2||review.sku!==row[6]||review.before!==money(row[7]).toString()||
      review.key!==JSON.stringify([row[6],'']))fail('IDENTITY','Review identity does not match original CSV');
  if(review.status==='ready'){
   if(review.after===null||review.before===review.after)fail('DIFF','Invalid proposed cost');
   changes.set(i,decimal(review.after));affected.add(row[0]);
  }else if(review.status!=='unchanged')fail('GATE','Unresolved variant review');
 }
 const selectedIndexes=Array.from(groups).filter(([handle])=>affected.has(handle)).flatMap(([,group])=>group.rows);
 const output=selectedIndexes.map(index=>outputIndexes.map(i=>i===7?(changes.get(index)??table.rows[index][i]):table.rows[index][i]));
 const content=csv([outputHeaders,...output]),byteLength=assertShopifyByteLimit(content);
 const parsed=parseCSV(content,',',50_000);
 if(canonical(parsed.headers)!==canonical(outputHeaders)||parsed.rows.length!==selectedIndexes.length)
  fail('DIFF','Trial output header or row count changed');
 let verifiedChanges=0;
 for(const [i,row] of parsed.rows.entries()){
  const index=selectedIndexes[i],original=table.rows[index];
  for(const [j,sourceIndex] of outputIndexes.entries()){
   const expected=sourceIndex===7?(changes.get(index)??original[sourceIndex]):original[sourceIndex];
   if(row[j]!==expected)fail('DIFF','Unexpected projected field change');
  }
  if(money(row[6])!==money(original[7]))verifiedChanges++;
 }
 if(verifiedChanges!==changes.size)fail('DIFF','Approved cost change count differs');
 return {content,manifest:{schemaVersion:1,kind:'SHOPIFY_COST_TRIAL_NOT_FOR_LIVE_IMPORT' as const,profile,
  runDigest:run.digest,baselineHash:table.hash,outputDigest:await digest(content),byteLength,
  products:affected.size,variants:parsed.rows.length,changedVariants:verifiedChanges}};
}
