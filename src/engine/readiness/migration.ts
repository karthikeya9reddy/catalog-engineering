import {csv,parseCSV,canonical,decimal,money,currency,fail,type Table} from '../data';
import {validateTable,record,evaluateReadiness,type ReadinessRequest} from './evaluate';
export type CompareField={kind:'text'|'money';source:number;destination:number;sourceCurrency?:number;destinationCurrency?:number};
export type MigrationRequest={source:Table;destination:Table;sourceKey:number|number[];destinationKey:number|number[];confirmedSharedSku:boolean;fields:CompareField[]};
type State='SOURCE_ONLY'|'DESTINATION_ONLY'|'MATCHED_IDENTICAL'|'MATCHED_DIFFERENT'|'MATCHED_INCOMPLETE'|'AMBIGUOUS'|'INVALID';
export type MigrationRow={status:State;sourceRows:number[];destinationRows:number[];differences:{field:number;delta?:string;currency?:string}[];unknown:number[]};
export function rehearse(q:MigrationRequest){
 const {source:s,destination:d}=q;validateTable(s);validateTable(d);
 if(s.rows.length+d.rows.length>100000||(s.rows.length+1)*s.headers.length+(d.rows.length+1)*d.headers.length>2_000_000||(s.byteLength??0)+(d.byteLength??0)>60*1024*1024)fail('MIGRATION','Combined local input exceeds limits');
 if(q.confirmedSharedSku!==true)fail('MIGRATION','Confirm both snapshots use the same portable exact SKU namespace; store IDs are not portable');
 const valid=(t:Table,i:unknown):i is number=>typeof i==='number'&&Number.isSafeInteger(i)&&i>=0&&i<t.headers.length;
 const keyValid=(t:Table,i:number)=>valid(t,i)&&!/^((store|product|variant)[ _-]*)?id$/i.test(t.headers[i]);
 const sk=Array.isArray(q.sourceKey)?q.sourceKey:[q.sourceKey],dk=Array.isArray(q.destinationKey)?q.destinationKey:[q.destinationKey];
 if(!sk.length||sk.length>3||sk.length!==dk.length||new Set(sk).size!==sk.length||new Set(dk).size!==dk.length||!sk.every(k=>keyValid(s,k))||!dk.every(k=>keyValid(d,k))||!Array.isArray(q.fields)||q.fields.length<1||q.fields.length>25)fail('MIGRATION','Select portable identity and comparable fields');
 for(const f of q.fields)if(!valid(s,f.source)||!valid(d,f.destination)||!['text','money'].includes(f.kind)||f.kind==='money'&&(!valid(s,f.sourceCurrency)||!valid(d,f.destinationCurrency)))fail('MIGRATION','Invalid comparative mapping');
 if(q.fields.some(f=>f.kind==='money'&&(/cost|wholesale/i.test(s.headers[f.source])||/cost|wholesale/i.test(d.headers[f.destination]))))fail('MIGRATION','Known cost column cannot be compared as retail price');
 const rows:MigrationRow[]=[],counts:Record<State,number>={SOURCE_ONLY:0,DESTINATION_ONLY:0,MATCHED_IDENTICAL:0,MATCHED_DIFFERENT:0,MATCHED_INCOMPLETE:0,AMBIGUOUS:0,INVALID:0};
 const add=(status:State,si:number[],di:number[],differences:MigrationRow['differences']=[],unknown:number[]=[])=>{counts[status]++;if(rows.length<1000)rows.push({status,sourceRows:si.map(i=>record(s,i)),destinationRows:di.map(i=>record(d,i)),differences,unknown})};
 const index=(t:Table,keys:number[],side:'source'|'destination')=>{const m=new Map<string,number[]>();t.rows.forEach((r,i)=>{const values=keys.map(k=>r[k]),v=canonical(values);if(values.some(x=>!x||!x.trim())||keys.some(k=>t.numeric?.[i]?.includes(k))){add('INVALID',side==='source'?[i]:[],side==='destination'?[i]:[]);return}const a=m.get(v)??[];a.push(i);m.set(v,a)});return m};
 const a=index(s,sk,'source'),b=index(d,dk,'destination');
 for(const key of new Set([...a.keys(),...b.keys()])){
  const x=a.get(key)??[],y=b.get(key)??[];
  if(x.length>1||y.length>1){add('AMBIGUOUS',x,y);continue}
  if(!x.length){add('DESTINATION_ONLY',x,y);continue}if(!y.length){add('SOURCE_ONLY',x,y);continue}
  const differences:MigrationRow['differences']=[],unknown:number[]=[];
  q.fields.forEach((f,i)=>{const l=s.rows[x[0]][f.source],r=d.rows[y[0]][f.destination];if(!l||!r){unknown.push(i);return}if(f.kind==='text'){if(l!==r)differences.push({field:i});return}
   try{const lc=currency(s.rows[x[0]][f.sourceCurrency!]),rc=currency(d.rows[y[0]][f.destinationCurrency!]);if(lc!==rc){unknown.push(i);return}const delta=money(r)-money(l);if(delta!==0n)differences.push({field:i,delta:decimal(delta),currency:lc})}catch{unknown.push(i)}});
  add(unknown.length?'MATCHED_INCOMPLETE':differences.length?'MATCHED_DIFFERENT':'MATCHED_IDENTICAL',x,y,differences,unknown);
 }
 return {counts,rows,sourceRows:s.rows.length,destinationRows:d.rows.length,previewTruncated:Object.values(counts).reduce((n,c)=>n+c,0)>rows.length,limitation:'Selected snapshots only; no creation, deletion or live-store claims. Equality applies only to selected comparable fields.'};
}
export type MigrationResult=ReturnType<typeof rehearse>&{runDigest?:string};
export function analysisProjection(t:Table,mapping:Record<string,number|null>,consent:boolean){
 validateTable(t);if(consent!==true)fail('PROJECTION','Confirm non-import analysis download');
 const entries=Object.entries(mapping);if(!entries.length||entries.length>=100||entries.some(([k,i])=>!/^([a-z][a-z0-9_]{0,50})$/.test(k)||i!==null&&(!Number.isInteger(i)||i<0||i>=t.headers.length)))fail('PROJECTION','Invalid analysis mapping');
 const headers=['CE_ANALYSIS_SOURCE_RECORD',...entries.flatMap(([k])=>['CE_ANALYSIS_'+k.toUpperCase(),'CE_ANALYSIS_STATUS_'+k.toUpperCase()])];
 if(headers.length>100||new Set(headers).size!==headers.length||(t.rows.length+1)*headers.length>2_000_000)fail('PROJECTION','Projection exceeds table limits');
 const output=[headers,...t.rows.map((r,i)=>[String(record(t,i)),...entries.flatMap(([,j])=>[j===null?'':r[j],j===null?'UNMAPPED':r[j]===''?'MISSING':'VALUE'])])];
 const data=csv(output,true);if(new TextEncoder().encode(data).length>10*1024*1024)fail('PROJECTION','Analysis exceeds 10 MiB; choose fewer fields');
 const actual=parseCSV(data,',',50000);if(canonical([actual.headers,...actual.rows])!==canonical(output))fail('PROJECTION','Projection reparse mismatch');
 return {filename:'CE_ANALYSIS_NOT_FOR_IMPORT.csv',data,manifest:{kind:'CE_ANALYSIS_NOT_FOR_IMPORT',rows:t.rows.length,unmappedFields:entries.filter(([,i])=>i===null).map(([k])=>k),omittedColumnIndexes:t.headers.flatMap((_,i)=>entries.some(([,j])=>i===j)?[]:[i])}};
}

/** Worker recomputes the current run before allowing a non-native projection. */
export async function verifiedProjection(q:ReadinessRequest,expected:string,consent:boolean){
 if(consent!==true||q.selections.length!==1)fail('PROJECTION','Confirm one current mapped profile');
 const r=await evaluateReadiness(q);
 if(r.runDigest!==expected)fail('PROJECTION','Source, mapping or context changed; run checks again');
 const output=analysisProjection(q.table,q.selections[0].mapping,true);
 return {...output,manifest:{...output.manifest,runDigest:r.runDigest,sourceDigest:r.sourceDigest}};
}
