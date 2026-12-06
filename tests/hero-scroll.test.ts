import {describe,expect,it} from 'vitest';
import {heroTravelFrames,wordTravelFrames,echoTravelFrames} from '../src/components/motion/hero-scroll';
import {ease} from '../src/components/motion/geometry';
describe('native hero geometry',()=>{
 it('preserves both material and typography curves within a subpixel error budget',()=>{
  for(const kind of ['material','type'] as const){
   const frames=heroTravelFrames(kind);
   expect(frames).toHaveLength(65);
   const q=(i:number)=>{const s=String(frames[i].transform);return Number(s.match(/scale\(([^)]+)\)/)![1]);};
   expect(q(0)).toBe(1);expect(q(64)).toBeCloseTo(kind==='material'?1.035:.91,10);
   for(let i=0;i<64;i++){
    const mid=(i+.5)/64;
    const value=(q(i)+q(i+1))/2;
    const expected=1+ease(mid)*(kind==='material'?.035:-.09);
    expect(Math.abs(value-expected)).toBeLessThan(.00002);
   }
  }
 });
 it('preserves exact word motion and echo opacity at either endpoint',()=>{
  expect(wordTravelFrames(false)).toEqual([{transform:'translateY(0vh) scaleY(1)'},{transform:'translateY(-8vh) scaleY(1.075)'}]);
  expect(wordTravelFrames(true)[1].transform).toBe('translateY(-5vh) scaleY(1.055)');
  expect(echoTravelFrames(false)[1]).toEqual({transform:'translateY(1.1em)',opacity:.75});
  expect(echoTravelFrames(true)[1]).toEqual({transform:'translateY(1.9em)',opacity:.4});
 });
});
