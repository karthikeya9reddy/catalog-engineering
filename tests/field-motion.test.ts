import {describe,expect,it} from 'vitest';
import {fieldOffset,fieldFrames,fieldPose} from '../src/components/motion/field-motion';
describe('shared field compositor travel',()=>{
 it('is continuous, reversible, bounded by image bleed and refresh-rate-independent',()=>{
  for(const [w,h] of [[390,844],[1440,900],[1920,1080],[1024,480]]){
   expect(fieldPose(0,w,h)).toBe('translate3d(0.000px,0.000px,0)');
   const frames=fieldFrames(w,h);
   expect(frames).toHaveLength(49);
   expect(frames[0].offset).toBe(0);expect(frames.at(-1)!.offset).toBe(1);
   for(let n=0;n<=100;n++){
    const {x,y}=fieldOffset(n/100,w,h);
    expect(Math.abs(x)).toBeLessThanOrEqual(42+.045*(w+84)-16);
    expect(Math.abs(y)).toBeLessThanOrEqual(42+.045*(h+84)-16);
   }
   expect(fieldPose(.5,w,h)).not.toBe(fieldPose(0,w,h));
   expect(fieldPose(0,w,h)).toBe(fieldPose(-1,w,h));
  }
 });
});
