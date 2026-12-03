/** Pure, bounded animation math. No commercial data enters the rendering layer. */
export const clamp=(n:number,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const ease=(t:number)=>{const x=clamp(t);return x*x*(3-2*x)};
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export function sceneProgress(top:number,height:number,viewport:number){
 return clamp((viewport-top)/(Math.max(1,height)+viewport));
}
export function wrapIndex(n:number,length:number){return ((n%length)+length)%length}
export function cylinderOffset(index:number,active:number,total:number){
 return wrapIndex(index-active+Math.floor(total/2),total)-Math.floor(total/2);
}
export function seeded(seed:number){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
/** Points on six faces of a rectangular data prism, not externally sourced art. */
export function prismPoints(count:number){
 const rand=seeded(365),a=new Float32Array(count*3);
 for(let i=0;i<count;i++){let x=(rand()-.5)*1.7,y=(rand()-.5)*1.05,z=(rand()-.5)*.75;const side=i%6;
 if(side<2)x=side===0?-.85:.85;else if(side<4)y=side===2?-.525:.525;else z=side===4?-.375:.375;
 a.set([x,y,z],i*3)}
 return a;
}
