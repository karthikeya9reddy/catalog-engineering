import {describe,it,expect} from 'vitest';
import {clamp,ease,sceneProgress,cylinderOffset,wrapIndex,prismPoints} from '../src/components/motion/geometry';
describe('bounded cinematic math',()=>{
 it('keeps scroll progress reversible and bounded',()=>{expect(sceneProgress(900,300,800)).toBe(0);expect(sceneProgress(-400,300,800)).toBe(1);expect(sceneProgress(250,300,800)).toBe(.5);expect(ease(.5)).toBe(.5);expect(clamp(-1)).toBe(0)});
 it('wraps tool selection in both directions',()=>{expect(wrapIndex(-1,10)).toBe(9);expect(wrapIndex(10,10)).toBe(0);expect(cylinderOffset(9,0,10)).toBe(-1);expect(cylinderOffset(0,9,10)).toBe(1)});
 it('generates exactly 150k bounded deterministic points on a closed prism',()=>{const a=prismPoints(150000),b=prismPoints(150000);expect(a.length).toBe(450000);expect(a.slice(0,300)).toEqual(b.slice(0,300));for(let i=0;i<a.length;i+=3){if(!(Math.abs(a[i])<=.851&&Math.abs(a[i+1])<=.526&&Math.abs(a[i+2])<=.376))throw Error('Unbounded coordinate')}})
});
