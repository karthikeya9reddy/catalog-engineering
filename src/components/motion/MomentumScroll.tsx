'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {glidePosition,wheelPixels,boundedTarget} from './momentum';

/** Presentation-only desktop wheel momentum on browsing routes.
 * Real document scroll, no transform wrapper, no extra ticker, no telemetry.
 * Functional tools, native keyboard/touch, nested scroll, zoom and reduced motion
 * are deliberately not intercepted. */
export default function MomentumScroll(){
 const path=usePathname();
 useEffect(()=>{
  if(process.env.NEXT_PUBLIC_CE_OPERATIONS!=='true')return;
  if(!['/','/tools','/security','/legal','/help'].includes(path.replace(/\/$/,'')||'/'))return;
  const root=document.documentElement;
  const media=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  let frame=0,last=0,target=scrollY,position=scrollY,written=scrollY;
  const permitted=()=>media.matches&&!document.hidden;
  const stop=()=>{cancelMotionFrame(frame);frame=0;last=0;target=position=written=scrollY;delete root.dataset.wheelGliding};
  const range=()=>Math.max(0,(document.scrollingElement??root).scrollHeight-innerHeight);
  const queue=()=>{if(!frame)frame=requestMotionFrame(tick)};
  function tick(now:number){
   frame=0;
   if(!permitted()||Math.abs(scrollY-written)>1){stop();return}
   target=Math.max(0,Math.min(range(),target));
   position=glidePosition(position,target,last?now-last:16.667);last=now;
   window.scrollTo({top:position,behavior:'instant'});written=scrollY;
   if(position!==target)queue();else stop();
  }
  function excluded(e:WheelEvent){
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)*.35||!e.deltaY||!Number.isFinite(e.deltaY))return true;
   if(e.deltaMode===0&&Math.abs(e.deltaY)<40)return true; // retain small precision-trackpad deltas
   const el=e.target instanceof Element?e.target:null;
   if(!el||el.closest('input,textarea,select,button,[contenteditable]:not([contenteditable="false"]),[role="dialog"],dialog,[role="slider"],[role="listbox"],[data-native-scroll],.table-wrap,.instrument-rail,.page-scrollbar'))return true;
   for(let n:Element|null=el;n&&n!==root&&n!==document.body;n=n.parentElement){
    const style=getComputedStyle(n);
    if(/auto|scroll|overlay/.test(style.overflowY)&&n.scrollHeight>n.clientHeight||/auto|scroll|overlay/.test(style.overflowX)&&n.scrollWidth>n.clientWidth||style.scrollSnapType!=='none')return true;
   }
   return !!document.querySelector('dialog[open],[aria-modal="true"]');
  }
  const wheel=(e:WheelEvent)=>{
   if(!permitted()||!e.cancelable||e.defaultPrevented||excluded(e)){stop();return}
   if(frame&&Math.abs(scrollY-written)>1)stop();
   const current=scrollY,max=range();
   const delta=wheelPixels(e.deltaY,e.deltaMode,innerHeight);
   if(!max||delta<0&&current<=0||delta>0&&current>=max){stop();return}
   e.preventDefault();
   if(!frame){position=written=current;target=current;last=0}
   if(Math.sign(delta)!==Math.sign(target-position)&&target!==position)target=position;
   target=boundedTarget(target,delta,max,innerHeight);
   root.dataset.wheelGliding='true';queue();
  };
  const changed=()=>{stop();if(permitted())root.dataset.momentumScroll='true';else delete root.dataset.momentumScroll};
  const external=()=>{if(frame&&Math.abs(scrollY-written)>1)stop()};
  changed();
  window.addEventListener('wheel',wheel,{passive:false});
  window.addEventListener('scroll',external,{passive:true});
  window.addEventListener('resize',stop,{passive:true});
  window.addEventListener('hashchange',stop);
  window.addEventListener('popstate',stop);
  window.addEventListener('pagehide',stop);
  window.addEventListener('keydown',stop,true);
  window.addEventListener('pointerdown',stop,true);
  window.addEventListener('touchstart',stop,{passive:true,capture:true});
  document.addEventListener('focusin',stop);
  document.addEventListener('visibilitychange',changed);
  media.addEventListener('change',changed);
  return()=>{
   stop();delete root.dataset.momentumScroll;
   window.removeEventListener('wheel',wheel);window.removeEventListener('scroll',external);
   window.removeEventListener('resize',stop);window.removeEventListener('hashchange',stop);
   window.removeEventListener('popstate',stop);window.removeEventListener('pagehide',stop);
   window.removeEventListener('keydown',stop,true);window.removeEventListener('pointerdown',stop,true);
   window.removeEventListener('touchstart',stop,true);document.removeEventListener('focusin',stop);
   document.removeEventListener('visibilitychange',changed);media.removeEventListener('change',changed);
  };
 },[path]);
 return null;
}
