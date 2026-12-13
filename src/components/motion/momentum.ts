/** Time-based wheel interpolation. Independent of display refresh rate. */
export const MOMENTUM_TIME_MS=175;
export function glidePosition(current:number,target:number,elapsed:number){
 const next=current+(target-current)*(1-Math.exp(-Math.min(50,Math.max(0,elapsed))/MOMENTUM_TIME_MS));
 return Math.abs(target-next)<0.85?target:next;
}
export function wheelPixels(delta:number,mode:number,viewport:number){
 return delta*(mode===1?16:mode===2?viewport:1);
}
export function boundedTarget(current:number,delta:number,max:number,viewport:number){
 const step=Math.max(-viewport,Math.min(viewport,delta));
 return Math.min(Math.max(0,max),Math.max(0,current+step));
}

/** Reverse from the visible position, not from an unvisited queued destination. */
export function nextWheelTarget(position:number,target:number,delta:number,max:number,viewport:number){
 const pending=target-position;
 return boundedTarget(pending!==0&&Math.sign(delta)!==Math.sign(pending)?position:target,delta,max,viewport);
}
