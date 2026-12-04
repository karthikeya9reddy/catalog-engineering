'use client';
import {useEffect,useRef} from 'react';
import {clamp} from './geometry';

// The original SVG source artwork is retained in docs/design/tides. The
// transparent WebP versions are rasterized once at build/design time.

/** The three original folds are combined as one cached compositor texture. Never mutate
 * filtered SVG geometry during scroll; stop scheduling when settled. */
export default function EditorialField(){
 const field=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=field.current;if(!el)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const surface=el.querySelector<HTMLElement>('.field-fold')!;
  const glow=el.querySelector<HTMLElement>('.field-glow')!;
  const enabled=()=>!reduced.matches&&!document.hidden;
  let frame=0,x=0,y=0,paintedX=NaN,paintedY=NaN,phase=0,target=0,paintedPhase=NaN,last=0,extent=1,paintedProgress=NaN;
  const readTarget=()=>{target=clamp(window.scrollY/extent)};
  function draw(now:number){
   frame=0;if(!enabled())return;
   const dt=last?Math.min(50,now-last):16.67;last=now;
   phase+=(target-phase)*(1-Math.exp(-dt/75));
   if(Math.abs(target-phase)<.0002)phase=target;
   if(x!==paintedX){el!.style.setProperty('--field-x',x.toFixed(1)+'px');paintedX=x}
   if(y!==paintedY){el!.style.setProperty('--field-y',y.toFixed(1)+'px');paintedY=y}
   if(target!==paintedProgress){el!.style.setProperty('--field-progress',target.toFixed(4));paintedProgress=target}
   if(phase!==paintedPhase){
    const angle=phase*Math.PI*3.2;
    const dx=Math.sin(angle)*76,dy=(Math.cos(angle)-1)*55,tilt=Math.sin(angle)*2.1;
    glow.style.transform=`translate3d(${(-dx*.8).toFixed(1)}px,${(dy*.8).toFixed(1)}px,0) scale(1.12)`;
    surface.style.transform=`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) rotate(${tilt.toFixed(3)}deg) scale(1.09)`;
    paintedPhase=phase;
   }
   if(phase!==target)queue();else last=0;
  }
  function queue(){if(enabled()&&!frame)frame=requestAnimationFrame(draw)}
  function scroll(){readTarget();queue()}
  function measure(){extent=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);scroll()}
  function pointer(e:PointerEvent){
   if(!enabled()||!fine.matches||e.pointerType!=='mouse')return;
   x=clamp(e.clientX/Math.max(1,innerWidth)*2-1,-1,1)*22;
   y=clamp(e.clientY/Math.max(1,innerHeight)*2-1,-1,1)*16;queue();
  }
  function leave(){x=0;y=0;queue()}
  function reset(){
   cancelAnimationFrame(frame);frame=0;last=0;x=0;y=0;phase=0;paintedX=paintedY=paintedPhase=paintedProgress=NaN;
   for(const name of ['--field-x','--field-y','--field-progress'])el!.style.removeProperty(name);
   surface.style.removeProperty('transform');glow.style.removeProperty('transform');
   if(enabled())measure();
  }
  const resize=new ResizeObserver(measure);resize.observe(document.body);
  window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave,{passive:true});
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',reset);reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  reset();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure);document.removeEventListener('visibilitychange',reset);reduced.removeEventListener('change',reset);fine.removeEventListener('change',reset)};
 },[]);
 return <div className="editorial-field" ref={field} aria-hidden="true">
  <div className="field-glow"/>
  <div className="field-drift tidal-surface">
   <div className="field-fold" data-fold="tide" style={{backgroundImage:"url('/editorial/tide-field.webp')"}}/>
  </div>
 </div>
}
