'use client';
import {useEffect,useRef} from 'react';
import {clamp} from './geometry';
import {fieldPose,fieldFrames} from './field-motion';

/** Both original translucent images are painted into one shared surface.
 * A native scroll timeline drives its compositor transform; older engines
 * get finite, refresh-rate-independent motion without intercepting the wheel. */
export default function EditorialField(){
 const field=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=field.current;if(!el)return;
  const motion=el.querySelector<HTMLElement>('.field-motion')!;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const enabled=()=>!reduced.matches&&!document.hidden;
  let frame=0,x=0,y=0,paintedX=NaN,paintedY=NaN,phase=0,target=0,last=0,extent=1,paintedProgress=NaN;
  let width=0,height=0,native:Animation|undefined;
  function startTimeline(){
   native?.cancel();native=undefined;
   if(typeof ScrollTimeline==='function'&&enabled()){
    try{native=motion.animate(fieldFrames(width,height),{timeline:new ScrollTimeline({source:document.scrollingElement??document.documentElement,axis:'block'}),duration:'auto',easing:'linear',fill:'both'})}
    catch{native=undefined}
   }
   el!.dataset.fieldDriver=native?'native':'fallback';
   if(native)motion.style.removeProperty('transform');
  }
  function draw(now:number){
   frame=0;if(!enabled())return;
   if(x!==paintedX){el!.style.setProperty('--field-x',x.toFixed(1)+'px');paintedX=x}
   if(y!==paintedY){el!.style.setProperty('--field-y',y.toFixed(1)+'px');paintedY=y}
   if(target!==paintedProgress){el!.style.setProperty('--field-progress',target.toFixed(4));paintedProgress=target}
   if(native)return;
   const dt=last?Math.min(50,now-last):16.67;last=now;
   phase+=(target-phase)*(1-Math.exp(-dt/75));
   if(Math.abs(target-phase)<.0002)phase=target;
   motion.style.transform=fieldPose(phase,width,height);
   if(phase!==target)queue();else last=0;
  }
  function queue(){if(enabled()&&!frame)frame=requestAnimationFrame(draw)}
  function scroll(){target=clamp(window.scrollY/extent);queue()}
  function measure(){
   if(!enabled())return;
   extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
   const w=innerWidth,h=innerHeight;
   if(w!==width||h!==height){width=w;height=h;startTimeline()}
   scroll();
  }
  function pointer(e:PointerEvent){
   if(!enabled()||!fine.matches||e.pointerType!=='mouse')return;
   x=clamp(e.clientX/Math.max(1,innerWidth)*2-1,-1,1)*22;
   y=clamp(e.clientY/Math.max(1,innerHeight)*2-1,-1,1)*16;queue();
  }
  function leave(){x=0;y=0;queue()}
  function reset(){
   cancelAnimationFrame(frame);frame=0;last=0;x=0;y=0;phase=0;paintedX=paintedY=paintedProgress=NaN;
   native?.cancel();native=undefined;delete el!.dataset.fieldDriver;width=height=0;
   for(const name of ['--field-x','--field-y','--field-progress'])el!.style.removeProperty(name);
   motion.style.removeProperty('transform');
   if(enabled())measure();
  }
  const resize=new ResizeObserver(measure);resize.observe(document.body);
  window.addEventListener('pointermove',pointer,{passive:true});document.documentElement.addEventListener('pointerleave',leave,{passive:true});
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',reset);reduced.addEventListener('change',reset);fine.addEventListener('change',reset);
  reset();
  return()=>{cancelAnimationFrame(frame);native?.cancel();resize.disconnect();window.removeEventListener('pointermove',pointer);document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',measure);document.removeEventListener('visibilitychange',reset);reduced.removeEventListener('change',reset);fine.removeEventListener('change',reset)};
 },[]);
 return <div className="editorial-field" ref={field} aria-hidden="true">
  <div className="field-motion">
   <div className="field-glow"/>
   <div className="field-drift tidal-surface">
    <div className="field-fold" data-fold="tide" style={{backgroundImage:"url('/editorial/chromatic-veil.webp')"}}/>
   </div>
  </div>
 </div>
}
