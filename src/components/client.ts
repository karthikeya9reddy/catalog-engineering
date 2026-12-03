import type {Table} from '../engine/data';
export class LocalWorker{
 private worker:Worker|null=null;private reject:((e:Error)=>void)|null=null;
 cancel(){this.worker?.terminate();this.worker=null;this.reject?.(new Error('Canceled'));this.reject=null}
 run<T>(operation:string,payload:unknown,transfer:Transferable[]=[]):Promise<T>{this.cancel();return new Promise((resolve,reject)=>{const w=new Worker(new URL('../engine/worker.ts',import.meta.url));this.worker=w;this.reject=reject;const requestId=crypto.randomUUID();const finish=()=>{w.terminate();if(this.worker===w){this.worker=null;this.reject=null}};w.onmessage=e=>{if(e.data.requestId!==requestId)return;finish();if(e.data.type==='error')reject(new Error(e.data.safeMessage));else resolve(e.data.value as T)};w.onerror=()=>{finish();reject(new Error('Worker could not process this file'))};w.postMessage({requestId,runId:requestId,revision:1,operation,payload},transfer)})}
 async parse(file:File,sheet:string,delimiter:string,studio=false):Promise<Table>{if(file.size>(studio?20:10)*1024*1024)throw new Error('File exceeds size limit');const buffer=await file.arrayBuffer();return this.run('parse',{buffer,format:/\.xlsx$/i.test(file.name)?'xlsx':'csv',sheet,delimiter,studio},[buffer])}
}
export function download(name:string,data:string,type='application/json'){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
