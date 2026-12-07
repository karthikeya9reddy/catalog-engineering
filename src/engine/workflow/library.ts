import {canonical,currency,digest,fail,type Table} from '../data';
import {describe} from '../intelligence/drift';
import type {Mapping} from '../operations';
import {assertSafeJson,compileRecipe,fields,parseConfig,revision,str,type Recipe} from './recipe';
export type MappingProfile={schemaVersion:1;id:string;projectId:string;supplierId:string;revision:number;label:string;headerSignature:string;fieldMap:Mapping;namespace:string;currency:string;unit:string;sheetSelector:string};
export type PortableMapping=Pick<MappingProfile,'label'|'headerSignature'|'fieldMap'|'namespace'|'currency'|'unit'|'sheetSelector'>;
const error=(message:string):never=>fail('LIBRARY',message);
function checkMapping(value:unknown):asserts value is PortableMapping{
 fields(value,['label','headerSignature','fieldMap','namespace','currency','unit','sheetSelector']);
 if(!str(value.label)||typeof value.headerSignature!=='string'||!/^[0-9a-f]{64}$/.test(value.headerSignature)||!str(value.namespace)||!str(value.currency)||!str(value.unit)||typeof value.sheetSelector!=='string'||value.sheetSelector.length>200)error('Invalid mapping configuration');
 currency(value.currency as string);fields(value.fieldMap,['sku','gtin','cost','quantity','trusted']);
 const m=value.fieldMap;
 if(typeof m.trusted!=='boolean'||['sku','gtin','cost','quantity'].some(k=>typeof m[k]!=='string'||String(m[k]).length>65536)||!m.cost||!m.sku&&!m.gtin||new Set([m.sku,m.gtin,m.cost,m.quantity].filter(Boolean)).size!==[m.sku,m.gtin,m.cost,m.quantity].filter(Boolean).length)error('Invalid explicit field mapping');
}
export function validateMapping(value:unknown):MappingProfile{
 assertSafeJson(value);fields(value,['schemaVersion','id','projectId','supplierId','revision','label','headerSignature','fieldMap','namespace','currency','unit','sheetSelector']);
 const {schemaVersion,id,projectId,supplierId,revision:rev,...mapping}=value;
 if(schemaVersion!==1||!str(id)||!str(projectId)||!str(supplierId)||!revision(rev))error('Invalid scoped mapping');
 checkMapping(mapping);return structuredClone(value) as MappingProfile;
}
export async function headerSignature(t:Table,supplierId:string,declaredCurrency:string,unit:string){
 const d=describe(t,supplierId,1,declaredCurrency,unit);
 // Explicit header order, sheet and observed nonblank type category set, no raw values or row counts.
 return digest({headers:d.headers,sheet:d.sheet,categories:d.headers.map(h=>d.types[h].slice(1).map(n=>n>0))});
}
export async function mappingDraft(profile:MappingProfile,scope:{projectId:string;supplierId:string;currency:string;unit:string;namespace:string},table:Table){
 const p=validateMapping(profile);
 if(p.projectId!==scope.projectId||p.supplierId!==scope.supplierId||p.currency!==scope.currency||p.unit!==scope.unit||p.namespace!==scope.namespace||p.sheetSelector!==(table.sheet??'')||p.headerSignature!==await headerSignature(table,scope.supplierId,scope.currency,scope.unit))return {status:'REMAP_REQUIRED' as const};
 if([p.fieldMap.sku,p.fieldMap.gtin,p.fieldMap.cost,p.fieldMap.quantity].filter(Boolean).some(h=>!table.headers.includes(h)))return {status:'REMAP_REQUIRED' as const};
 return {status:'CONFIRM_REQUIRED' as const,mapping:{...p.fieldMap},mappingRevision:p.revision,confirmed:false as const};
}
export function portableRecipe(value:Recipe){
 const r=compileRecipe(value);
 if(r.schemaVersion!==1)error('Portable V2 recipe requires explicit quality configuration export; unsupported in this reader');
 return canonical({schemaVersion:1,kind:'CE_RECIPE',recipe:{name:r.name,slots:r.slots.map(s=>({role:s.role,...(s.supplierProfileId?{profilePlaceholder:'Select supplier mapping'}:{})})),steps:r.steps.map(s=>({kind:s.kind,config:s.config})),policyPlaceholder:'Select policy suite'},compatibility:r.engineCompatibility});
}
export function importRecipe(text:string,projectId:string,suite:{id:string;revision:number}){
 const value=parseConfig(text);fields(value,['schemaVersion','kind','recipe','compatibility']);
 if(value.schemaVersion!==1||value.kind!=='CE_RECIPE')error('Unsupported portable recipe');
 const r=value.recipe;fields(r,['name','slots','steps','policyPlaceholder']);
 if(!str(r.policyPlaceholder)||!Array.isArray(r.slots)||!Array.isArray(r.steps))error('Invalid portable recipe');
 const slots=(r.slots as unknown[]).map(s=>{fields(s,['role'],['profilePlaceholder']);if(s.profilePlaceholder!==undefined&&!str(s.profilePlaceholder))error('Invalid profile placeholder');return {id:crypto.randomUUID(),role:s.role}});
 const steps=(r.steps as unknown[]).map(s=>{fields(s,['kind','config']);return {id:crypto.randomUUID(),kind:s.kind,config:s.config}});
 return compileRecipe({schemaVersion:1,id:crypto.randomUUID(),projectId,revision:1,name:r.name,slots,steps,policySuiteRef:{id:suite.id,revision:suite.revision},engineCompatibility:value.compatibility});
}
export function importMappingBundle(text:string):PortableMapping[]{
 const v=parseConfig(text);fields(v,['schemaVersion','kind','profiles']);if(v.schemaVersion!==1||v.kind!=='CE_MAPPING'||!Array.isArray(v.profiles)||v.profiles.length>100)error('Invalid mapping bundle');
 return (v.profiles as unknown[]).map(p=>{checkMapping(p);return structuredClone(p)});
}
export function portableMapping(profiles:MappingProfile[]){
 const result=profiles.map(p=>{const {label,headerSignature,fieldMap,namespace,currency,unit,sheetSelector}=validateMapping(p);return {label,headerSignature,fieldMap,namespace,currency,unit,sheetSelector}});
 const text=canonical({schemaVersion:1,kind:'CE_MAPPING',profiles:result});importMappingBundle(text);return text;
}

