import {describe,it,expect} from 'vitest';
import {glidePosition,boundedTarget,wheelPixels,nextWheelTarget,MOMENTUM_TIME_MS} from '../src/components/motion/momentum';
describe('founder-authorized presentation wheel momentum',()=>{
 it('uses refresh-rate-independent interpolation and monotonic settling',()=>{
  const sample=(hz:number)=>{let x=0;for(let n=0;n<hz/2;n++){const y=glidePosition(x,500,1000/hz);expect(y).toBeGreaterThanOrEqual(x);expect(y).toBeLessThanOrEqual(500);x=y}return x};
  for(const hz of [30,60,90,120,144])expect(sample(hz)).toBeCloseTo(500*(1-Math.exp(-500/MOMENTUM_TIME_MS)),7);
  expect(MOMENTUM_TIME_MS).toBe(175);
  let p=0;for(let i=0;i<120;i++)p=glidePosition(p,500,16.667);expect(p).toBe(500);
 });
 it('bounds target and wheel units, handles reversing direction',()=>{
  expect(wheelPixels(3,1,800)).toBe(48);expect(wheelPixels(1,2,800)).toBe(800);
  expect(boundedTarget(100,5000,5000,800)).toBe(900);
  expect(boundedTarget(100,-800,5000,800)).toBe(0);
  expect(boundedTarget(950,800,1000,800)).toBe(1000);
  expect(glidePosition(100,0,16)).toBeLessThan(100);
  expect(nextWheelTarget(200,700,-120,2000,800)).toBe(80);
  expect(nextWheelTarget(200,700,120,2000,800)).toBe(820);
  expect(nextWheelTarget(700,200,120,2000,800)).toBe(820);
  expect(nextWheelTarget(50,700,-500,2000,800)).toBe(0);
  expect(glidePosition(100,500,0)).toBe(100);
  expect(glidePosition(100,500,1000)).toBe(glidePosition(100,500,50));
 });
});
