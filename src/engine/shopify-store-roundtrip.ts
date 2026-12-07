/** Unpublished, synthetic-only round-trip trial for the dialect actually exported
 * by the verified development store. Not a production adapter or UI entry point. */
import {canonical,csv,decimal,digest,fail,money,parseCSV,readCSV,unsafeCell,variantKey} from './data';
import {runStudio,type StudioInput} from './operations';
import {assertShopifyByteLimit} from './shopify-cost-trial';

const headers=['Handle','Title','Body (HTML)','Vendor','Product Category','Type','Tags','Published','Option1 Name','Option1 Value','Option1 Linked To','Option2 Name','Option2 Value','Option2 Linked To','Option3 Name','Option3 Value','Option3 Linked To','Variant SKU','Variant Grams','Variant Inventory Tracker','Variant Inventory Policy','Variant Fulfillment Service','Variant Price','Variant Compare At Price','Variant Requires Shipping','Variant Taxable','Unit Price Total Measure','Unit Price Total Measure Unit','Unit Price Base Measure','Unit Price Base Measure Unit','Variant Barcodes','Image Src','Image Position','Image Alt Text','Gift Card','SEO Title','SEO Description','Snowboard binding mount (product.metafields.test_data.binding_mount)','Snowboard length (product.metafields.test_data.snowboard_length)','Variant Image','Variant Weight Unit','Variant Tax Code','Cost per item','Included / Canada','Price / Canada','Compare At Price / Canada','Status','Variant Packed Length','Variant Packed Width','Variant Packed Height','Variant Packed Dimension Unit'];
// Actual Shopify preview applies defaults to omitted identity/retail fields.
// Explicitly preserve these original protected values; never emit media, inventory, market or metafield columns.
const projected=[0,1,2,3,4,5,6,7,8,9,11,12,14,15,17,18,22,23,24,25,30,40,42,46];
const profile='shopify-observed-dev-export-legacy-headings-v2';
type Request={raw:ArrayBuffer;supplier:ArrayBuffer;currency:string};
async function compute(q:Request){
 const {raw,supplier,currency}=q;
 if(raw.byteLength>15_000_000||supplier.byteLength>15_000_000)fail('FILE_LIMIT','Trial input exceeds limit');
 const table=await readCSV(raw,',',true);
 if(canonical(table.headers)!==canonical(headers)||!table.rows.length)fail('PROFILE','Unrecognized observed export dialect');
 const groups=new Map<string,{names:string[];rows:number[]}>(),skus=new Set<string>(),keys=new Set<string>();
 let previous='';
 for(const [i,r] of table.rows.entries()){
  const handle=r[0],sku=r[17],names=[r[8],r[11],r[14]],values=[r[9],r[12],r[15]],group=groups.get(handle);
  if(!/^ce-trial-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle)||!/^CE-TRIAL-[0-9]+$/.test(sku))fail('TRIAL_ONLY','Synthetic identities required');
  if(r.some(unsafeCell)||r[10]||r[13]||r[16]||r[34]==='true'||r[37]||r[38]||r[43]||r[44]||r[45])fail('PROFILE','Unsupported fields or formula cells');
  money(r[42]);
  if(group){
   if(previous!==handle||r[1]||r[2]||r[3]||r[31]||r[32]||r[33]||r[46]||names.some(Boolean))fail('LAYOUT','Unsupported continuation row');
   group.rows.push(i);
  }else{
   if(!r[1].trim()||r[46]!=='draft'||r[7]!=='false')fail('LAYOUT','Synthetic draft product head required');
   groups.set(handle,{names,rows:[i]});
  }
  const effective=group?.names??names;
  if(!effective[0]||!values[0]||effective.some((n,j)=>Boolean(n)!==Boolean(values[j])||j>0&&n&&!effective[j-1])||new Set(effective.filter(Boolean)).size!==effective.filter(Boolean).length)fail('OPTION','Invalid option tuple');
  const key=variantKey(handle,effective.flatMap((n,j)=>n?[n,values[j]]:[]));
  if(keys.has(key)||skus.has(sku))fail('IDENTITY','Duplicate SKU or variant');
  keys.add(key);skus.add(sku);previous=handle;
 }
 const baselineRows=table.rows.map(r=>[r[17],r[42]]);
 const normalized={headers:['SKU','Cost per item'],rows:baselineRows,hash:await digest({sourceHash:table.hash,baselineRows})};
 const input:StudioInput={baseline:{id:'trial-base',table:normalized,mapping:{sku:'SKU',gtin:'',cost:'Cost per item',quantity:'',trusted:false}},suppliers:[{id:'trial-supplier',table:await readCSV(supplier,',',true),mapping:{sku:'SKU',gtin:'',cost:'Cost',quantity:'',trusted:true}}],currency,thresholdBps:1500,multiplier:'1/1',offset:'0',choices:{},exclusions:{}};
 const result=await runStudio(input);
 return {table,groups,result};
}
export async function reviewStoreTrial(q:Request){
 const {result}=await compute(q);
 if(!result.canExport||result.issues.length)fail('GATE','Trial requires an unambiguous reviewed cost-only update');
 return result;
}
export async function prepareStoreTrial(q:Request&{approval:string}){
 const {table,groups,result}=await compute(q);
 if(!result.canExport||result.digest!==q.approval||result.issues.length)fail('GATE','Stale or blocked trial approval');
 if(result.reviews.length!==table.rows.length)fail('IDENTITY','Review cardinality mismatches original export');
 const changes=new Map<number,string>(),affected=new Set<string>();
 for(const [i,review] of result.reviews.entries()){
  const r=table.rows[i];
  if(review.key!==JSON.stringify([r[17],''])||review.sku!==r[17]||review.row!==i+2||review.before!==money(r[42]).toString())fail('IDENTITY','Review mismatches original export');
  if(review.status==='ready'){
   if(review.after===null||review.before===review.after)fail('DIFF','Invalid cost delta');
   changes.set(i,decimal(review.after));affected.add(r[0]);
  }else if(review.status!=='unchanged')fail('GATE','Unresolved review');
 }
 const order=[...groups].filter(([h])=>affected.has(h)).flatMap(([,g])=>g.rows);
 const rows=order.map(i=>projected.map(j=>j===42?(changes.get(i)??table.rows[i][j]):table.rows[i][j]));
 const outHeaders=projected.map(j=>headers[j]),content=csv([outHeaders,...rows]),byteLength=assertShopifyByteLimit(content);
 const parsed=parseCSV(content,',',50_000);
 if(canonical(parsed.headers)!==canonical(outHeaders)||parsed.rows.length!==order.length)fail('DIFF','Invalid projected CSV');
 for(const [i,r] of parsed.rows.entries())for(const [j,k] of projected.entries()){
  const index=order[i],expected=k===42?(changes.get(index)??table.rows[index][k]):table.rows[index][k];
  if(r[j]!==expected)fail('DIFF','Unexpected field change');
 }
 return {content,manifest:{kind:'SHOPIFY_COST_TRIAL_NOT_FOR_LIVE_IMPORT' as const,profile,baselineHash:table.hash,runDigest:result.digest,outputDigest:await digest(content),byteLength,products:affected.size,variants:order.length,changedVariants:changes.size}};
}
