import {qualityStorageEpoch,assertQualityStorageEpoch} from './storage-epoch';
import {canonical,fail} from '../data';
import {validateSchema,validateQualitySuite,safeQualityJson,type QualitySchema,type QualitySuite} from './schema';
import {validateSummary,type QualitySummary} from './history';
export type QualityConfiguration={schema:QualitySchema;suite:QualitySuite};
export type ConfigRecord=QualityConfiguration&{key:string;storageRevision:number};
const bytes=(x:unknown)=>new TextEncoder().encode(canonical(x)).byteLength;
function validated(raw:QualityConfiguration):QualityConfiguration{
 const schema=validateSchema(raw.schema);return {schema,suite:validateQualitySuite(raw.suite,schema)};
}
export function prepareQualityConfig(records:ConfigRecord[],raw:QualityConfiguration,expectedRevision:number,consent:boolean):ConfigRecord{
 if(consent!==true)fail('CONFIG','Explicit consent required');
 const {schema,suite}=validated(raw);
 const scoped=records.filter(r=>r.schema.projectId===schema.projectId&&r.schema.id===schema.id);
 if(scoped.some(r=>r.schema.revision===schema.revision&&canonical(r.schema)!==canonical(schema)||r.suite.id===suite.id&&r.suite.revision===suite.revision&&canonical(r.suite)!==canonical(suite)))fail('CONFIG','Pinned revision content conflict');
 const latest=Math.max(0,...scoped.map(r=>r.storageRevision));
 if(latest!==expectedRevision)fail('CONFIG','Revision conflict; reload or explicitly clone');
 if(scoped.length>=20)fail('CONFIG','Revision cap reached');
 const total=new Set(records.map(r=>canonical([r.schema.projectId,r.schema.id]))),project=new Set(records.filter(r=>r.schema.projectId===schema.projectId).map(r=>r.schema.id));
 if(!scoped.length&&(total.size>=100||project.size>=20))fail('CONFIG','Configuration count cap');
 const next={schema,suite,storageRevision:latest+1,key:canonical([schema.projectId,schema.id,latest+1])};
 if(bytes([...records,next])>10*1024*1024)fail('CONFIG','Configuration quota exceeded');
 return next;
}
// Separate namespace means existing app and v1.3 summary store can roll back independently.
const DB='catalog-engineering-v1.3-quality-config',STORE='configs';
function open(){return new Promise<IDBDatabase>((resolve,reject)=>{const req=indexedDB.open(DB,1);let blocked=false;req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'key'});req.onerror=()=>reject(req.error);req.onblocked=()=>{blocked=true;reject(Error('Close other Studio tabs and retry'))};req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();if(blocked)db.close();else resolve(db)}})}
async function transact<T>(mode:IDBTransactionMode,fn:(records:ConfigRecord[],store:IDBObjectStore)=>T){const db=await open();try{return await new Promise<T>((resolve,reject)=>{const tx=db.transaction(STORE,mode),store=tx.objectStore(STORE),req=store.getAll();let result:T,reason:unknown;req.onsuccess=()=>{try{const records=(req.result as ConfigRecord[]).map(r=>{const value=validated(r);if(!Number.isSafeInteger(r.storageRevision)||r.storageRevision<1||r.key!==canonical([value.schema.projectId,value.schema.id,r.storageRevision]))fail('CONFIG','Invalid persisted configuration');return {...value,key:r.key,storageRevision:r.storageRevision}});result=fn(records,store)}catch(e){reason=e;tx.abort()}};tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(reason??tx.error??Error('Quality configuration transaction aborted'));tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
export const saveQualityConfig=(raw:QualityConfiguration,expectedRevision:number,consent:boolean,epoch=qualityStorageEpoch(raw.schema.projectId))=>transact('readwrite',(records,store)=>{assertQualityStorageEpoch(epoch,raw.schema.projectId);const next=prepareQualityConfig(records,raw,expectedRevision,consent);store.add(next);return next});
export const listQualityConfigs=(projectId:string)=>transact('readonly',records=>records.filter(r=>r.schema.projectId===projectId).sort((a,b)=>a.storageRevision-b.storageRevision));
export const deleteQualityConfig=(projectId:string,recordKey:string)=>transact('readwrite',(records,store)=>{if(records.some(r=>r.schema.projectId===projectId&&r.key===recordKey))store.delete(recordKey)});
export const clearProjectQualityConfigs=(projectId:string)=>transact('readwrite',(records,store)=>{for(const r of records)if(r.schema.projectId===projectId)store.delete(r.key)});
export const clearQualityConfigs=()=>new Promise<void>((resolve,reject)=>{const req=indexedDB.deleteDatabase(DB);req.onsuccess=()=>resolve();req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Quality config deletion blocked; close other Studio tabs and retry'))});
export function portableSummary(raw:QualitySummary){const {projectId,...s}=validateSummary(raw);void projectId;return canonical({schemaVersion:1,kind:'CE_QUALITY_SUMMARY',summary:s})}
export function importSummary(text:string,projectId:string){
 if(new TextEncoder().encode(text).byteLength>1024*1024)fail('SUMMARY','Portable summary size limit');
 let value:unknown;try{value=JSON.parse(text)}catch{fail('SUMMARY','Malformed summary')}
 safeQualityJson(value,1024*1024);
 if(!value||typeof value!=='object'||Array.isArray(value))fail('SUMMARY','Invalid summary');
 const v=value as Record<string,unknown>;
 if(Object.keys(v).length!==3||v.schemaVersion!==1||v.kind!=='CE_QUALITY_SUMMARY'||!v.summary||typeof v.summary!=='object'||Array.isArray(v.summary)||Object.hasOwn(v.summary,'projectId'))fail('SUMMARY','Invalid portable summary');
 const original=validateSummary({...v.summary as object,projectId});
 return {verification:'IMPORTED_UNVERIFIED' as const,summary:validateSummary({...original,id:crypto.randomUUID()})};
}
