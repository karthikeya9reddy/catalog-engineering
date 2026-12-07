import {csvRecords,tableFromCSVRecords,hash,limits,fail,money,decimal,type Table} from '../data';
export const QUALITY_ENABLED = process.env.NEXT_PUBLIC_CE_QUALITY === 'true';
export const QUALITY_PARSER_VERSION=1;
function records(buffer:ArrayBuffer,delimiter:string){
 if(buffer.byteLength>20*1024*1024)fail('FILE_LIMIT','File exceeds Studio byte limit');
 const text=new TextDecoder('utf-8',{fatal:true}).decode(buffer);
 if(text.includes('\0'))fail('FORMAT','Unexpected binary data');
 return csvRecords(text,delimiter,50000);
}
export function previewRecords(rows:string[][]){
 const scored=rows.slice(0,10).map((r,i)=>({i,unique:new Set(r.filter(v=>v.trim())).size,total:r.length})).filter(r=>r.total>0&&r.unique>0);
 const best=scored.reduce((a,b)=>b.unique*a.total>a.unique*b.total?b:a,{i:-1,unique:0,total:1});
 return {rows:rows.slice(0,20).map(r=>r.slice(0,20).map(v=>v.length>1000?v.slice(0,1000)+'… [preview truncated]':v)),logicalRows:rows.length,candidates:scored.filter(r=>r.unique*best.total===best.unique*r.total).map(r=>r.i),maxHeaderIndex:Math.min(19,rows.length-1),previewColumns:20};
}
export function inspectCSV(buffer:ArrayBuffer,delimiter:string){return previewRecords(records(buffer,delimiter))}
export async function confirmCSV(buffer:ArrayBuffer,delimiter:string,headerIndex:number,confirmed:boolean):Promise<Table>{
 if(confirmed!==true)fail('CONFIRM','Confirm header selection and skipped logical rows');
 if(!Number.isInteger(headerIndex)||headerIndex<0||headerIndex>=20)fail('HEADER','Select a header from preview');
 return {...tableFromCSVRecords(records(buffer,delimiter),headerIndex),hash:await hash(buffer),byteLength:buffer.byteLength};
}
export type EvidenceType='TEXT'|'DECIMAL'|'ISO_DATE'|'BOOLEAN';
export function isoDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s}
export function exactAmount(s:string){if(!/^\d+(?:\.\d{1,2})?$/.test(s))return undefined;try{return money(s)}catch{return undefined}}
export function evidenceType(s:string):EvidenceType{return exactAmount(s)!==undefined?'DECIMAL':isoDate(s)?'ISO_DATE':/^(true|false)$/i.test(s)?'BOOLEAN':'TEXT'}
export const knownIdentity=(h:string)=>/^(?:(?:merchant |supplier |variant )?sku|(?:variant )?barcodes?|gtin|ean|upc|handle|url handle|(?:product |variant |supplier )?id|option\d+ (?:name|value))$/i.test(h.trim());
export function assertQualityTable(t:Table){
 if(!t||!Array.isArray(t.headers)||!Array.isArray(t.rows)||!t.headers.length||t.headers.length>limits.cols||t.rows.length>50000||(t.rows.length+1)*t.headers.length>limits.cells||t.headers.some(h=>typeof h!=='string'||!h.trim()||h.length>limits.cell)||new Set(t.headers).size!==t.headers.length)fail('TABLE','Invalid quality table bounds or headers');
 const provenance=t.sourceCoordinates;if(provenance&&(!['CSV_LOGICAL_RECORD','XLSX_PHYSICAL_ROW'].includes(provenance.coordinate)||!Number.isSafeInteger(provenance.headerRecord)||provenance.headerRecord<1||provenance.headerRecord>1048576||!Array.isArray(provenance.dataRecords)||provenance.dataRecords.length!==t.rows.length||provenance.dataRecords.some((r,i)=>!Number.isSafeInteger(r)||r>1048576||r<=(i?provenance.dataRecords[i-1]:provenance.headerRecord))))fail('TABLE','Invalid source record coordinates');
 if(t.numeric!==undefined&&(!Array.isArray(t.numeric)||t.numeric.length!==t.rows.length||t.numeric.some(row=>!Array.isArray(row)||new Set(row).size!==row.length||row.some(c=>!Number.isInteger(c)||c<0||c>=t.headers.length))))fail('TABLE','Invalid worksheet numeric provenance');
 let units=0;for(const r of t.rows){if(!Array.isArray(r)||r.length!==t.headers.length)fail('RAGGED','Quality table row width mismatch');for(const v of r){if(typeof v!=='string'||v.length>limits.cell)fail('CELL','Invalid quality cell');units+=v.length;if(units>50*1024*1024)fail('TEXT_LIMIT','Expanded text exceeds limit')}}
}
const codePointCompare=(a:string,b:string)=>{let i=0,j=0;while(i<a.length&&j<b.length){const x=a.codePointAt(i)!,y=b.codePointAt(j)!;if(x!==y)return x-y;i+=x>65535?2:1;j+=y>65535?2:1}return a.length-i-(b.length-j)};
type Numeric={min:string;max:string;sum:string;mean:{numerator:string;denominator:number;scale:2};count:number;bins:number[]};
type ColumnProfile={columnRef:string;missingCount:number|null;emptyCount:number|null;whitespaceOnlyCount:number;nonblankCount:number;typeCounts:Record<EvidenceType,number>;distinctStatus:'EXACT'|'UNAVAILABLE';distinctCount?:number;topValues?:{value:string;count:number}[];numeric?:Numeric;identity:boolean;nonblankDenominator:number;numericLookingIdentity:number;topStatus?:'EXACT'|'UNAVAILABLE'};
export function profileTable(t:Table,identities:string[],maxDistinct=250000,profileRevision=1){
 assertQualityTable(t);
 const selected=new Set(identities);let remaining=Math.min(250000,Math.max(0,maxDistinct)),topBudget=1024*1024;
 const columns:ColumnProfile[]=t.headers.map((columnRef,i)=>{
  const identity=selected.has(columnRef)||knownIdentity(columnRef);let empty=0,spaces=0,nonblank=0,min:bigint|undefined,max:bigint|undefined,sum=0n,n=0;
  const typeCounts={TEXT:0,DECIMAL:0,ISO_DATE:0,BOOLEAN:0};let distinct:Map<string,number>|undefined=new Map();
  for(const row of t.rows){const v=row[i];if(v===''){empty++;continue}if(!v.trim()){spaces++;continue}nonblank++;
   const amount=identity?undefined:exactAmount(v),type=identity?'TEXT':amount!==undefined?'DECIMAL':isoDate(v)?'ISO_DATE':/^(true|false)$/i.test(v)?'BOOLEAN':'TEXT';typeCounts[type]++;
   if(amount!==undefined){n++;sum+=amount;min=min===undefined||amount<min?amount:min;max=max===undefined||amount>max?amount:max}
   if(distinct){const count=distinct.get(v);if(count!==undefined)distinct.set(v,count+1);else if(distinct.size>=50000||distinct.size>=remaining){remaining-=distinct.size;distinct=undefined}else distinct.set(v,1)}
  }
  let numeric:Numeric|undefined;
  if(min!==undefined&&max!==undefined){const lo=min,hi=max,bins=Array(lo===hi?1:10).fill(0) as number[];for(const r of t.rows){const v=exactAmount(r[i]);if(v!==undefined)bins[lo===hi?0:Math.min(9,Number((v-lo)*10n/(hi-lo)))]++}numeric={min:decimal(lo),max:decimal(hi),sum:decimal(sum),mean:{numerator:String(sum),denominator:n,scale:2},count:n,bins}}
  let topValues:{value:string;count:number}[]|undefined;
  if(distinct){remaining-=distinct.size;const top=[...distinct].sort((a,b)=>b[1]-a[1]||codePointCompare(a[0],b[0])).slice(0,20).map(([value,count])=>({value,count})),size=new TextEncoder().encode(JSON.stringify(top)).byteLength;if(size<=topBudget){topBudget-=size;topValues=top}}
  return {columnRef,missingCount:t.sheet?null:0,emptyCount:t.sheet?null:empty,whitespaceOnlyCount:spaces,nonblankCount:nonblank,typeCounts,distinctStatus:distinct?'EXACT':'UNAVAILABLE',...(distinct?{distinctCount:distinct.size,topStatus:topValues?'EXACT':'UNAVAILABLE',...(topValues?{topValues}:{})}:{}),...(numeric?{numeric}:{}),identity,nonblankDenominator:t.rows.length,numericLookingIdentity:identity?t.rows.reduce((n,r)=>n+Number(exactAmount(r[i])!==undefined),0):0};
 });
 return {schemaVersion:1 as const,sourceDigest:t.hash,parserVersion:QUALITY_PARSER_VERSION,profileRevision,sourceHeaderRecord:t.sourceCoordinates?.headerRecord??null,sourceCoordinate:t.sourceCoordinates?.coordinate??'LOGICAL_DATA_ROW',totalRows:t.rows.length,coverage:{rows:t.rows.length,columns:t.headers.length,missingVsEmpty:t.sheet?'UNKNOWN_PADDED_XLSX':'EXACT_CSV'},columns};
}
