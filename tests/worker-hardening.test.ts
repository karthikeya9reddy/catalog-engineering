import {afterEach,describe,it,expect,vi} from 'vitest';
import {LocalWorker} from '../src/components/client';

class StubWorker{
 static instances:StubWorker[]=[];
 onmessage:((e:{data:unknown})=>void)|null=null;
 onerror:(()=>void)|null=null;
 onmessageerror:(()=>void)|null=null;
 request:Record<string,unknown>={};
 terminate=vi.fn();
 constructor(){StubWorker.instances.push(this)}
 postMessage(q:Record<string,unknown>){this.request=q}
 reply(value:unknown){this.onmessage?.({data:{...this.request,type:'result',value}})}
}
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();StubWorker.instances=[]});
describe('local worker lifetime and failure isolation',()=>{
 it('rejects canceled job and ignores late responses without affecting new job',async()=>{
  vi.stubGlobal('Worker',StubWorker);const worker=new LocalWorker();
  const first=worker.run('tool',{}),a=StubWorker.instances[0];const failed=expect(first).rejects.toThrow('Canceled');
  const late=a.onmessage;const second=worker.run('tool',{}),b=StubWorker.instances[1];await failed;
  late?.({data:{...a.request,type:'result',value:'stale'}});b.reply('fresh');await expect(second).resolves.toBe('fresh');
  expect(a.terminate).toHaveBeenCalledTimes(1);expect(b.terminate).toHaveBeenCalledTimes(1);
 });
 it('settles message decoding failure and allows retry',async()=>{
  vi.stubGlobal('Worker',StubWorker);const worker=new LocalWorker(),first=worker.run('tool',{}),a=StubWorker.instances[0];
  const rejected=expect(first).rejects.toThrow('decode');a.onmessageerror?.();await rejected;
  const second=worker.run('tool',{});StubWorker.instances[1].reply(42);await expect(second).resolves.toBe(42);expect(a.terminate).toHaveBeenCalledTimes(1);
 });
 it('cleans up synchronous postMessage failure',async()=>{
  class Broken extends StubWorker{postMessage(){throw Error('clone')}}
  vi.stubGlobal('Worker',Broken);const worker=new LocalWorker();
  await expect(worker.run('tool',{})).rejects.toThrow('send data');expect(StubWorker.instances[0].terminate).toHaveBeenCalledTimes(1);
 });
 it('bounds a hung job and releases the worker',async()=>{
  vi.useFakeTimers();vi.stubGlobal('Worker',StubWorker);
  const worker=new LocalWorker(),pending=worker.run('tool',{}),a=StubWorker.instances[0],rejected=expect(pending).rejects.toThrow('timed out');
  await vi.advanceTimersByTimeAsync(120001);await rejected;expect(a.terminate).toHaveBeenCalledTimes(1);expect(vi.getTimerCount()).toBe(0);
 });
});
