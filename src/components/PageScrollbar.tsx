'use client';
import {useEffect,useRef} from 'react';

/** The browser paints and drags this native scrollbar. Its transparent
 * scroller overlays the real document, so classic OS gutters cannot show. */
export default function PageScrollbar(){
 const rail=useRef<HTMLDivElement>(null),spacer=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const bar=rail.current,fill=spacer.current,root=document.documentElement;
  if(!bar||!fill||!CSS.supports('scrollbar-color','GrayText transparent'))return;
  const desktop=matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
  let programmed:number|null=null;
  const reflect=()=>{
   if(!desktop.matches)return;
   if(Math.abs(bar.scrollTop-window.scrollY)>1){
    bar.scrollTop=window.scrollY;
    programmed=bar.scrollTop;
   }
  };
  const measure=()=>{
   if(!desktop.matches){root.removeAttribute('data-page-scrollbar');programmed=null;return}
   root.setAttribute('data-page-scrollbar','');
   const height=root.scrollHeight+'px';
   if(fill.style.height!==height)fill.style.height=height;
   reflect();
  };
  const drag=()=>{
   if(!desktop.matches)return;
   const position=bar.scrollTop;
   if(programmed!==null&&Math.abs(position-programmed)<=1){programmed=null;return}
   programmed=null;
   if(Math.abs(window.scrollY-position)>1)window.scrollTo({top:position,behavior:'instant'});
  };
  const resize=new ResizeObserver(measure);
  resize.observe(document.body);
  resize.observe(root);
  desktop.addEventListener('change',measure);
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('scroll',reflect,{passive:true});
  bar.addEventListener('scroll',drag,{passive:true});
  measure();
  return()=>{
   resize.disconnect();
   desktop.removeEventListener('change',measure);
   window.removeEventListener('resize',measure);
   window.removeEventListener('scroll',reflect);
   bar.removeEventListener('scroll',drag);
   root.removeAttribute('data-page-scrollbar');
  };
 },[]);
 return <div className="page-scrollbar" ref={rail} aria-hidden="true" tabIndex={-1}><div className="page-scrollbar-spacer" ref={spacer}/></div>;
}
