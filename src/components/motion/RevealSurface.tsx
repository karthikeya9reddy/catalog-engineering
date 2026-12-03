'use client';
import {useEffect,useRef} from 'react';
import {clamp,seeded} from './geometry';

const records=[['A001','4006381333931','20.00','23.00'],['A002','5901234123457','15.00','15.00'],['A003','0001234567895','—','—'],['A004','1234567890128','18.00','19.00'],['A005','4006381333948','8.00','8.00']];
type Point={x:number;y:number;vx:number;vy:number;r:number;life:number};
function artwork(ctx:CanvasRenderingContext2D,w:number,h:number){
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#102737');g.addColorStop(.48,'#26619a');g.addColorStop(1,'#e5c280');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w*.55,h*.51);ctx.rotate(-.10);const size=Math.min(w*.82,h*1.5);
 ctx.strokeStyle='#f6f1df';ctx.lineWidth=1;ctx.globalAlpha=.7;
 for(let i=0;i<22;i++){const y=(i-11)*size/22;ctx.beginPath();for(let j=0;j<=90;j++){const x=(j/90-.5)*size;const z=Math.sin(j*.06+i*.27)*size*.08;ctx.lineTo(x,y+z)}ctx.stroke()}
 for(let i=0;i<18;i++){const x=(i-8.5)*size/18;ctx.beginPath();for(let j=0;j<=90;j++){const y=(j/90-.5)*size;ctx.lineTo(x+Math.cos(j*.06+i*.27)*size*.08,y)}ctx.stroke()}
 ctx.restore();ctx.globalAlpha=1;ctx.fillStyle='#f7f0df';ctx.font='600 12px monospace';ctx.fillText('EXACT IDENTITY  /  TRACEABLE FIELD MAPPING',20,28);
}
export default function RevealSurface(){
 const root=useRef<HTMLDivElement>(null),liquid=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
 const el=root.current,c=liquid.current;if(!el||!c)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),ctx=c.getContext('2d');if(!ctx)return;
 const off=document.createElement('canvas'),source=off.getContext('2d');if(!source)return;
 const points:Point[]=[];let w=0,h=0,scale=1,visible=false,raf=0,last=0,lastX=0,lastY=0;
 const rand=seeded(11);
 const active=()=>visible&&!document.hidden&&!mq.matches;
 function resize(){const rect=el!.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);scale=Math.min(devicePixelRatio,1.5,1600/w,1000/h);for(const cv of [c!,off]){cv.width=Math.max(1,Math.round(w*scale));cv.height=Math.max(1,Math.round(h*scale))}source!.setTransform(scale,0,0,scale,0,0);artwork(source!,w,h);points.length=0;request()}
 function request(){if(!raf&&active())raf=requestAnimationFrame(draw)}
 function draw(t:number){raf=0;if(!active())return;const dt=Math.min(2,(t-last)/16.667||1);last=t;
  ctx!.setTransform(scale,0,0,scale,0,0);ctx!.clearRect(0,0,w,h);
  if(points.length){ctx!.globalCompositeOperation='source-over';for(const a of points){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=.96;a.vy*=.96;a.life*=Math.pow(.975,dt);a.r+=.22*dt;const g=ctx!.createRadialGradient(a.x,a.y,0,a.x,a.y,a.r);g.addColorStop(0,'rgba(255,255,255,'+clamp(a.life)+')');g.addColorStop(.55,'rgba(255,255,255,'+clamp(a.life*.8)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx!.fillStyle=g;ctx!.fillRect(a.x-a.r,a.y-a.r,a.r*2,a.r*2)}
  ctx!.globalCompositeOperation='source-in';ctx!.drawImage(off,0,0,w,h);ctx!.globalCompositeOperation='source-over';for(let i=points.length-1;i>=0;i--)if(points[i].life<.035)points.splice(i,1);if(points.length)request();else ctx!.clearRect(0,0,w,h)}
 }
 function pointer(e:PointerEvent){if(!active())return;const r=el!.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const vx=clamp((x-lastX)*.09,-8,8),vy=clamp((y-lastY)*.09,-8,8);for(let j=0;j<3;j++)points.push({x,y,vx:vx+(rand()-.5)*3,vy:vy+(rand()-.5)*3,r:Math.min(w*.17,115)+rand()*20,life:1});if(points.length>70)points.splice(0,points.length-70);lastX=x;lastY=y;request()}
 function visibility(){if(!active()){cancelAnimationFrame(raf);raf=0;last=0;points.length=0;ctx!.clearRect(0,0,c!.width,c!.height)}else request()}
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()},{rootMargin:'40px'});
 const ro=new ResizeObserver(resize);io.observe(el);ro.observe(el);el.addEventListener('pointermove',pointer,{passive:true});el.addEventListener('pointerdown',pointer,{passive:true});document.addEventListener('visibilitychange',visibility);mq.addEventListener('change',visibility);
 resize();return()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(raf);el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerdown',pointer);document.removeEventListener('visibilitychange',visibility);mq.removeEventListener('change',visibility)}
 },[]);
 return <div ref={root} className="reveal-surface" aria-label="Illustrative catalog data visualization">
   <div className="surface-grid" aria-hidden="true"/><div className="instrument-orbit" aria-hidden="true"/>
   <div className="data-plane" aria-hidden="true"><div className="plane-index"><span>BASELINE / 01</span><span>FIELD MATRIX</span></div><div className="sample-data"><div className="sample-head"><span>SKU</span><span>GTIN</span><span>BASE</span><span>OFFER</span></div>{records.map((r,i)=><div key={r[0]} className={'sample-row sample-'+i}>{r.map((v,j)=><span key={j}>{v}</span>)}</div>)}</div><div className="plane-caption">SYNTHETIC DATA · NOT AN ACTUAL RUN</div></div>
   <canvas ref={liquid} aria-hidden="true" className="reveal-canvas"/>
   <div className="scene-coordinate" aria-hidden="true">CE / 00.01<br/>DATA TO DECISION</div>
   <span className="surface-hint" aria-hidden="true">Move over the matrix to reveal field connections</span>
 </div>
}
