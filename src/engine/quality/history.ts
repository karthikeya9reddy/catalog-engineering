import {canonical,fail,type Table} from '../data';
import {assertQualityTable} from './profile';
import {safeQualityJson} from './schema';
export function relationshipReport(child:Table,parent:Table,childColumns:string[],parentColumns:string[]){
 assertQualityTable(child);assertQualityTable(parent);
 if(!childColumns.length||childColumns.length!==parentColumns.length||new Set(childColumns).size!==childColumns.length||new Set(parentColumns).size!==parentColumns.length)fail('RELATION','Explicit exact tuple binding required');
 const cc=childColumns.map(h=>child.headers.indexOf(h)),pc=parentColumns.map(h=>parent.headers.indexOf(h));
 if(cc.includes(-1)||pc.includes(-1))fail('RELATION','Invalid column binding');
 if(child.rows.length+parent.rows.length>100000)return {coverage:'UNAVAILABLE' as const,reason:'Endpoint budget exceeded'};
 const index=new Map<string,number>();for(const row of parent.rows){const values=pc.map(c=>row[c]);if(values.every(v=>v.trim())){const k=canonical(values);index.set(k,(index.get(k)??0)+1)}}
 const orphans:number[]=[],ambiguous:number[]=[],missing:number[]=[];let eligible=0,matched=0;
 child.rows.forEach((row,i)=>{const values=cc.map(c=>row[c]);if(!values.every(v=>v.trim())){missing.push(i+1);return}eligible++;const count=index.get(canonical(values))??0;if(count===0)orphans.push(i+1);else if(count>1)ambiguous.push(i+1);else matched++});
 return {coverage:'FULL' as const,orphans,ambiguous,missing,eligible,matched,parentDuplicateGroups:[...index.values()].filter(n=>n>1).length};
}
type Metric={metricId:string;definitionVersion:number;numerator:number;denominator:number;status:'MEASURED'|'NA'};
export type QualitySummary={schemaVersion:1;id:string;projectId:string;capturedAt:string;sourceDigest:string;scopeSignature:string;parserVersion:number;schemaId:string;schemaRevision:number;suiteId:string;suiteRevision:number;engineVersion:number;kind:'SOURCE'|'DRAFT';coverage:'FULL'|'PARTIAL';rowCount:number;metrics:Metric[];diagnosticCounts:{BLOCK:number;WARN:number;INFO:number}};
const keys=(v:unknown,fields:string[])=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===fields.length&&fields.every(k=>Object.hasOwn(v,k));
const integer=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
const id=(x:unknown)=>typeof x==='string'&&x.length>0&&x.length<=120;
export function validateSummary(v:unknown):QualitySummary{
 safeQualityJson(v,1024*1024);
 if(!keys(v,['schemaVersion','id','projectId','capturedAt','sourceDigest','scopeSignature','parserVersion','schemaId','schemaRevision','suiteId','suiteRevision','engineVersion','kind','coverage','rowCount','metrics','diagnosticCounts']))fail('SUMMARY','Invalid summary shape');
 const s=v as QualitySummary;
 if(s.schemaVersion!==1||![s.id,s.projectId,s.schemaId,s.suiteId].every(id)||typeof s.capturedAt!=='string'||!Number.isFinite(Date.parse(s.capturedAt))||![s.sourceDigest,s.scopeSignature].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))||![s.parserVersion,s.schemaRevision,s.suiteRevision,s.engineVersion].every(x=>integer(x)&&x>0)||!['SOURCE','DRAFT'].includes(s.kind)||!['FULL','PARTIAL'].includes(s.coverage)||!integer(s.rowCount)||s.rowCount>50000||!Array.isArray(s.metrics)||s.metrics.length>100||!keys(s.diagnosticCounts,['BLOCK','WARN','INFO'])||!Object.values(s.diagnosticCounts).every(integer))fail('SUMMARY','Invalid summary metadata');
 const ids=new Set<string>();
 for(const m of s.metrics){if(!keys(m,['metricId','definitionVersion','numerator','denominator','status'])||!id(m.metricId)||ids.has(m.metricId)||!integer(m.definitionVersion)||m.definitionVersion===0||!integer(m.numerator)||!integer(m.denominator)||m.numerator>m.denominator||!['MEASURED','NA'].includes(m.status)||m.status==='MEASURED'&&m.denominator===0||m.status==='NA'&&(m.numerator!==0||m.denominator!==0))fail('SUMMARY','Invalid metric');ids.add(m.metricId)}
 return structuredClone(s);
}
export function summaryDelta(a:QualitySummary,b:QualitySummary,metricId:string){
 a=validateSummary(a);b=validateSummary(b);
 const scopes=['projectId','scopeSignature','parserVersion','schemaId','schemaRevision','suiteId','suiteRevision','engineVersion','kind','coverage'] as const;
 if(scopes.some(k=>a[k]!==b[k])||a.coverage!=='FULL')return {status:'NONCOMPARABLE' as const};
 const x=a.metrics.find(m=>m.metricId===metricId),y=b.metrics.find(m=>m.metricId===metricId);
 if(!x||!y||x.definitionVersion!==y.definitionVersion)return {status:'NONCOMPARABLE' as const};
 if(x.status==='NA'||y.status==='NA')return {status:'NA' as const};
 return {status:'COMPARABLE' as const,numerator:String((BigInt(y.numerator)*BigInt(x.denominator)-BigInt(x.numerator)*BigInt(y.denominator))*100n),denominator:String(BigInt(x.denominator)*BigInt(y.denominator)),before:x,after:y};
}
export function prepareSummary(records:QualitySummary[],raw:QualitySummary,consent:boolean){
 if(consent!==true)fail('SUMMARY','Explicit consent required');const s=validateSummary(raw);
 if(records.some(r=>r.id===s.id)||records.length>=100||records.filter(r=>r.projectId===s.projectId).length>=20)fail('SUMMARY','Snapshot count cap or duplicate ID; explicitly delete first');
 if(new TextEncoder().encode(canonical([...records,s])).byteLength>10*1024*1024)fail('SUMMARY','Snapshot quota exceeded');return s;
}
const DB='catalog-engineering-v1.3-quality';
function open(){return new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open(DB,1);let blocked=false;req.onupgradeneeded=()=>req.result.createObjectStore('summaries',{keyPath:'id'});req.onerror=()=>reject(req.error);req.onblocked=()=>{blocked=true;reject(Error('Close other Studio tabs and retry'))};req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();if(blocked)db.close();else resolve(db)}})}
async function transact<T>(mode:IDBTransactionMode,fn:(records:QualitySummary[],store:IDBObjectStore)=>T){const db=await open();try{return await new Promise<T>((resolve,reject)=>{const tx=db.transaction('summaries',mode),store=tx.objectStore('summaries'),req=store.getAll();let result:T,reason:unknown;req.onsuccess=()=>{try{result=fn((req.result as unknown[]).map(validateSummary),store)}catch(e){reason=e;tx.abort()}};tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(reason??tx.error??Error('Quality storage transaction aborted'));tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
export const saveSummary=(s:QualitySummary,consent:boolean)=>transact('readwrite',(records,store)=>{const v=prepareSummary(records,s,consent);store.add(v);return v});
export const listSummaries=(projectId:string)=>transact('readonly',records=>records.filter(r=>r.projectId===projectId));
export const deleteSummary=(projectId:string,id:string)=>transact('readwrite',(records,store)=>{if(records.some(r=>r.projectId===projectId&&r.id===id))store.delete(id)});
export const clearQualitySummaries=()=>new Promise<void>((resolve,reject)=>{const req=indexedDB.deleteDatabase(DB);req.onsuccess=()=>resolve();req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Quality deletion blocked; close other Studio tabs and retry'))});
