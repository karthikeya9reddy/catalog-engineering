'use client';
import {useEffect,useRef} from 'react';
import {clamp} from './geometry';

/** Three translucent tidal folds, driven only by scroll and local pointer coordinates.
 * Finite interpolation, no timer or repaint when settled. Fixed behind all pages. */
export default function EditorialField(){
 const field=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=field.current;if(!el)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const folds=[...el.querySelectorAll<SVGPathElement>('[data-fold]')];
  const enabled=()=>!reduced.matches&&!document.hidden;
  let frame=0,x=0,y=0,phase=0,target=0,last=0;
  function geometry(p:number){
   folds.forEach((fold,i)=>{
    const n=i%3,a=p*Math.PI*2.6+n*.82,base=240+n*255;
    const crest=base+Math.sin(a)*155, trough=base+Math.cos(a+.35)*215;
    const start=base+Math.cos(a)*130,end=base-140+Math.sin(a+.8)*145;
    const top=`M-100 ${start} C 260 ${crest-140}, 520 ${trough+90}, 830 ${crest} S 1330 ${end-160},1700 ${end}`;
    fold.setAttribute('d',i<3?top+` L1700 ${end+245} C1370 ${end+80},1150 ${crest+210},830 ${crest+175} S250 ${start+250},-100 ${start+175} Z`:top);
   });
  }
  function draw(now:number){
   frame=0;if(!enabled())return;
   const dt=last?Math.min(50,now-last):16.67;last=now;
   target=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight));
   phase+=(target-phase)*(1-Math.exp(-dt/115));
   if(Math.abs(target-phase)<.0002)phase=target;
   el!.style.setProperty('--field-x',x.toFixed(1)+'px');
   el!.style.setProperty('--field-y',y.toFixed(1)+'px');
   el!.style.setProperty('--field-progress',target.toFixed(4));
   geometry(phase);
   if(phase!==target)queue();else last=0;
  }
  function queue(){if(enabled()&&!frame)frame=requestAnimationFrame(draw)}
  function pointer(e:PointerEvent){
   if(!enabled()||!fine.matches||e.pointerType!=='mouse')return;
   x=clamp(e.clientX/Math.max(1,innerWidth)*2-1,-1,1)*22;
   y=clamp(e.clientY/Math.max(1,innerHeight)*2-1,-1,1)*16;
   queue();
  }
  function leave(){x=0;y=0;queue()}
  function reset(){
   cancelAnimationFrame(frame);frame=0;last=0;x=0;y=0;phase=0;
   for(const name of ['--field-x','--field-y','--field-progress'])el!.style.removeProperty(name);
   geometry(0);if(enabled())queue();
  }
  window.addEventListener('pointermove',pointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',leave,{passive:true});
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  document.addEventListener('visibilitychange',reset);reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  reset();
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);document.removeEventListener('visibilitychange',reset);reduced.removeEventListener('change',reset);fine.removeEventListener('change',reset)};
 },[]);
 return <div className="editorial-field" ref={field} aria-hidden="true">
  <svg className="field-drift tidal-surface" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" focusable="false">
   <defs>
    <filter id="tidal-soften" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>
    <linearGradient id="tidal-blue" x1="0" y1="0" x2=".4" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#7c9fc7" stopOpacity=".18"/><stop offset=".42" stopColor="#f9fcff" stopOpacity=".95"/><stop offset="1" stopColor="#a8c3df" stopOpacity=".04"/></linearGradient>
    <linearGradient id="tidal-pearl" x1="0" y1="0" x2=".5" y2="1"><stop stopColor="#ffffff" stopOpacity=".95"/><stop offset=".48" stopColor="#c9dcef" stopOpacity=".64"/><stop offset="1" stopColor="#fafcff" stopOpacity="0"/></linearGradient>
    <linearGradient id="tidal-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7a667" stopOpacity="0"/><stop offset=".46" stopColor="#d7a667" stopOpacity=".18"/><stop offset=".72" stopColor="#fffaf1" stopOpacity=".48"/><stop offset="1" stopColor="#d7a667" stopOpacity="0"/></linearGradient>
   </defs>
   <g filter="url(#tidal-soften)">
   <path data-fold="0" fill="url(#tidal-blue)" d="M-100 210 C400 50 500 390 830 210 S1330 0 1700 140 L1700 385 Q1000 450 -100 385Z"/>
   <path data-fold="1" fill="url(#tidal-pearl)" d="M-100 460 C400 300 500 640 830 460 S1330 250 1700 390 L1700 635 Q1000 700 -100 635Z"/>
   <path data-fold="2" fill="url(#tidal-gold)" d="M-100 720 C400 560 500 900 830 720 S1330 510 1700 650 L1700 895 Q1000 960 -100 895Z"/>
   </g>
   <g className="field-tide" fill="none" stroke="url(#tidal-gold)" strokeWidth="1.5">
    <path data-fold="3" d="M-100 210 C400 50 500 390 830 210 S1330 0 1700 140"/>
    <path data-fold="4" d="M-100 460 C400 300 500 640 830 460 S1330 250 1700 390"/>
    <path data-fold="5" d="M-100 720 C400 560 500 900 830 720 S1330 510 1700 650"/>
   </g>
  </svg>
 </div>
}
