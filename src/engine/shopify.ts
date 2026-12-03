import {money,unsafeCell,variantKey,type Table} from './data';
/** A conservative diagnostic, never an import preflight or an export adapter. */
export function diagnoseShopify(table:Table){
 const current=['URL handle','Title','Option1 name','Option1 value','SKU','Cost per item'];
 const legacy=['Handle','Title','Option1 Name','Option1 Value','Variant SKU','Cost per item'];
 const rows:Record<string,unknown>[]=[];
 const add=(row:number,field:string,issue:string)=>rows.push({row,field,issue});
 const has=(h:string)=>table.headers.includes(h);
 const a=current.filter(h=>!legacy.includes(h)).some(has),b=legacy.filter(h=>!current.includes(h)).some(has);
 const profile=a&&!b?current:b&&!a?legacy:null;
 if(!profile){add(1,'Headers','Mixed or unrecognized Shopify headings');return {summary:'Unverified structure; NOT import-ready',rows}}
 const missing=profile.filter(h=>!has(h));
 missing.forEach(h=>add(1,h,'Missing required column in supported diagnostic subset'));
 if(table.sheet)add(1,'Format','Use the original Shopify CSV, not a workbook');
 if(!missing.length&&!table.sheet){
  const [handle,title,name,value,sku,cost]=profile.map(h=>table.headers.indexOf(h));
  const tuples=new Set<string>(),skus=new Set<string>();
  const extra=[2,3].map(n=>[table.headers.indexOf('Option'+n+(profile===current?' name':' Name')),table.headers.indexOf('Option'+n+(profile===current?' value':' Value'))]);
  extra.forEach(([n,v])=>{if((n<0)!==(v<0))add(1,'Options','Missing paired option column')});
  if(!table.rows.length)add(2,'Rows','No product records');
  table.rows.forEach((r,i)=>{
   const row=i+2,opts=[r[name],r[value]];
   for(const j of [handle,title,name,value,sku]){if(!r[j]?.trim())add(row,table.headers[j],'Blank in supported simple variant layout');else if(unsafeCell(r[j]))add(row,table.headers[j],'Formula-like identity')}
   let gap=false;
   for(const [n,v] of extra){const x=r[n]??'',y=r[v]??'';if(Boolean(x)!==Boolean(y)||gap&&(x||y))add(row,'Options','Incomplete or noncontiguous option pair');if(x&&y){opts.push(x,y);if(unsafeCell(x)||unsafeCell(y))add(row,'Options','Formula-like option')}else gap=true}
   const key=variantKey(r[handle],opts);
   if(tuples.has(key))add(row,'Options','Duplicate variant tuple');tuples.add(key);
   if(skus.has(r[sku])&&r[sku])add(row,table.headers[sku],'Duplicate SKU; cannot use as unique identity');skus.add(r[sku]);
   try{money(r[cost])}catch{add(row,table.headers[cost],'Missing or invalid exact nonnegative cost')}
  })
 }
 return {summary:(profile===current?'Current':'Legacy')+' headings · '+table.rows.length+' records · '+rows.length+' diagnostic issues; NOT import-ready',rows};
}
