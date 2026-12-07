import {variantKey,type Table,gtin,reportBudget} from '../data';
/** Separate diagnostics; existing strict parser and release path are unchanged. */
export function inspectVariants(t:Table,previous?:Table){
 const current=t.headers.includes('URL handle'),legacy=t.headers.includes('Handle');
 const issues:Record<string,unknown>[]=[],reserve=reportBudget();const add=(code:string,row:number,handle:string,evidence:unknown='',severity='BLOCK')=>{const issue={code,row,handle,evidence,severity};reserve(issue);issues.push(issue)};
 const graph:{handle:string;key:string;row:number;options:string[];sku:string;gtin:string}[]=[];
 const header=current?'URL handle':'Handle',name=(n:number)=>'Option'+n+(current?' name':' Name'),value=(n:number)=>'Option'+n+(current?' value':' Value'),sku=t.headers.indexOf(current?'SKU':'Variant SKU');
 const barcodeHeaders=current?['Barcode']:['Variant Barcode','Variant Barcodes'],barcodeIndexes=barcodeHeaders.map(label=>t.headers.indexOf(label)).filter(index=>index>=0),barcode=barcodeIndexes[0]??-1;
 const h=t.headers.indexOf(header),title=t.headers.indexOf('Title'),pairs=[1,2,3].map(n=>[t.headers.indexOf(name(n)),t.headers.indexOf(value(n))]);
 if(current===legacy||h<0||title<0||barcodeIndexes.length>1||pairs[0].some(i=>i<0)||pairs.some(([n,v])=>(n<0)!==(v<0))){add('UNSUPPORTED_LAYOUT',1,'');return {schemaVersion:1,supported:false,graph,issues}}
 const keys=new Map<string,number>(),identities=new Map<string,number>(),schemas=new Map<string,string>();
 t.rows.forEach((r,i)=>{const row=i+2,handle=r[h],opts:string[]=[],names:string[]=[];let gap=false,invalid=false;
 if(!handle||!r[title]){add('MISSING_HANDLE_OR_TITLE',row,handle);invalid=true}
 pairs.forEach(([n,v],j)=>{const a=r[n]??'',b=r[v]??'';if(!a&&!b){gap=true;if(j===0){add('MISSING_OPTION',row,handle);invalid=true}}else if(!a||!b||gap){add('MISSING_OR_NONCONTIGUOUS_OPTION',row,handle,j+1);invalid=true}else{opts.push(a,b);names.push(a)}});
 if(invalid)return;const key=variantKey(handle,opts);if(keys.has(key))add('DUPLICATE_TUPLE',row,handle,{firstRow:keys.get(key),row});else keys.set(key,row);
 const scheme=JSON.stringify(names),prior=schemas.get(handle);if(prior&&prior!==scheme)add('OPTION_SCHEMA_CONFLICT',row,handle,{prior,current:scheme});else schemas.set(handle,scheme);
 const s=r[sku]??'',g=r[barcode]??'';for(const [kind,id,index] of [['SKU',s,sku],['GTIN',g,barcode]] as const){if(!id)continue;const k=JSON.stringify([kind,id]);if(t.numeric?.[i]?.includes(index))add('NUMERIC_ID',row,handle,kind);if(kind==='GTIN'&&!gtin(id))add('INVALID_GTIN',row,handle,id);if(identities.has(k))add('DUPLICATE_ID',row,handle,{kind,firstRow:identities.get(k)});else identities.set(k,row)}
 const node={handle,key,row,options:opts,sku:s,gtin:g};reserve(node);graph.push(node);
 });
 if(previous){const p=inspectVariants(previous);if(!p.supported)add('PRIOR_UNSUPPORTED',1,'','','WARN');else{const prior=new Map(p.graph.map(g=>[g.handle,JSON.stringify(g.options.filter((_,i)=>i%2===0))]));for(const [handle,schema] of schemas)if(prior.has(handle)&&prior.get(handle)!==schema)add('OPTION_SCHEMA_DRIFT',1,handle,{before:prior.get(handle),after:schema},'WARN')}}
 return {schemaVersion:1,supported:true,graph,issues};
}
