'use client';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {createPriceTheme} from './price-theme';
import {useCallback,useEffect,useRef,useState} from 'react';

type Mode='static'|'scroll'|'manual';
const clamp=(value:number)=>Math.max(0,Math.min(100,value));

/** Short, reversible native-scroll scene. Manual input wins until the scene is left.
 * No wheel interception or perpetual animation; short screens remain in document flow. */
export function useScrollScene<T extends HTMLElement>(initial:number,distance:number,theme=false){
 const track=useRef<HTMLDivElement>(null),panel=useRef<T>(null),visual=useRef<HTMLDivElement>(null);
 const priceTheme=useRef<ReturnType<typeof createPriceTheme>|null>(null);
 const manual=useRef(false),encountered=useRef(false),value=useRef(initial);
 const [progress,setProgress]=useState(initial),[mode,setMode]=useState<Mode>('static');
 // Only semantic state enters React during scrub. Continuous decorative geometry
 // is written to the local scene; keyboard and pointer controls read the same value.
 const publish=useCallback((next:number,precise=next)=>{
  value.current=next;
  const el=panel.current,art=visual.current;if(!el||!art)return;
  if(el.dataset.sceneProgress!==String(next))el.dataset.sceneProgress=String(next);
  const geometry=(precise/100).toFixed(4);
  if(el.style.getPropertyValue('--scene-progress')!==geometry)el.style.setProperty('--scene-progress',geometry);
  priceTheme.current?.update(geometry,manual.current?'manual':'scroll')
  if(art.getAttribute('role')==='slider'){
   const split=precise.toFixed(2)+'%';
   if(art.style.getPropertyValue('--split')!==split)art.style.setProperty('--split',split);
   if(art.getAttribute('aria-valuenow')!==String(next)){art.setAttribute('aria-valuenow',String(next));art.setAttribute('aria-valuetext',next+' percent incoming schema visible')}
  }
 },[]);
 const change=(next:number)=>{manual.current=true;const normalized=clamp(next);publish(normalized);setProgress(normalized);setMode('manual')};
 useEffect(()=>{
  const outer=track.current,inner=panel.current,art=visual.current;if(!outer||!inner||!art)return;
  if(theme)priceTheme.current=createPriceTheme(document.body);
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,start=0,height=0,center=0;
  let last=0,smoothed=value.current,goal=value.current,scrollMode=false;
  const draw=(time:number)=>{
   frame=0;
   if(mq.matches||manual.current||document.hidden){last=0;return}
   const dt=last?Math.min(50,time-last):16.667;last=time;
   smoothed+=(goal-smoothed)*(1-Math.exp(-dt/42));
   if(Math.abs(smoothed-goal)<.5)smoothed=goal;
   const next=Math.round(smoothed);
   const flipped=(value.current>=50)!==(next>=50);publish(next,smoothed);
   if(flipped||smoothed===goal)setProgress(next)
   if(smoothed!==goal)frame=requestMotionFrame(draw);else last=0;
  };
  const queue=()=>{
   if(mq.matches){cancelMotionFrame(frame);frame=0;last=0;scrollMode=false;priceTheme.current?.clear();setMode(manual.current?'manual':'static');return}
   const y=window.scrollY,visible=start+height>y&&start<y+innerHeight;
   if(!visible&&encountered.current){manual.current=false;encountered.current=false;scrollMode=false}
   if(visible)encountered.current=true;
   if(manual.current){cancelMotionFrame(frame);frame=0;last=0;smoothed=value.current;return}
   const span=Math.min(distance,innerHeight*.55);const raw=(y+innerHeight*.68-center+span/2)/span;
   // Browser scroll offsets are quantized to device pixels. Snap within
   // one CSS pixel of either endpoint so the final face fully closes.
   goal=raw*span<=1?0:(1-raw)*span<=1?100:clamp(raw*100);
   if(!scrollMode){scrollMode=true;setMode('scroll')}
   if(!visible){cancelMotionFrame(frame);frame=0;last=0;smoothed=goal;const next=Math.round(goal);if(next!==value.current){publish(next);setProgress(next)};return}
   if(!frame&&Math.abs(goal-smoothed)>.01&&!document.hidden)frame=requestMotionFrame(draw);
  };
  const measure=()=>{
   const bounds=outer.getBoundingClientRect(),artBounds=art.getBoundingClientRect();start=bounds.top+window.scrollY;height=bounds.height;center=artBounds.top+window.scrollY+artBounds.height/2;
   if(mq.matches&&!manual.current){publish(initial);smoothed=initial;setProgress(initial)}
   queue();
  };
  const resize=new ResizeObserver(measure);resize.observe(inner);resize.observe(art);resize.observe(document.body);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
  const visibility=()=>{if(document.hidden){cancelMotionFrame(frame);frame=0;last=0}else queue()};
  document.addEventListener('visibilitychange',visibility);mq.addEventListener('change',measure);measure();
  return()=>{cancelMotionFrame(frame);resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);mq.removeEventListener('change',measure);document.removeEventListener('visibilitychange',visibility);priceTheme.current?.clear();priceTheme.current=null;};
 },[initial,distance,publish,theme]);
 return [track,panel,visual,progress,mode,change,()=>value.current] as const;
}
