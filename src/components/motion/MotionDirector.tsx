'use client';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

/** Shared presentation-only motion. Never reads forms, file data or result values.
 *  Finite animations, viewport-gated work, no perpetual animation or global pointer tracking. */
export default function MotionDirector(){
 const path=usePathname();
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const animations=new Map<Element,Animation>();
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
   if(el&&!el.closest('.workflow-stage,.instrument-rail')){
    run(el,[{scale:'1'},{scale:'.97',offset:.23},{scale:'1.012',offset:.68},{scale:'1'}],360);
   }
  };
  const selectors='.chapter-label,.chapter-heading,.pillar-card,.tool-card,.directory-controls,.workflow-item,.specimen>div:first-child,.safety-chapter,.info-section,.tool-workbench,.workspace .panel,.tool-workbench+.section';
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
    if(el.matches('.chapter-label')){el.setAttribute('data-entered','true');continue}
    const functional=!!el.closest('.workspace,.tool-workbench');
    if(functional){if(el.matches('.tool-workbench,.workspace .panel'))run(el,[{borderColor:'var(--ochre)'},{borderColor:'var(--line)'}],650);continue;}
    const chapter=el.matches('.chapter-heading,.page-head');
    run(el,[{opacity:chapter ? .82 : .92,translate:chapter?'0 24px':card?'0 9px':'0 16px'},{opacity:1,translate:'0 0'}],card?520:chapter?780:720,Math.min(i++*36,144));
   }
  },{threshold:.08});
  main?.querySelectorAll(selectors).forEach(el=>{
   // No initial page-load entrance; only animate items encountered later during scrolling.
   const bounds=el.getBoundingClientRect();
   if(bounds.top<innerHeight&&bounds.bottom>0){seen.add(el);if(el.matches('.chapter-label'))el.setAttribute('data-entered','true')}
   else entryObserver.observe(el);
  });
  const mutations=new MutationObserver(records=>{
   // Observer ownership must be released even if animations are disabled.
   for(const record of records)for(const n of record.removedNodes)if(n instanceof HTMLElement){
    if(n.matches('.tool-card'))entryObserver.unobserve(n);
    n.querySelectorAll('.tool-card').forEach(el=>entryObserver.unobserve(el));
   }
   if(!permitted())return;
   const found=new Set<Element>();
   for(const record of records){
    for(const n of record.addedNodes){
    if(!(n instanceof HTMLElement))continue;
    if(n.matches('.metric,.table-wrap,.tool-card'))found.add(n);
    n.querySelectorAll('.metric,.table-wrap,.tool-card').forEach(el=>found.add(el));
    }
   }
   let i=0;
   for(const el of found){
    if(i++>=18)break;
    if(el.matches('.tool-card'))entryObserver.observe(el);
    else run(el,[{opacity:.88},{opacity:1}],250,Math.min(i*16,100));
   }
  });
  if(main)mutations.observe(main,{childList:true,subtree:true});
  // Fine pointer parallax belongs to the decorative card face, never the link itself.
  let tiltFrame=0,tiltTarget:HTMLElement|null=null,clientX=0,clientY=0;
  const tiltClear=()=>{cancelMotionFrame(tiltFrame);tiltFrame=0;if(tiltTarget){tiltTarget.style.removeProperty('--face-x');tiltTarget.style.removeProperty('--face-y');tiltTarget=null}};
  const tiltMove=(e:PointerEvent)=>{
   if(!permitted()||e.pointerType!=='mouse'||!(e.target instanceof Element))return;
   const card=e.target.closest('.pillar-card');const face=card?.querySelector<HTMLElement>('.pillar-illustration');
   if(!card||!face){tiltClear();return}
   if(tiltTarget!==face){tiltClear();tiltTarget=face}
   clientX=e.clientX;clientY=e.clientY;
   if(!tiltFrame)tiltFrame=requestMotionFrame(()=>{
    tiltFrame=0;if(!tiltTarget||!permitted())return;
    const rect=card.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const x=Math.max(-1,Math.min(1,(clientX-rect.left)/rect.width*2-1)),y=Math.max(-1,Math.min(1,(clientY-rect.top)/rect.height*2-1));
    tiltTarget.style.setProperty('--face-x',String(x));tiltTarget.style.setProperty('--face-y',String(y));
   });
  };
  const tiltLeave=(e:PointerEvent)=>{if(e.target instanceof Element&&e.target.closest('.pillar-card')&&!((e.relatedTarget instanceof Element)&&e.relatedTarget.closest('.pillar-card')===e.target.closest('.pillar-card')))tiltClear()};
  const pillars=[...document.querySelectorAll('.pillar-card')];
  for(const pillar of pillars){pillar.addEventListener('pointermove',tiltMove as EventListener,{passive:true});pillar.addEventListener('pointerout',tiltLeave as EventListener,{passive:true})}
  const reset=()=>{tiltClear();
   animations.forEach(a=>a.cancel());animations.clear();
  };
  const navLinks=[...document.querySelectorAll<HTMLAnchorElement>('.top nav a')];
  const cleanPath=(p:string)=>p.replace(/\/$/,'');
  for(const link of navLinks){
   const target=cleanPath(new URL(link.href).pathname),current=cleanPath(path);
   if(current===target||(target==='/tools'&&current.startsWith('/tools/')))link.setAttribute('aria-current','page');
  }
  document.addEventListener('visibilitychange',reset);
  document.addEventListener('focusin',focus);document.addEventListener('click',click);mq.addEventListener('change',reset);
  return()=>{
   reset();for(const pillar of pillars){pillar.removeEventListener('pointermove',tiltMove as EventListener);pillar.removeEventListener('pointerout',tiltLeave as EventListener)}document.removeEventListener('visibilitychange',reset);
   entryObserver.disconnect();mutations.disconnect();
   document.removeEventListener('focusin',focus);document.removeEventListener('click',click);
   mq.removeEventListener('change',reset);
   navLinks.forEach(el=>el.removeAttribute('aria-current'));
  };
 },[path]);
 return null;
}
