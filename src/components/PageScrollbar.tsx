'use client';
import {useEffect,useRef} from 'react';
import {requestMotionFrame,cancelMotionFrame} from './motion/frame-clock';

/** Neutral desktop handle over the native document scroll. No secondary
 * scroll container: wheel, keyboard and the browser's own easing stay native. */
export default function PageScrollbar(){
 const rail=useRef<HTMLDivElement>(null),handle=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const bar=rail.current,thumb=handle.current,root=document.documentElement;
  if(!bar||!thumb)return;
  const desktop=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
  let frame=0,lastTop=NaN,lastHeight=NaN,native:Animation|undefined,nativeTravel=NaN;
  const stopNative=()=>{native?.cancel();native=undefined;nativeTravel=NaN};
  let range=0,travel=0,grab:number|null=null,activePointer:number|null=null;
  const reflect=()=>{
   frame=0;if(!desktop.matches)return;
   const top=range?Math.min(travel,Math.max(0,window.scrollY/range*travel)):0;
   if(top!==lastTop){thumb.style.transform='translate3d(0,'+top+'px,0)';lastTop=top}
  };
  const queue=()=>{if(!native&&!frame&&desktop.matches)frame=requestMotionFrame(reflect)};
  const measure=()=>{
   if(!desktop.matches){stopNative();root.removeAttribute('data-page-scrollbar');return}
   if(!root.hasAttribute('data-page-scrollbar'))root.setAttribute('data-page-scrollbar','');
   const viewport=bar.clientHeight,total=root.scrollHeight;
   range=Math.max(0,total-viewport);
   const height=range?Math.min(viewport,Math.max(24,viewport*viewport/total)):0;
   travel=Math.max(0,viewport-height);
   if(height!==lastHeight){thumb.style.height=height+'px';lastHeight=height}
   if(thumb.hidden!==!range)thumb.hidden=!range;
   if(typeof ScrollTimeline==='function'&&range&&travel&&nativeTravel!==travel){
    stopNative();
    try{
     native=thumb.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+travel+'px,0)'}],{timeline:new ScrollTimeline({source:document.scrollingElement??root,axis:'block'}),duration:'auto',fill:'both',easing:'linear'});
     nativeTravel=travel;cancelMotionFrame(frame);frame=0;thumb.style.removeProperty('transform');lastTop=NaN;
    }catch{stopNative()}
   }else if(!range||!travel)stopNative();
   queue();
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
  window.addEventListener('scroll',queue,{passive:true});
  thumb.addEventListener('pointerdown',down);
  thumb.addEventListener('pointermove',move);
  thumb.addEventListener('pointerup',end);
  thumb.addEventListener('pointercancel',end);
  thumb.addEventListener('lostpointercapture',end);
  measure();
  return()=>{
   cancelMotionFrame(frame);stopNative();resize.disconnect();
   desktop.removeEventListener('change',measure);
   window.removeEventListener('resize',measure);
   window.removeEventListener('scroll',queue);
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
