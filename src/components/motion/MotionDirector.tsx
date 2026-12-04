'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

/** Presentation only: finite, viewport-gated and reduced-motion aware. */
export default function MotionDirector(){
 const path=usePathname();
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Map<Element,Animation>();
  const allowed=()=>!mq.matches&&!document.hidden;
  const run=(el:Element,keyframes:Keyframe[],duration:number,delay=0)=>{
   if(!allowed()||!el.animate)return;
   active.get(el)?.cancel();
   const a=el.animate(keyframes,{duration,delay,easing:'cubic-bezier(.2,.75,.2,1)',fill:'none'});
   active.set(el,a);a.onfinish=a.oncancel=()=>{if(active.get(el)===a)active.delete(el)};
  };
  const stop=()=>{active.forEach(a=>a.cancel());active.clear()};
  const observer=new IntersectionObserver(entries=>{
   let i=0;
   for(const entry of entries)if(entry.isIntersecting){
    observer.unobserve(entry.target);
    run(entry.target,[{opacity:.86,translate:'0 7px'},{opacity:1,translate:'0 0'}],360,Math.min(90,i++*25));
   }
  },{threshold:.08});
  document.querySelectorAll('.home-intro,.home-tasks,.workflow-tile,.home-section-heading,.info-section').forEach(el=>observer.observe(el));
  const click=(e:MouseEvent)=>{
   const el=e.target instanceof Element?e.target.closest('button:not(:disabled),.hero-action'):null;
   if(el)run(el,[{scale:'1'},{scale:'.98',offset:.3},{scale:'1'}],180);
  };
  const main=document.querySelector('main');
  const mutations=new MutationObserver(records=>{
   const found=new Set<Element>();
   for(const r of records)for(const node of r.addedNodes)if(node instanceof HTMLElement){
    if(node.matches('.preview-body,.table-wrap,.metric'))found.add(node);
    node.querySelectorAll('.preview-body,.table-wrap,.metric').forEach(el=>found.add(el));
   }
   [...found].slice(0,10).forEach((el,i)=>run(el,[{opacity:.8},{opacity:1}],220,Math.min(i*15,60)));
  });
  if(main)mutations.observe(main,{childList:true,subtree:true});
  const links=[...document.querySelectorAll<HTMLAnchorElement>('.top nav a')];
  const clean=(s:string)=>s.replace(/\/$/,'');
  for(const link of links){const target=clean(new URL(link.href).pathname),current=clean(path);if(current===target||(target==='/tools'&&current.startsWith('/tools/')))link.setAttribute('aria-current','page')}
  document.addEventListener('click',click);document.addEventListener('visibilitychange',stop);mq.addEventListener('change',stop);
  return()=>{stop();observer.disconnect();mutations.disconnect();document.removeEventListener('click',click);document.removeEventListener('visibilitychange',stop);mq.removeEventListener('change',stop);links.forEach(link=>link.removeAttribute('aria-current'))};
 },[path]);
 return null;
}
