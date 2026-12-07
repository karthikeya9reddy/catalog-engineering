// A non-sensitive local revocation marker prevents a tab with stale in-memory
// settings from recreating data after a clear-all transaction. No file data is stored.
const key='catalog-engineering-v1.3-clear-epoch';
export function qualityStorageEpoch(projectId?:string):string|null{
 try{return JSON.stringify([localStorage.getItem(key)??'initial',projectId?(localStorage.getItem(key+':'+projectId)??'initial'):null])}catch{return null}
}
export function revokeQualityStorage(projectId?:string){
 try{localStorage.setItem(projectId?key+':'+projectId:key,crypto.randomUUID())}catch{/* Writes are disabled if the marker is unavailable. */}
}
export function assertQualityStorageEpoch(expected:string|null,projectId?:string){
 if(expected===null||qualityStorageEpoch(projectId)!==expected)throw Error('Local storage was cleared or is unavailable; reopen the source before saving.');
}
