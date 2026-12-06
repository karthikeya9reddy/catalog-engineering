import type {Table} from '../engine/data';

const PROCESS_TIMEOUT_MS=120_000;

/** Each request owns its worker and one settlement path. Aborted/stale jobs
 * cannot overwrite a newer result, retain a timer or leave a worker alive. */
export class LocalWorker{
 private generation=0;
 private cancelActive:(()=>void)|null=null;
 cancel(){this.generation++;this.cancelActive?.();this.cancelActive=null}
 run<T>(operation:string,payload:unknown,transfer:Transferable[]=[]):Promise<T>{
  this.cancel();const revision=this.generation;
  return new Promise<T>((resolve,reject)=>{
   const requestId=crypto.randomUUID();
   let w:Worker;
   try{w=new Worker(new URL('../engine/worker.ts',import.meta.url))}
   catch{reject(new Error('Could not start local file processing'));return}
   let settled=false,timer:ReturnType<typeof setTimeout>|undefined;
   const finish=(error?:Error,value?:T)=>{
    if(settled)return;settled=true;
    if(timer!==undefined)clearTimeout(timer);
    w.onmessage=w.onerror=w.onmessageerror=null;
    w.terminate();
    if(this.cancelActive===abort)this.cancelActive=null;
    if(error)reject(error);else resolve(value as T);
   };
   const abort=()=>finish(new Error('Canceled'));
   this.cancelActive=abort;
   timer=setTimeout(()=>finish(new Error('Processing timed out; try a smaller file')),PROCESS_TIMEOUT_MS);
   w.onmessage=e=>{
    if(settled||this.generation!==revision)return;
    const data=e.data;
    if(!data||data.requestId!==requestId||data.runId!==requestId||data.revision!==revision)return;
    if(data.type==='error')finish(new Error(typeof data.safeMessage==='string'?data.safeMessage:'Processing failed'));
    else if(data.type==='result')finish(undefined,data.value as T);
    else finish(new Error('Unexpected processing response'));
   };
   w.onerror=()=>finish(new Error('Worker could not process this file'));
   w.onmessageerror=()=>finish(new Error('Could not decode local processing result'));
   try{w.postMessage({requestId,runId:requestId,revision,operation,payload},transfer)}
   catch{finish(new Error('Could not send data for local processing'))}
  });
 }
 async parse(file:File,sheet:string,delimiter:string,studio=false):Promise<Table>{
  if(!/\.(csv|xlsx)$/i.test(file.name))throw new Error('Choose a CSV or XLSX file');
  if(file.size>(studio?20:10)*1024*1024)throw new Error('File exceeds size limit');
  this.cancel();const revision=this.generation;const buffer=await file.arrayBuffer();
  if(revision!==this.generation)throw Error('Canceled');
  return this.run('parse',{buffer,format:/\.xlsx$/i.test(file.name)?'xlsx':'csv',sheet,delimiter,studio},[buffer]);
 }
}
export function download(name:string,data:string,type='application/json'){
 const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');
 a.href=url;a.download=name;
 try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
}
