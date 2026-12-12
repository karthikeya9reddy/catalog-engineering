/** C06 — generic file preparation, no commerce approval or mutable source.
 * Worker-only callers must hold one job and discard canceled/stale results. */
import {csv,digest,fail,hash,limits,unsafeCell,type Table} from '../data';
import {validateTable} from '../readiness/evaluate';

export const FILE_UTILITY_VERSION=1;
export const FILE_OUTPUT_LIMIT=10*1024*1024;
export const MAX_SPLIT_PARTS=100;
export type CsvPreparation=
 |{kind:'merge';tables:readonly [Table,Table]}
 |{kind:'split';table:Table;maxRows:number;groupColumn:string|null}
 |{kind:'map';table:Table;targetHeaders:string[];sourceByTarget:number[]};
type Output={name:string;records:number;bytes:number;content:string};
export type FilePreview={schemaVersion:1;kind:CsvPreparation['kind'];digest:string;sourceRecords:number[];headers:string[];parts:{name:string;records:number;bytes:number}[];sample:string[][];warning:string;limitation:string};
const limitation='For preparation/review — not verified for store import';
const encoder=new TextEncoder();
function source(t:Table){
 validateTable(t);
 if(t.sheet!==undefined||t.numeric!==undefined||typeof t.hash!=='string'||! /^[a-f0-9]{64}$/.test(t.hash)||!Number.isSafeInteger(t.byteLength)||t.byteLength!<0||t.byteLength!>limits.bytes||t.rows.length>limits.rows)
  fail('FILE_UTILITY_INPUT','Choose a parsed CSV within the inherited public limits');
 return t;
}
function boundedTables(tables:readonly Table[]){
 tables.forEach(source);
 if(tables.reduce((n,t)=>n+(t.rows.length+1)*t.headers.length,0)>limits.cells)
  fail('TABLE_LIMIT','Combined input exceeds the inherited cell budget');
}
function sameHeaders(a:string[],b:string[]){
 const bIndex=new Map(b.map((h,i)=>[h,i]));
 if(a.length!==b.length||a.some(h=>!bIndex.has(h)))fail('HEADER_MISMATCH','Header sets differ; missing from second: '+JSON.stringify(a.filter(h=>!bIndex.has(h)).slice(0,5).map(h=>h.slice(0,96)))+'; extra in second: '+JSON.stringify(b.filter(h=>!a.includes(h)).slice(0,5).map(h=>h.slice(0,96)))+' (up to five names each). Use CSV Column Mapper to explicitly align the schemas');
 return a.map(h=>bIndex.get(h)!);
}
/** Preflight exact serialized byte count before constructing potentially large strings. */
function safeSize(headers:string[],rows:string[][],remaining:number){
 let size=0;
 for(const row of [headers,...rows]){
  size+=Math.max(0,row.length-1)+2;
  for(const value of row){
   if(unsafeCell(value))fail('FORMULA','Formula-like value rejected; no file offered');
   const quoteCount=value.split('"').length-1;
   size+=2+quoteCount+encoder.encode(value).byteLength;
   if(size>remaining)fail('OUTPUT_LIMIT','Prepared files exceed the 10 MiB combined output budget; choose smaller inputs');
  }
 }
 return size;
}
function partsFor(t:Table,maxRows:number,groupColumn:string|null){
 if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>limits.rows)fail('SPLIT_LIMIT','Choose a whole number of rows from 1 to 25,000');
 const parts:string[][][]=[];let current:string[][]=[];
 const flush=()=>{if(current.length){if(parts.length>=MAX_SPLIT_PARTS)fail('SPLIT_LIMIT','Too many parts; choose a larger row limit (maximum 100 parts)');parts.push(current);current=[]}};
 if(groupColumn===null){
  for(let i=0;i<t.rows.length;i+=maxRows){current=t.rows.slice(i,i+maxRows);flush()}
 }else{
  const at=t.headers.indexOf(groupColumn);if(at<0)fail('COLUMN','Select an exact group column');
  const seen=new Set<string>();
  for(let i=0;i<t.rows.length;){
   const key=t.rows[i][at];if(!key.trim()||seen.has(key))fail('GROUP','Blank or noncontiguous group; no reordering or guessed grouping');
   seen.add(key);let j=i+1;while(j<t.rows.length&&t.rows[j][at]===key)j++;
   if(j-i>maxRows)fail('GROUP_LIMIT','A contiguous group exceeds the chosen row limit');
   if(current.length+j-i>maxRows)flush();
   for(let k=i;k<j;k++)current.push(t.rows[k]);i=j;
  }flush();
 }
 return parts.length?parts:[[]];
}
function validTarget(target:string[]){
 if(!Array.isArray(target)||!target.length||target.length>limits.cols||target.some(x=>typeof x!=='string'||!x.trim()||x.length>limits.cell)||new Set(target).size!==target.length)
  fail('HEADER','Target headers must be explicit, nonblank and unique');
}
async function prepare(input:CsvPreparation){
 let headers:string[],groups:string[][][],sources:Table[],warning:string,names:string[];
 switch(input.kind){
  case 'merge':{
   if(!Array.isArray(input.tables)||input.tables.length!==2)fail('FILE_LIMIT','Choose exactly two CSV files in the desired input order');
   sources=[...input.tables];boundedTables(sources);headers=[...sources[0].headers];
   const order=sameHeaders(headers,sources[1].headers);
   groups=[[...sources[0].rows,...sources[1].rows.map(r=>order.map(i=>r[i]))]];
   if(groups[0].length>limits.rows)fail('ROW_LIMIT','Merged output exceeds 25,000 records; split into smaller working copies');
   names=['merged-catalog.csv'];warning='Repeated identifiers and all original records are retained. No identity matching or deduplication.';break;
  }
  case 'split':{
   sources=[source(input.table)];boundedTables(sources);headers=[...input.table.headers];
   groups=partsFor(input.table,input.maxRows,input.groupColumn);
   names=groups.map((_,i)=>'catalog-part-'+String(i+1).padStart(3,'0')+'.csv');
   warning=input.groupColumn===null?'Ordinary row splitting can separate related product, variant or image rows.':'Only contiguous groups in the explicitly selected column stay together; no native import guarantee.';break;
  }
  case 'map':{
   sources=[source(input.table)];boundedTables(sources);validTarget(input.targetHeaders);
   headers=[...input.targetHeaders];
   if(headers.length!==input.table.headers.length||!Array.isArray(input.sourceByTarget)||input.sourceByTarget.length!==headers.length||new Set(input.sourceByTarget).size!==headers.length||input.sourceByTarget.some(i=>!Number.isSafeInteger(i)||i<0||i>=input.table.headers.length))
    fail('MAPPING','Every source and target column must be explicitly mapped exactly once; no omitted or inferred values');
   groups=[input.table.rows.map(row=>input.sourceByTarget.map(i=>row[i]))];
   names=['mapped-catalog.csv'];warning='Only header names and column order change; every source cell is retained exactly.';break;
  }
  default:return fail('FILE_UTILITY','Unsupported preparation operation');
 }
 const outputs:Output[]=[];let total=0;
 for(let i=0;i<groups.length;i++){
  const rows=groups[i],bytes=safeSize(headers,rows,FILE_OUTPUT_LIMIT-total);total+=bytes;
  const content=csv([headers,...rows]);
  outputs.push({name:names[i],records:rows.length,bytes,content});
 }
 const outputDigests=await Promise.all(outputs.map(async o=>({name:o.name,records:o.records,bytes:o.bytes,hash:await hash(encoder.encode(o.content))})));
 const settings=input.kind==='split'?{maxRows:input.maxRows,groupColumn:input.groupColumn}:input.kind==='map'?{targetHeaders:headers,sourceByTarget:input.sourceByTarget}:{};
 const preview:FilePreview={schemaVersion:1,kind:input.kind,digest:await digest({version:FILE_UTILITY_VERSION,kind:input.kind,sourceHashes:sources.map(t=>t.hash),settings,outputs:outputDigests}),sourceRecords:sources.map(t=>t.rows.length),headers,parts:outputs.map(({name,records,bytes})=>({name,records,bytes})),sample:groups[0].slice(0,3).map(r=>r.slice(0,5).map(s=>s.length>96?s.slice(0,96)+'…':s)),warning,limitation};
 return {preview,outputs};
}
export async function previewCsvPreparation(input:CsvPreparation):Promise<FilePreview>{return (await prepare(input)).preview}
export async function confirmCsvPreparation(input:CsvPreparation,previewDigest:string,confirmed:boolean){
 if(confirmed!==true||!/^[a-f0-9]{64}$/.test(previewDigest))fail('CONFIRM','Review and explicitly confirm the current preparation preview');
 const ready=await prepare(input);
 if(ready.preview.digest!==previewDigest)fail('STALE','Inputs or settings changed; preview and confirm again');
 return {schemaVersion:1 as const,kind:'GENERIC_FILE_PREPARATION' as const,limitation,files:ready.outputs};
}
