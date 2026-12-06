import {describe,expect,it} from 'vitest';
import {createFrameClock} from '../src/components/motion/frame-clock';
import {cardFlight,scrollProgress,settleProgress} from '../src/components/motion/scroll-progress';

function harness(){
 let sequence=0,requests=0;
 const callbacks=new Map<number,FrameRequestCallback>(),errors:unknown[]=[];
 const clock=createFrameClock(cb=>{requests++;callbacks.set(++sequence,cb);return sequence},id=>{callbacks.delete(id)},error=>errors.push(error));
 const tick=(time:number)=>{const batch=[...callbacks.values()];callbacks.clear();for(const callback of batch)callback(time)};
 return {clock,tick,callbacks,errors,requests:()=>requests};
}
describe('shared native motion clock',()=>{
 it('coalesces tasks, does not keep an idle frame alive and isolates failures',()=>{
  const h=harness(),seen:number[]=[];
  h.clock.request(t=>seen.push(t));
  h.clock.request(()=>{throw new Error('controller failure')});
  h.clock.request(t=>seen.push(t+1));
  expect(h.requests()).toBe(1);
  h.tick(100);
  expect(seen).toEqual([100,101]);expect(h.errors).toHaveLength(1);expect(h.callbacks.size).toBe(0);
 });
 it('does not request an empty host frame for cancelled nested work',()=>{
  const h=harness(),seen:number[]=[];
  h.clock.request(()=>{const id=h.clock.request(()=>seen.push(99));h.clock.cancel(id)});
  h.clock.request(t=>seen.push(t));
  h.tick(100);expect(seen).toEqual([100]);expect(h.requests()).toBe(1);expect(h.callbacks.size).toBe(0);
 });
 it('cancels individual tasks and defers nested requests to the next frame',()=>{
  const h=harness(),seen:string[]=[];let later=0;
  h.clock.request(()=>{seen.push('first');h.clock.cancel(later);h.clock.request(()=>seen.push('next'))});
  later=h.clock.request(()=>seen.push('cancelled'));
  h.tick(100);expect(seen).toEqual(['first']);expect(h.callbacks.size).toBe(1);
  h.tick(116);expect(seen).toEqual(['first','next']);expect(h.callbacks.size).toBe(0);
  const id=h.clock.request(()=>seen.push('never'));h.clock.cancel(id);expect(h.callbacks.size).toBe(0);
 });
});
describe('reversible decorative scroll geometry',()=>{
 it('clamps start, midpoint and end and works on short/mobile viewports',()=>{
  for(const viewport of [480,844,900,1080]){
   const top=1800,start=top-viewport*.98,end=top-viewport*.42;
   expect(scrollProgress(start-1,top,viewport,.98,.42)).toBe(0);
   expect(scrollProgress((start+end)/2,top,viewport,.98,.42)).toBeCloseTo(.5);
   expect(scrollProgress(end+1,top,viewport,.98,.42)).toBe(1);
   expect(scrollProgress(start-1,top,viewport,.98,.42)).toBe(0);
  }
 });
 it('settles identically at 60 and 120 Hz, reverses, and terminates',()=>{
  const advance=(dt:number)=>{let value=0;for(let t=0;t<300-.1;t+=dt)value=settleProgress(value,1,dt,70);return value};
  expect(advance(1000/60)).toBeCloseTo(advance(1000/120),5);
  let current=1;for(let i=0;i<60;i++)current=settleProgress(current,0,1000/60,70);
  expect(current).toBe(0);expect(settleProgress(current,0,16,70)).toBe(0);
 });
 it('preserves the mobile cubic entrance and final resting transforms',()=>{
  expect(cardFlight(0,0)['--flight-x']).toBe('-22.000px');
  expect(cardFlight(0,1)['--flight-y']).toBe('71.000px');
  expect(cardFlight(.5,0)['--flight']).toBe('0.1250');
  expect(Number.parseFloat(cardFlight(1,0)['--flight-x'])).toBe(0);
  expect(cardFlight(1,1)['--flight-angle']).toBe('0.000deg');
 });
});
