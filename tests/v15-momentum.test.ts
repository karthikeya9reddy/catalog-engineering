import {describe,it,expect} from 'vitest';
import {glidePosition,boundedTarget,wheelPixels} from '../src/components/motion/momentum';
describe('founder-authorized presentation wheel momentum',()=>{
 it('uses refresh-rate-independent interpolation and monotonic settling',()=>{
  const sample=(hz:number)=>{let x=0;for(let n=0;n<hz/2;n++){const y=glidePosition(x,500,1000/hz);expect(y).toBeGreaterThanOrEqual(x);expect(y).toBeLessThanOrEqual(500);x=y}return x};
  expect(Math.abs(sample(60)-sample(120))).toBeLessThan(.001);
  let p=0;for(let i=0;i<120;i++)p=glidePosition(p,500,16.667);expect(p).toBe(500);
 });
 it('bounds target and wheel units, handles reversing direction',()=>{
  expect(wheelPixels(3,1,800)).toBe(48);expect(wheelPixels(1,2,800)).toBe(800);
  expect(boundedTarget(100,5000,5000,800)).toBe(900);
  expect(boundedTarget(100,-800,5000,800)).toBe(0);
  expect(boundedTarget(950,800,1000,800)).toBe(1000);
  expect(glidePosition(100,0,16)).toBeLessThan(100);
 });
});
