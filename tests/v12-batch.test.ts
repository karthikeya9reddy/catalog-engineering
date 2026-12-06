import {expect,it} from 'vitest';
import {BatchQueue} from '../src/engine/workflow/batch';
import {createRecipe} from '../src/engine/workflow/recipe';
import type {WorkflowResult} from '../src/engine/workflow/runner';
const recipe=()=>createRecipe('p',{id:'suite',revision:1});
const result=(state:WorkflowResult['state']):WorkflowResult=>({state,revision:1,steps:[]});
it('isolates sequential valid/blocked/missing jobs and retains only one detail',async()=>{
 let concurrent=0,max=0;
 const q=new BatchQueue<string>(recipe(),async job=>{concurrent++;max=Math.max(max,concurrent);await Promise.resolve();concurrent--;return result(job.binding as WorkflowResult['state'])},()=>{},()=>{});
 for(const state of ['WAITING_REVIEW','BLOCKED','WAITING_MAPPING'])q.enqueue({id:state,files:[],binding:state});
 await q.start();
 expect(max).toBe(1);expect(q.snapshot().jobs.map(j=>j.state)).toEqual(['WAITING_REVIEW','BLOCKED','WAITING_INPUT']);
 expect(q.snapshot().activeId).toBe('WAITING_MAPPING');expect(q.snapshot().active?.state).toBe('WAITING_MAPPING');
 q.retry('BLOCKED',{id:'BLOCKED',files:[],binding:'WAITING_REVIEW'});await q.start();
 expect(q.snapshot().jobs[1]).toMatchObject({attempt:2,state:'WAITING_REVIEW'});
});
it('stop cancels active and queued work, ignores late completion, enforces cap',async()=>{
 let complete:(s:WorkflowResult)=>void=()=>{};let cancelled=false;
 const q=new BatchQueue(recipe(),()=>new Promise(resolve=>{complete=resolve}),()=>{cancelled=true},()=>{});
 for(let i=0;i<10;i++)q.enqueue({id:String(i),files:[],binding:null});
 expect(()=>q.enqueue({id:'overflow',files:[],binding:null})).toThrow('10');
 const p=q.start();q.stop();complete(result('WAITING_REVIEW'));await p;
 expect(cancelled).toBe(true);expect(q.snapshot().jobs.every(j=>j.state==='CANCELLED')).toBe(true);expect(q.snapshot().active).toBeNull();
 const b=new BatchQueue(recipe(),async()=>result('FAILED'),()=>{},()=>{});
 const file={size:40*1024*1024} as File;b.enqueue({id:'a',files:[file],binding:null});b.enqueue({id:'b',files:[file],binding:null});
 expect(()=>b.enqueue({id:'c',files:[{size:21*1024*1024} as File],binding:null})).toThrow('60 MiB');
});
