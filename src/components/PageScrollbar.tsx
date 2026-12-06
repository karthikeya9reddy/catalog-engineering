'use client';
import {useEffect,useRef} from 'react';

/** Neutral desktop handle over the native document scroll. No secondary
 * scroll container: wheel, keyboard and the browser's own easing stay native. */
export default function PageScrollbar(){
 const rail=useRef<HTMLDivElement>(null),handle=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const bar=rail.current,thumb=handle.current,root=document.documentElement;
  if(!bar||!thumb)return;
  const desktop=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
  let range=0,travel=0,grab:number|null=null,activePointer:number|null=null;
  const reflect=()=>{
   if(!desktop.matches)return;
   const top=range?Math.min(travel,Math.max(0,window.scrollY/range*travel)):0;
   thumb.style.transform='translateY('+top+'px)';
  };
  const measure=()=>{
   if(!desktop.matches){root.removeAttribute('data-page-scrollbar');return}
   root.setAttribute('data-page-scrollbar','');
   const viewport=bar.clientHeight,total=root.scrollHeight;
   range=Math.max(0,total-viewport);
   const height=range?Math.min(viewport,Math.max(24,viewport*viewport/total)):0;
   travel=Math.max(0,viewport-height);
   thumb.style.height=height+'px';
   thumb.hidden=!range;
   reflect();
  };
  const down=(event:PointerEvent)=>{
   if(event.button!==0||!range||!travel)return;
   event.preventDefault();
   activePointer=event.pointerId;
   grab=event.clientY-thumb.getBoundingClientRect().top;
   thumb.setPointerCapture(event.pointerId);
  };
  const move=(event:PointerEvent)=>{
   if(event.pointerId!==activePointer||grab===null||!travel)return;
   const top=Math.min(travel,Math.max(0,event.clientY-grab-bar.getBoundingClientRect().top));
   window.scrollTo({top:top/travel*range,behavior:'instant'});
  };
  const end=(event:PointerEvent)=>{
   if(event.pointerId===activePointer){grab=null;activePointer=null}
  };
  const resize=new ResizeObserver(measure);
  resize.observe(document.body);
  resize.observe(root);
  desktop.addEventListener('change',measure);
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('scroll',reflect,{passive:true});
  thumb.addEventListener('pointerdown',down);
  thumb.addEventListener('pointermove',move);
  thumb.addEventListener('pointerup',end);
  thumb.addEventListener('pointercancel',end);
  thumb.addEventListener('lostpointercapture',end);
  measure();
  return()=>{
   resize.disconnect();
   desktop.removeEventListener('change',measure);
   window.removeEventListener('resize',measure);
   window.removeEventListener('scroll',reflect);
   thumb.removeEventListener('pointerdown',down);
   thumb.removeEventListener('pointermove',move);
   thumb.removeEventListener('pointerup',end);
   thumb.removeEventListener('pointercancel',end);
   thumb.removeEventListener('lostpointercapture',end);
   root.removeAttribute('data-page-scrollbar');
  };
 },[]);
 return <div className="page-scrollbar" ref={rail} aria-hidden="true"><div className="page-scrollbar-thumb" ref={handle}/></div>;
}
