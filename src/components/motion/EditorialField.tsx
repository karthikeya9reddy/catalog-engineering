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
  <svg className="field-drift" viewBox="0 0 1600 1000" preserveAspectRatio="none" focusable="false">
   <g className="field-contour" fill="none" strokeWidth="1">
    {Array.from({length:6},(_,i)=><path key={i} d={`M-110 ${790+i*16} C ${5+i*12} ${750+i*16}, ${60+i*8} ${820+i*16}, 60 ${880+i*18} S -10 990,-85 1090`}/>)}
    {Array.from({length:6},(_,i)=><path key={'r'+i} d={`M1680 ${-65+i*12} C ${1570-i*10} ${-35+i*13}, ${1520-i*6} ${120+i*16}, 1570 ${205+i*19} S 1655 340,1700 355`}/>)}
   </g>
   <g className="field-tide" fill="none" strokeWidth=".9">
    {Array.from({length:4},(_,i)=><path key={i} d={`M-90 ${660+i*18} Q ${100+i*12} ${705+i*12}, 53 ${870+i*20} T -90 1090`}/>)}
    {Array.from({length:4},(_,i)=><path key={'r'+i} d={`M1680 ${-10+i*14} Q ${1505-i*9} ${50+i*12}, 1545 ${205+i*18} T 1680 399`}/>)}
   </g>
   <g className="field-gold" fill="none" strokeWidth="1">
    <path d="M-90 735 Q 115 750,48 905 T -95 1090"/>
    <path d="M1700 -20 Q 1490 40,1539 210 T 1700 380"/>
   </g>
  </svg>
 </div>
}
