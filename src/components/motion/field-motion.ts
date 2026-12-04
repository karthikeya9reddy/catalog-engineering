import {clamp} from './geometry';

/** Travel within the shared overscan. Preserve both textures' resting scale
 * and keep their edges outside the visible canvas on small/short viewports. */
export function fieldOffset(progress:number,width:number,height:number){
 const angle=clamp(progress)*Math.PI*3.2;
 // The fold has 42px overscan and a 1.09 resting scale. Reserve 13px
 // for the independent pointer offset and 3px of rendering tolerance.
 const bleed=(size:number)=>42+.045*(Math.max(0,size)+84)-16;
 const x=Math.min(76,bleed(width)),y=Math.min(55,bleed(height)/2);
 return {x:Math.sin(angle)*x,y:(Math.cos(angle)-1)*y};
}
export function fieldPose(progress:number,width:number,height:number){
 const {x,y}=fieldOffset(progress,width,height);
 return `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0)`;
}
export function fieldFrames(width:number,height:number):Keyframe[]{
 return Array.from({length:49},(_,i)=>({offset:i/48,transform:fieldPose(i/48,width,height)}));
}
