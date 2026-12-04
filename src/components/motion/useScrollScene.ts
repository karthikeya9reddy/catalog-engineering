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
  let frame=0,pinned=false,inset=12,top=0,travel=distance,start=0,height=0,center=0;
  let last=0,smoothed=value.current,goal=value.current,scrollMode=false;
  const draw=(time:number)=>{
   frame=0;
   if(mq.matches||manual.current||document.hidden){last=0;return}
   const dt=last?Math.min(50,time-last):16.667;last=time;
   smoothed+=(goal-smoothed)*(1-Math.exp(-dt/65));
   if(Math.abs(smoothed-goal)<.5)smoothed=goal;
   const next=Math.round(smoothed);
   if(value.current!==next){value.current=next;setProgress(next)}
   if(smoothed!==goal)frame=requestAnimationFrame(draw);else last=0;
  };
  const queue=()=>{
   if(mq.matches){scrollMode=false;setMode(manual.current?'manual':'static');return}
   const y=window.scrollY,visible=start+height>y+inset&&start<y+innerHeight;
   if(!visible&&encountered.current){manual.current=false;encountered.current=false;scrollMode=false}
   if(visible)encountered.current=true;
   if(manual.current){smoothed=value.current;return}
   const raw=pinned?(y+top-start)/travel:(y+innerHeight*.79-center)/(innerHeight*.55);
   goal=clamp(raw*100);
   if(!scrollMode){scrollMode=true;setMode('scroll')}
   if(!visible){cancelAnimationFrame(frame);frame=0;last=0;smoothed=goal;const next=Math.round(goal);if(next!==value.current){value.current=next;setProgress(next)};return}
   if(!frame&&Math.abs(goal-smoothed)>.01&&!document.hidden)frame=requestAnimationFrame(draw);
  };
  const measure=()=>{
   inset=12;
   for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav')){
    const css=getComputedStyle(nav);
    if(css.position==='sticky'||css.position==='fixed')inset=Math.max(inset,(parseFloat(css.top)||0)+nav.offsetHeight+12);
   }
   const panelHeight=inner.offsetHeight,available=innerHeight-inset-12;
   pinned=!mq.matches&&panelHeight<=available;
   if(pinned){
    top=Math.round(inset+Math.max(0,(available-panelHeight)/2));
    travel=Math.round(Math.min(distance,Math.max(220,innerHeight*.48)));
    outer.style.setProperty('--scene-top',top+'px');
    outer.style.setProperty('--scene-height',panelHeight+travel+'px');
    outer.style.setProperty('--scene-travel',travel+'px');
    outer.dataset.pinned='true';
   }else{
    delete outer.dataset.pinned;outer.style.removeProperty('--scene-top');outer.style.removeProperty('--scene-height');outer.style.removeProperty('--scene-travel');
   }
   const bounds=outer.getBoundingClientRect(),artBounds=art.getBoundingClientRect();start=bounds.top+window.scrollY;height=bounds.height;center=artBounds.top+window.scrollY+artBounds.height/2;
   if(mq.matches&&!manual.current){value.current=initial;smoothed=initial;setProgress(initial)}
   queue();
  };
  const resize=new ResizeObserver(measure);resize.observe(inner);resize.observe(art);resize.observe(document.body);
  for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav'))resize.observe(nav);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
  mq.addEventListener('change',measure);measure();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);mq.removeEventListener('change',measure);delete outer.dataset.pinned;outer.style.removeProperty('--scene-top');outer.style.removeProperty('--scene-height');outer.style.removeProperty('--scene-travel')};
 },[initial,distance]);
 return [track,panel,visual,progress,mode,change] as const;
}