type RecordValue={kind:'recipe';value:Recipe}|{kind:'mapping';value:MappingProfile};
export type ConfigRecord=RecordValue&{key:string};
const DB='catalog-engineering-v1.2-config',STORE='config';
async function open(){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open(DB,1);let blocked=false;
  req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'key'});
  req.onblocked=()=>{blocked=true;reject(Error('Close other Studio tabs and retry'))};
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();if(blocked)db.close();else resolve(db)};
 });
}
const key=(r:RecordValue)=>canonical([r.kind,r.value.projectId,r.value.id,r.value.revision]);
export function prepareSave(existing:ConfigRecord[],record:RecordValue,expectedRevision:number,consent:boolean):ConfigRecord{
 if(!consent)error('Explicit consent required to save configuration');
 const checked:RecordValue=record.kind==='recipe'?{kind:'recipe',value:compileRecipe(record.value)}:{kind:'mapping',value:validateMapping(record.value)};
 const same=existing.filter(r=>r.kind===checked.kind&&r.value.id===checked.value.id&&r.value.projectId===checked.value.projectId);
 const latest=Math.max(0,...same.map(r=>r.value.revision));
 if(expectedRevision!==latest||checked.value.revision!==latest+1)error('Revision conflict; reload or clone');
 if(same.length>=20)error('Revision cap reached; clone or delete explicitly');
 const scope=(project?:string)=>new Set(existing.filter(r=>r.kind===checked.kind&&(!project||r.value.projectId===project)).map(r=>canonical([r.value.projectId,r.value.id]))).size;
 if(!same.length&&(scope(checked.value.projectId)>=(checked.kind==='recipe'?50:100)||scope()>=(checked.kind==='recipe'?200:500)))error('Configuration count cap reached');
 const entry={...checked,key:key(checked)};
 if([...existing,entry].reduce((n,r)=>n+new TextEncoder().encode(canonical(r)).length,0)>10*1024*1024)error('Configuration quota exceeded');
 return entry;
}
async function transact<T>(mode:IDBTransactionMode,fn:(records:ConfigRecord[],store:IDBObjectStore)=>T):Promise<T>{
 const db=await open();
 try{return await new Promise<T>((resolve,reject)=>{
  const tx=db.transaction(STORE,mode),store=tx.objectStore(STORE),req=store.getAll();let value:T,reason:unknown;
  req.onsuccess=()=>{try{value=fn(req.result as ConfigRecord[],store)}catch(e){reason=e;tx.abort()}};
  tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(reason??tx.error??Error('Configuration transaction aborted'));tx.onerror=()=>reject(tx.error);
 })}finally{db.close()}
}
export const saveConfig=(record:RecordValue,expectedRevision:number,consent:boolean)=>{
 if(!consent)return Promise.reject(Error('Explicit consent required'));
 return transact('readwrite',(records,store)=>{const next=prepareSave(records,record,expectedRevision,consent);store.add(next);return next});
};
export const listConfig=(projectId:string)=>transact('readonly',records=>records.filter(r=>r.value.projectId===projectId));
export const deleteConfig=(projectId:string,kind:RecordValue['kind'],id:string)=>transact('readwrite',(records,store)=>{for(const r of records)if(r.value.projectId===projectId&&r.kind===kind&&r.value.id===id)store.delete(r.key)});
export const clearProjectConfig=(projectId:string)=>transact('readwrite',(records,store)=>{for(const r of records)if(r.value.projectId===projectId)store.delete(r.key)});
export const clearWorkflowConfig=()=>new Promise<void>((resolve,reject)=>{
 const request=indexedDB.deleteDatabase(DB);request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error);request.onblocked=()=>reject(Error('Workflow deletion blocked; close other Studio tabs and retry'));
});
