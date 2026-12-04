import {describe,expect,it} from 'vitest';
import {createLiquid,stepLiquid,liquidPath,settledLiquid} from '../src/components/motion/liquid-geometry';
describe('signature liquid physics',()=>{
 it('opens, follows with inertia, deforms and retracts without numerical instability',()=>{
  const s=createLiquid(100,100);expect(liquidPath(s)).toBe('M0 0Z');
  for(let i=0;i<120;i++)stepLiquid(s,100,100,300,1/60);
  expect(s.radius.value).toBeCloseTo(300,1);const stable=liquidPath(s);
  stepLiquid(s,800,240,300,1/60);expect(s.x.value).toBeGreaterThan(100);expect(s.x.value).toBeLessThan(800);
  for(let i=0;i<15;i++)stepLiquid(s,800,240,300,1/60);
  expect(s.energy).toBeGreaterThan(0.05);expect(liquidPath(s)).not.toBe(stable);
  expect(s.nodes.every(n=>Number.isFinite(n.value)&&n.value>=.65&&n.value<=1.55)).toBe(true);
  for(let i=0;i<180;i++)stepLiquid(s,800,240,0,1/60);
  expect(s.radius.value).toBeLessThan(.65);expect(liquidPath(s)).toBe('M0 0Z');
 });
 it('creates a closed noncircular spline with finite coordinates',()=>{
  const s=settledLiquid(500,300,200),path=liquidPath(s);
  expect(path.match(/C/g)).toHaveLength(40);expect(path.endsWith('Z')).toBe(true);
  expect(path).not.toMatch(/NaN|Infinity/);expect(new Set(s.nodes.map(n=>n.value.toFixed(3))).size).toBeGreaterThan(20);
 });
});
