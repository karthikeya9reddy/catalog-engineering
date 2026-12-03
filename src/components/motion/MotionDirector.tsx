'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

/** Shared presentation-only motion. Never reads forms, file data or result values.
 *  Finite animations, viewport-gated work, no perpetual animation or global pointer tracking. */
export default function MotionDirector(){
 const path=usePathname();
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=matchMedia('(hover: hover) and (pointer: fine)');
  const animations=new Map<Element,Animation>();
  const visiblePanels=new Set<HTMLElement>();
  const main=document.querySelector('main');
  const permitted=()=>!mq.matches&&!document.hidden;
  const easing='cubic-bezier(.22,1,.36,1)';
  const run=(el:Element,frames:Keyframe[],duration=420,delay=0)=>{
   if(!permitted()||!el.animate)return;
   animations.get(el)?.cancel();
   const anim=el.animate(frames,{duration,delay,easing,fill:'none'});
   animations.set(el,anim);
   anim.onfinish=anim.oncancel=()=>{if(animations.get(el)===anim)animations.delete(el)};
  };
  const focus=(e:FocusEvent)=>{
   if(e.target instanceof HTMLElement&&e.target.matches('input:not([type=checkbox]), select, textarea')){
    const label=e.target.closest('label');
    if(label)run(label,[{outlineColor:'transparent'},{outlineColor:'currentColor'},{outlineColor:'transparent'}],360);
   }
  };
  const click=(e:MouseEvent)=>{
   const el=e.target instanceof Element?e.target.closest('button:not(:disabled),.button'):null;
   if(el&&!el.closest('.workflow-stage,.cylinder-controls')){
    run(el,[{scale:'1'},{scale:'.97',offset:.23},{scale:'1.012',offset:.68},{scale:'1'}],360);
   }
  };
  const selectors='.page-head,.chapter-heading,.quick-card,.pillar-card,.tool-card,.directory-controls,.workflow-item,.specimen>div:first-child,.cylinder-controls,.safety-chapter,.info-section,.tool-workbench,.workspace .panel,.tool-workbench+.section';
  const seen=new WeakSet<Element>();
  const entryObserver=new IntersectionObserver(entries=>{
   let i=0;
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    entryObserver.unobserve(entry.target);
    if(seen.has(entry.target))continue;
    seen.add(entry.target);
    // Keep content visible and interactive even while the accent motion plays.
    const el=entry.target,card=el.matches('.quick-card,.pillar-card,.tool-card,.workflow-item');
    const functional=!!el.closest('.workspace,.tool-workbench');
    if(functional)continue;
    run(el,[{opacity:.88,translate:card?'0 8px':'0 12px'},{opacity:1,translate:'0 0'}],card?500:600,Math.min(i++*32,128));
   }
  },{threshold:.08});
  main?.querySelectorAll(selectors).forEach(el=>entryObserver.observe(el));
  const mutations=new MutationObserver(records=>{
   const found=new Set<Element>();
   for(const record of records)for(const n of record.addedNodes){
    if(!(n instanceof HTMLElement))continue;
    if(n.matches('.metric,.table-wrap,.tool-card'))found.add(n);
    n.querySelectorAll('.metric,.table-wrap,.tool-card').forEach(el=>found.add(el));
   }
   let i=0;
   for(const el of found){
    if(i++>=18)break;
    if(el.matches('.tool-card'))entryObserver.observe(el);
    else run(el,[{opacity:.88},{opacity:1}],250,Math.min(i*16,100));
   }
  });
  if(main)mutations.observe(main,{childList:true,subtree:true});
  // One delegated local spotlight. Update only the hovered card, at most once per frame.
  const surfaces='.quick-card,.pillar-card,.tool-card';let glowing:HTMLElement|null=null,glowFrame=0,gx=0,gy=0;
  const clearGlow=()=>{
   cancelAnimationFrame(glowFrame);glowFrame=0;
   if(glowing){glowing.removeAttribute('data-pointer-glow');glowing.style.removeProperty('--glow-x');glowing.style.removeProperty('--glow-y');glowing=null}
  };
  const glowMove=(e:PointerEvent)=>{
   if(e.pointerType!=='mouse'||!pointer.matches||!permitted()){clearGlow();return}
   const card=e.target instanceof Element?e.target.closest<HTMLElement>(surfaces):null;
   if(!card){clearGlow();return}
   if(glowing!==card){clearGlow();glowing=card;card.setAttribute('data-pointer-glow','true')}
   gx=e.clientX;gy=e.clientY;
   if(!glowFrame)glowFrame=requestAnimationFrame(()=>{
    glowFrame=0;if(!glowing||!permitted())return;
    const r=glowing.getBoundingClientRect();
    glowing.style.setProperty('--glow-x',Math.max(0,Math.min(r.width,gx-r.left))+'px');
    glowing.style.setProperty('--glow-y',Math.max(0,Math.min(r.height,gy-r.top))+'px');
   });
  };
  main?.addEventListener('pointermove',glowMove,{passive:true});main?.addEventListener('pointerleave',clearGlow);
  // Scroll-velocity pinch only on visible illustrations, not on clickable card geometry.
  const panels=[...document.querySelectorAll<HTMLElement>('.pillar-illustration')];
  const panelObserver=new IntersectionObserver(entries=>{for(const entry of entries){
   const el=entry.target as HTMLElement;
   if(entry.isIntersecting)visiblePanels.add(el);else{visiblePanels.delete(el);el.style.removeProperty('--pinch')}
  }});
  panels.forEach(el=>panelObserver.observe(el));
  let frame=0,previous=window.scrollY,impulse=0,lastTime=0;
  const scroll=()=>{
   const next=window.scrollY;
   impulse=Math.max(-1,Math.min(1,(next-previous)/110));previous=next;
   if(permitted()&&visiblePanels.size&&!frame)frame=requestAnimationFrame(draw);
  };
  function draw(time:number){
   frame=0;const dt=Math.min(2,(time-lastTime)/16.667||1);lastTime=time;impulse*=Math.pow(.82,dt);
   for(const panel of visiblePanels)panel.style.setProperty('--pinch',String(Math.abs(impulse)));
   if(Math.abs(impulse)>.008&&permitted()&&visiblePanels.size)frame=requestAnimationFrame(draw);
   else{panels.forEach(p=>p.style.removeProperty('--pinch'));lastTime=0}
  }
  const reset=()=>{
   animations.forEach(a=>a.cancel());animations.clear();
   cancelAnimationFrame(frame);frame=0;lastTime=0;impulse=0;previous=window.scrollY;
   panels.forEach(p=>p.style.removeProperty('--pinch'));clearGlow();
  };
  const navLinks=[...document.querySelectorAll<HTMLAnchorElement>('.top nav a')];
  const cleanPath=(p:string)=>p.replace(/\/$/,'');
  for(const link of navLinks){
   const target=cleanPath(new URL(link.href).pathname),current=cleanPath(path);
   if(current===target||(target==='/tools'&&current.startsWith('/tools/')))link.setAttribute('aria-current','page');
  }
  window.addEventListener('scroll',scroll,{passive:true});document.addEventListener('visibilitychange',reset);
  document.addEventListener('focusin',focus);document.addEventListener('click',click);mq.addEventListener('change',reset);pointer.addEventListener('change',clearGlow);
  return()=>{
   reset();window.removeEventListener('scroll',scroll);document.removeEventListener('visibilitychange',reset);
   entryObserver.disconnect();panelObserver.disconnect();mutations.disconnect();
   main?.removeEventListener('pointermove',glowMove);main?.removeEventListener('pointerleave',clearGlow);
   document.removeEventListener('focusin',focus);document.removeEventListener('click',click);
   mq.removeEventListener('change',reset);pointer.removeEventListener('change',clearGlow);
   navLinks.forEach(el=>el.removeAttribute('aria-current'));
  };
 },[path]);
 return null;
}
