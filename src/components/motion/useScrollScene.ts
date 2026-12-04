'use client';
import {useEffect,useRef,useState} from 'react';

type Mode='static'|'scroll'|'manual';
const clamp=(value:number)=>Math.max(0,Math.min(100,value));

/** Short, reversible native-scroll scene. Manual input wins until the scene is left.
 * No wheel interception or perpetual animation; short screens remain in document flow. */
export function useScrollScene<T extends HTMLElement>(initial:number,distance:number){
 const track=useRef<HTMLDivElement>(null),panel=useRef<T>(null),visual=useRef<HTMLDivElement>(null);
 const manual=useRef(false),encountered=useRef(false),value=useRef(initial);
 const [progress,setProgress]=useState(initial),[mode,setMode]=useState<Mode>('static');
 const change=(next:number)=>{manual.current=true;const normalized=clamp(next);value.current=normalized;setProgress(normalized);setMode('manual')};
 useEffect(()=>{
  const outer=track.current,inner=panel.current,art=visual.current;if(!outer||!inner||!art)return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,pinned=false,inset=12,top=0,travel=distance;
  const draw=()=>{
   frame=0;
   if(mq.matches){setMode(manual.current?'manual':'static');return;}
   const r=outer.getBoundingClientRect(),visible=r.bottom>inset&&r.top<innerHeight;
   if(!visible&&encountered.current){manual.current=false;encountered.current=false;}
   if(visible)encountered.current=true;
   if(manual.current)return;
   const rect=art.getBoundingClientRect();
   const raw=pinned?(top-r.top)/travel:(innerHeight*.79-(rect.top+rect.height/2))/(innerHeight*.55);
   const next=Math.round(clamp(raw*100));
   if(value.current!==next){value.current=next;setProgress(next);}
   setMode('scroll');
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const measure=()=>{
   inset=12;
   for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav')){
    const css=getComputedStyle(nav);
    if(css.position==='sticky'||css.position==='fixed')inset=Math.max(inset,(parseFloat(css.top)||0)+nav.offsetHeight+12);
   }
   const height=inner.offsetHeight,available=innerHeight-inset-12;
   pinned=!mq.matches&&height<=available;
   if(pinned){
    top=Math.round(inset+Math.max(0,(available-height)/2));
    travel=Math.round(Math.min(distance,Math.max(220,innerHeight*.48)));
    outer.style.setProperty('--scene-top',top+'px');
    outer.style.setProperty('--scene-height',height+travel+'px');
    outer.style.setProperty('--scene-travel',travel+'px');
    outer.dataset.pinned='true';
   }else{
    delete outer.dataset.pinned;outer.style.removeProperty('--scene-top');outer.style.removeProperty('--scene-height');outer.style.removeProperty('--scene-travel');
   }
   if(mq.matches&&!manual.current){value.current=initial;setProgress(initial)}
   queue();
  };
  const resize=new ResizeObserver(measure);resize.observe(inner);resize.observe(art);
  for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav'))resize.observe(nav);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
  mq.addEventListener('change',measure);measure();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);mq.removeEventListener('change',measure);delete outer.dataset.pinned;outer.style.removeProperty('--scene-top');outer.style.removeProperty('--scene-height');outer.style.removeProperty('--scene-travel')};
 },[initial,distance]);
 return [track,panel,visual,progress,mode,change] as const;
}
