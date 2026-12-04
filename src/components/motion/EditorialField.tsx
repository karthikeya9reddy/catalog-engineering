'use client';
import {useEffect,useRef} from 'react';
import {clamp} from './geometry';

/** Decorative drafting field. Only viewport coordinates and scroll position enter
 * its finite, frame-coalesced presentation state. Never reads or stores user data. */
export default function EditorialField(){
 const field=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=field.current;if(!el)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const enabled=()=>!reduced.matches&&!document.hidden;
  let frame=0,x=0,y=0;
  function draw(){
   frame=0;if(!enabled())return;
   const progress=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight));
   el!.style.setProperty('--field-x',x.toFixed(1)+'px');
   el!.style.setProperty('--field-y',y.toFixed(1)+'px');
   el!.style.setProperty('--field-progress',progress.toFixed(4));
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
   cancelAnimationFrame(frame);frame=0;x=0;y=0;
   for(const name of ['--field-x','--field-y','--field-progress'])el!.style.removeProperty(name);
   if(enabled())queue();
  }
  window.addEventListener('pointermove',pointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',leave,{passive:true});
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  document.addEventListener('visibilitychange',reset);reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  queue();
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);document.removeEventListener('visibilitychange',reset);reduced.removeEventListener('change',reset);fine.removeEventListener('change',reset)};
 },[]);
 return <div className="editorial-field" ref={field} aria-hidden="true">
  <span className="field-wash"/><span className="field-ribbon"/><span className="field-grain"/>
  <svg className="field-drift" viewBox="0 0 1600 1000" preserveAspectRatio="none" focusable="false">
   <g className="field-contour" fill="none" strokeWidth="1">
    {Array.from({length:8},(_,i)=><path key={'left'+i} d={`M-120 ${160+i*36} C ${135+i*25} ${115+i*25}, ${245+i*18} ${440+i*26}, ${40+i*14} 1080`}/>)}
    {Array.from({length:8},(_,i)=><path key={'right'+i} d={`M1720 ${-60+i*38} C ${1420-i*23} ${15+i*25}, ${1275-i*15} ${460+i*23}, ${1550-i*12} 1080`}/>)}
   </g>
   <g className="field-brass" fill="none" strokeWidth="1">
    <ellipse cx="56" cy="590" rx="166" ry="280" transform="rotate(-23 56 590)"/>
    <ellipse cx="1544" cy="272" rx="174" ry="286" transform="rotate(-23 1544 272)"/>
    <path d="M0 590H235 M56 315V865 M1365 272H1600 M1544 -14V558" strokeDasharray="3 9"/>
    <path d="M74 88v16m-8-8h16 M1510 842v16m-8-8h16 M212 740v12m-6-6h12 M1390 165v12m-6-6h12"/>
   </g>
   <g className="field-node">
    <circle cx="56" cy="590" r="3"/><circle cx="1544" cy="272" r="3"/><circle cx="212" cy="746" r="2"/><circle cx="1390" cy="171" r="2"/>
   </g>
  </svg>
 </div>
}
