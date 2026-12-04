import {clamp} from './geometry';

const COUNT=40, TAU=Math.PI*2;
type Spring={value:number;velocity:number};
const spring=(value:number):Spring=>({value,velocity:0});
function advance(s:Spring,target:number,k:number,damping:number,dt:number){
 s.velocity+=(k*(target-s.value)-damping*s.velocity)*dt;
 s.value+=s.velocity*dt;
}
export type LiquidState={x:Spring;y:Spring;radius:Spring;vx:number;vy:number;energy:number;phase:number;nodes:Spring[]};
export function createLiquid(x=0,y=0):LiquidState{return {x:spring(x),y:spring(y),radius:spring(0),vx:0,vy:0,energy:0,phase:0,nodes:Array.from({length:COUNT},()=>spring(1))}}
export function stepLiquid(s:LiquidState,x:number,y:number,radius:number,dt:number){
 const elapsed=clamp(dt,0,.05),steps=Math.max(1,Math.ceil(elapsed*120)),h=elapsed/steps;
 for(let i=0;i<steps;i++){
  advance(s.x,x,132,23,h);advance(s.y,y,132,23,h);advance(s.radius,radius,radius>0?105:125,20,h);
  s.radius.value=Math.max(0,s.radius.value);
  const magnitude=Math.hypot(s.x.velocity,s.y.velocity),speed=clamp(magnitude/1700);
  s.vx+=(s.x.velocity/1700-s.vx)*Math.min(1,h*8);s.vy+=(s.y.velocity/1700-s.vy)*Math.min(1,h*8);
  s.energy+=(speed-s.energy)*Math.min(1,h*7);s.phase+=h*(2+speed*5);
  const heading=Math.atan2(s.vy,s.vx),stretch=clamp(Math.hypot(s.vx,s.vy),0,.68);
  for(let j=0;j<COUNT;j++){
   const a=j/COUNT*TAU;
   // Elastic neighboring nodes, damped surface tension and a velocity-driven wake.
   const adjacent=(s.nodes[(j+COUNT-1)%COUNT].value+s.nodes[(j+1)%COUNT].value)/2;
   const directional=stretch*(.48*Math.cos(2*(a-heading))-.14*Math.cos(a-heading));
   const wave=.12*Math.sin(3*a+.9)+.078*Math.cos(5*a-1.2)+s.energy*.085*Math.sin(7*a-s.phase*2);
   advance(s.nodes[j],1+directional+wave,105,14,h);
   s.nodes[j].velocity+=(adjacent-s.nodes[j].value)*35*h;
   s.nodes[j].value=clamp(s.nodes[j].value,.65,1.55);
  }
 }
}
export function liquidPath(s:LiquidState){
 const r=s.radius.value;
 if(r<.65)return 'M0 0Z';
 const points=s.nodes.map((node,i)=>{const a=i/COUNT*TAU;return {x:s.x.value+Math.cos(a)*r*node.value*1.14,y:s.y.value+Math.sin(a)*r*node.value*.92}});
 // Closed Catmull–Rom spline converted to cubic Béziers, continuous tangent at the seam.
 const f=(n:number)=>n.toFixed(2);
 let path='M'+f(points[0].x)+' '+f(points[0].y);
 for(let i=0;i<COUNT;i++){
  const p=points[(i+COUNT-1)%COUNT],a=points[i],b=points[(i+1)%COUNT],q=points[(i+2)%COUNT];
  path+='C'+[a.x+(b.x-p.x)/6,a.y+(b.y-p.y)/6,b.x-(q.x-a.x)/6,b.y-(q.y-a.y)/6,b.x,b.y].map(f).join(' ');
 }
 return path+'Z';
}
export function settledLiquid(x:number,y:number,radius:number){
 const s=createLiquid(x,y);s.radius.value=radius;
 s.nodes.forEach((n,i)=>{const a=i/COUNT*TAU;n.value=1+.12*Math.sin(3*a+.9)+.078*Math.cos(5*a-1.2)});
 return s;
}
