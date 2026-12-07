import {canonical,fail} from '../data';
import {safeQualityJson} from '../quality/schema';
import {assertQualityStorageEpoch,qualityStorageEpoch} from '../quality/storage-epoch';
import {profile,profileIds,type Selection,type Context,type Mapping} from './profiles';
const bad=(message:string):never=>fail('READINESS_PLAN',message);
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(v:unknown,allowed:string[]):v is Record<string,unknown>=>object(v)&&Object.keys(v).length===allowed.length&&allowed.every(k=>Object.hasOwn(v,k));
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const str=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max;
export function validateSelection(v:unknown,width:number):Selection{
 if(!keys(v,['id','version','context','mapping']))return bad('Unknown selection properties');
 const p=profile(v.id);
 if(v.version!==p.profileVersion||!keys(v.context,['purpose','country','currency','language']))return bad('Unknown profile version or context');
 const c=v.context;if(typeof c.purpose!=='string'||!['source','overwrite','online'].includes(c.purpose)||typeof c.country!=='string'||!/^(?:[A-Z]{2})?$/.test(c.country)||typeof c.currency!=='string'||!/^(?:[A-Z]{3})?$/.test(c.currency)||typeof c.language!=='string'||!/^(?:[a-z]{2})?$/.test(c.language))return bad('Invalid context');
 if(!keys(v.mapping,p.fields.map(f=>f.id)))return bad('Unknown mapping fields');
 for(const i of Object.values(v.mapping))if(i!==null&&!integer(i,0,width-1))return bad('Invalid column reference');
 return {id:p.profileId,version:p.profileVersion,context:c as Context,mapping:v.mapping as Mapping};
}
export type Plan={schemaVersion:1;id:string;revision:number;projectId:string;sourceHeaderSignature:string[];selections:Selection[];excluded:number[];description:string};
export function validatePlan(v:unknown):Plan{
 safeQualityJson(v);
 if(!keys(v,['schemaVersion','id','revision','projectId','sourceHeaderSignature','selections','excluded','description'])||v.schemaVersion!==1||!str(v.id,80)||!v.id||!str(v.projectId,80)||!v.projectId||!integer(v.revision,1,20)||!str(v.description,120))return bad('Invalid plan metadata');
 const h=v.sourceHeaderSignature;if(!Array.isArray(h)||h.length===0||h.length>100||h.some(s=>!str(s,65536)||!s.trim())||new Set(h).size!==h.length)return bad('Invalid header signature');
 if(!Array.isArray(v.selections)||v.selections.length<1||v.selections.length>profileIds.length)return bad('Select one to three profiles');
 const selections=v.selections.map(s=>validateSelection(s,h.length));if(new Set(selections.map(s=>s.id)).size!==selections.length)return bad('Duplicate profile');
 if(!Array.isArray(v.excluded)||v.excluded.some(x=>!integer(x,0,h.length-1))||new Set(v.excluded).size!==v.excluded.length||selections.some(s=>Object.values(s.mapping).some(i=>i!==null&&(v.excluded as number[]).includes(i))))return bad('Invalid exclusions');
 return {...v,selections} as Plan;
}
export function importPlan(text:string,projectId:string){if(new TextEncoder().encode(text).length>256*1024)bad('Plan exceeds 256 KiB');const p=validatePlan(JSON.parse(text));return {...p,id:crypto.randomUUID(),projectId,revision:1}}
export function sameHeaders(p:Plan,headers:string[]){return canonical(p.sourceHeaderSignature)===canonical(headers)}
export function preparePlan(records:Plan[],raw:unknown,expected:number,consent:boolean){
 if(!consent)bad('Explicit consent required');const p=validatePlan(raw);const prior=records.filter(r=>r.id===p.id&&r.projectId===p.projectId);const revision=Math.max(0,...prior.map(r=>r.revision));if(revision!==expected||p.revision!==revision+1)bad('Revision conflict; reload or clone');
 if(!prior.length&&(new Set(records.map(r=>canonical([r.projectId,r.id]))).size>=150||new Set(records.filter(r=>r.projectId===p.projectId).map(r=>r.id)).size>=30))bad('Plan count cap reached');
 if(new TextEncoder().encode(canonical([...records,p])).length>10*1024*1024)bad('Plan quota reached');return p;
}
const DB='catalog-engineering-v1.4-readiness-plans',STORE='plans';
function open(){return new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(DB,1);let blocked=false;r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:['projectId','id','revision']});r.onerror=()=>reject(r.error);r.onblocked=()=>{blocked=true;reject(Error('Close other Studio tabs and retry'))};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();if(blocked)r.result.close();else resolve(r.result)}})}
async function transaction<T>(mode:IDBTransactionMode,fn:(rows:Plan[],s:IDBObjectStore)=>T){const db=await open();try{return await new Promise<T>((resolve,reject)=>{const tx=db.transaction(STORE,mode),s=tx.objectStore(STORE),r=s.getAll();let value:T,reason:unknown;r.onsuccess=()=>{try{value=fn(r.result.map(validatePlan),s)}catch(e){reason=e;tx.abort()}};tx.oncomplete=()=>resolve(value);tx.onabort=()=>reject(reason??tx.error??Error('Plan transaction aborted'));tx.onerror=()=>reject(tx.error)})}finally{db.close()}}
export const savePlan=(p:Plan,expected:number,consent:boolean,epoch=qualityStorageEpoch(p.projectId))=>transaction('readwrite',(rows,s)=>{assertQualityStorageEpoch(epoch,p.projectId);const next=preparePlan(rows,p,expected,consent);s.add(next);return next});
export const listPlans=(projectId:string)=>transaction('readonly',rows=>rows.filter(p=>p.projectId===projectId));
export const deletePlan=(projectId:string,id:string)=>transaction('readwrite',(rows,s)=>{for(const r of rows)if(r.projectId===projectId&&r.id===id)s.delete([r.projectId,r.id,r.revision])});
export const clearProjectPlans=(projectId:string)=>transaction('readwrite',(rows,s)=>{for(const r of rows)if(r.projectId===projectId)s.delete([r.projectId,r.id,r.revision])});
export const clearPlans=()=>new Promise<void>((resolve,reject)=>{const r=indexedDB.deleteDatabase(DB);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Plan deletion blocked; close other Studio tabs and retry'))});

export function exportPlan(raw:unknown){const text=JSON.stringify(validatePlan(raw),null,2);if(new TextEncoder().encode(text).length>256*1024)bad('Plan exceeds 256 KiB; use shorter headers or fewer selected fields in a fresh source');return text}
