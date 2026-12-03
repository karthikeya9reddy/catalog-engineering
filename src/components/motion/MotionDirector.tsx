'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
/** Shared, nonblocking micro-motion. No raw text/values, network, storage or form mutation. */
export default function MotionDirector(){
 const path=usePathname();
 useEffect(()=>{
 const mq=matchMedia('(prefers-reduced-motion: reduce)'), animations=new Map<Element,Animation>();
 const run=(el:Element,frames:Keyframe[],duration=380)=>{if(mq.matches||!el.animate)return;animations.get(el)?.cancel();const anim=el.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'});animations.set(el,anim);anim.onfinish=anim.oncancel=()=>{if(animations.get(el)===anim)animations.delete(el)}};
 const focus=(e:FocusEvent)=>{const target=e.target;if(target instanceof HTMLElement&&target.matches('input:not([type=checkbox]), select, textarea')){const label=target.closest('label');if(label)run(label,[{translate:'0 0'},{translate:'0 -1px'},{translate:'0 0'}],500)}};
 const click=(e:MouseEvent)=>{const el=e.target instanceof Element?e.target.closest('button:not(:disabled),.button'):null;if(el&&!el.closest('.workflow-stage,.surface-controls,.cylinder-controls'))run(el,[{scale:'1'},{scale:'.965',offset:.28},{scale:'1.018',offset:.70},{scale:'1'}],320)};
 const onMutations=(records:MutationRecord[])=>{const found=new Set<Element>();for(const record of records){for(const n of record.addedNodes){if(n instanceof HTMLElement){if(n.matches('.metric,.table-wrap'))found.add(n);for(const el of n.querySelectorAll('.metric,.table-wrap'))found.add(el)}}}
  let i=0;for(const el of found){if(i++>=12)break;if(!el.closest('.home-page'))run(el,[{opacity:.65,translate:'0 8px'},{opacity:1,translate:'0 0'}],350+i*16)}};
 const mo=new MutationObserver(onMutations);const main=document.querySelector('main');if(main)mo.observe(main,{childList:true,subtree:true});
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);if(!entry.target.closest('.home-page'))run(entry.target,[{opacity:.7,translate:'0 10px'},{opacity:1,translate:'0 0'}],460)}},{threshold:.12});
 main?.querySelectorAll('.page-head,.cards .feature,.workspace .panel,.section:not(.notice)').forEach(el=>observer.observe(el));
 let frame=0,previous=window.scrollY,impulse=0,lastTime=0;
 const panels=[...document.querySelectorAll<HTMLElement>('.pillar-illustration')];
 const scroll=()=>{if(mq.matches||!panels.length)return;const next=window.scrollY;impulse=Math.max(-1,Math.min(1,(next-previous)/110));previous=next;if(!frame)frame=requestAnimationFrame(draw)};
 function draw(time:number){frame=0;const dt=Math.min(2,(time-lastTime)/16.667||1);lastTime=time;impulse*=Math.pow(.82,dt);
 for(const panel of panels){const r=panel.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){panel.style.removeProperty('--pinch');continue}panel.style.setProperty('--pinch',String(Math.abs(impulse)))}
 if(Math.abs(impulse)>.008&&!mq.matches&&!document.hidden)frame=requestAnimationFrame(draw);else{panels.forEach(p=>p.style.removeProperty('--pinch'));lastTime=0}}
 const reset=()=>{if(mq.matches){animations.forEach(a=>a.cancel());animations.clear()}cancelAnimationFrame(frame);frame=0;panels.forEach(p=>p.style.removeProperty('--pinch'))};
 window.addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',reset);
 document.addEventListener('focusin',focus);document.addEventListener('click',click);mq.addEventListener('change',reset);
 return()=>{reset();window.removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',reset);observer.disconnect();mo.disconnect();animations.forEach(a=>a.cancel());document.removeEventListener('focusin',focus);document.removeEventListener('click',click);mq.removeEventListener('change',reset)}
 },[path]);return null;
}
