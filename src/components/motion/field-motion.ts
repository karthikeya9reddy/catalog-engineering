import {clamp,ease,lerp} from './geometry';

// Ordered chromatic stops: pearl opening, cool blue, sea glass, lavender,
// warm champagne and a balanced finale. Scroll moves one cached surface.
const course=[
 [0,0,0],
 [.18,-.83,.72],
 [.38,.88,-.75],
 [.60,-.90,-.87],
 [.82,.75,.86],
 [1,-.34,-.55],
] as const;

/** Keep the complete viewport inside both images, even at mobile widths. */
export function fieldBleed(size:number){return Math.max(0,((1+2*.28)*1.09-1)*Math.max(0,size)/2-16)}
export function fieldOffset(progress:number,width:number,height:number){
 const p=clamp(progress);
 const i=Math.max(0,course.findIndex((step,index)=>index>0&&p<=step[0])-1);
 const [start,x0,y0]=course[i], [end,x1,y1]=course[i+1];
 const t=ease((p-start)/(end-start));
 const ax=Math.min(Math.max(0,width)*.28,fieldBleed(width)),ay=Math.min(Math.max(0,height)*.27,fieldBleed(height));
 return {x:lerp(x0,x1,t)*ax,y:lerp(y0,y1,t)*ay};
}
export function fieldPose(progress:number,width:number,height:number){
 const {x,y}=fieldOffset(progress,width,height);
 return `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0)`;
}
export function fieldFrames(width:number,height:number):Keyframe[]{
 return Array.from({length:49},(_,i)=>({offset:i/48,transform:fieldPose(i/48,width,height)}));
}
