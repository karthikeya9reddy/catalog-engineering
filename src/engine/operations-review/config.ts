/** O07: explicit configuration only, never an artifact or prior review. */
import {fail} from '../data';
export type ReviewBookmark={schemaVersion:1;label:string;goal:'review'|'inspect'|'compare'|'quality'|'readiness'|'workflow'|'migration';step:'inputs'};
const key='ce-operations-config-v1';
export function validateBookmark(value:unknown):ReviewBookmark{
 if(!value||typeof value!=='object'||Array.isArray(value))fail('CONFIG','Configuration must be a supported object');
 const v=value as Record<string,unknown>;
 if(Object.keys(v).length!==4||!['schemaVersion','label','goal','step'].every(k=>Object.hasOwn(v,k))||v.schemaVersion!==1||typeof v.label!=='string'||!v.label.trim()||v.label.length>80||/[\u0000-\u001f\u007f]|(?:https?:\/\/|javascript:|data:)/i.test(v.label)||typeof v.goal!=='string'||!['review','inspect','compare','quality','readiness','workflow','migration'].includes(v.goal)||v.step!=='inputs')fail('CONFIG','Unsupported configuration fields, label, goal or version');
 return {schemaVersion:1,label:v.label,goal:v.goal as ReviewBookmark['goal'],step:'inputs'};
}
export function parseBookmark(text:string){
 if(new TextEncoder().encode(text).byteLength>65536)fail('CONFIG','Configuration exceeds 64 KiB');
 let value:unknown;try{value=JSON.parse(text)}catch{fail('CONFIG','Invalid configuration JSON')}
 return validateBookmark(value);
}
export function saveBookmark(v:unknown,consent:boolean,storage:Pick<Storage,'setItem'>=localStorage){
 if(consent!==true)fail('CONFIG','Explicit local configuration consent required');
 const config=validateBookmark(v);storage.setItem(key,JSON.stringify(config));return config;
}
export function loadBookmark(storage:Pick<Storage,'getItem'>=localStorage){const text=storage.getItem(key);return text===null?null:parseBookmark(text)}
export function clearOperationsConfig(storage:Pick<Storage,'removeItem'>=localStorage){storage.removeItem(key)}
