'use client';
import {useEffect} from 'react';

const selector='main :is(button, .button, .more-tools, .text-link, summary, .info-index a, .tool-head>a), footer a';
/** One delegated pointer-entry listener also covers controls created after analysis.
 * Only local presentation coordinates are used; there is no pointer tracking loop. */
export default function EngineeredControls(){
 useEffect(()=>{
  const find=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLElement>(selector):null;
  const entry=(event:PointerEvent)=>{
   if(event.pointerType==='touch')return;
   const el=find(event.target);
   if(!el||el===find(event.relatedTarget)||el.matches(':disabled,[aria-disabled=true]'))return;
   const rect=el.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   const percentage=(value:number)=>Math.min(100,Math.max(0,value*100)).toFixed(1)+'%';
   el.style.setProperty('--control-x',percentage((event.clientX-rect.left)/rect.width));
   el.style.setProperty('--control-y',percentage((event.clientY-rect.top)/rect.height));
  };
  const focus=(event:FocusEvent)=>{
   const el=find(event.target);
   if(el?.matches(':focus-visible')){
    el.style.setProperty('--control-x','50%');
    el.style.setProperty('--control-y','50%');
   }
  };
  document.addEventListener('pointerover',entry,{passive:true});
  document.addEventListener('focusin',focus);
  return()=>{
   document.removeEventListener('pointerover',entry);
   document.removeEventListener('focusin',focus);
  };
 },[]);
 return null;
}
