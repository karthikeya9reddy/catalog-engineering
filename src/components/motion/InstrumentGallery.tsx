'use client';
import {useEffect,useRef} from 'react';
import Link from '../DocumentLink';
import ToolCover from '../ToolCover';
import {publicToolContent,publicToolIds,toolPresentation,publicToolCount} from '../tool-presentation';

type Drag={id:number;x:number;left:number;moved:boolean};

/** Native overflow preserves direct links and swipe even without JavaScript.
 * Enhancement: fine-pointer drag and wheel movement, never intercept at an end. */
export default function InstrumentGallery(){
 const rail=useRef<HTMLDivElement>(null);
 const section=useRef<HTMLElement>(null);
 const drag=useRef<Drag|null>(null);
 const suppressClick=useRef(false);
 useEffect(()=>{
  const el=rail.current,root=section.current;if(!el||!root)return;
  let frame=0;
  const update=()=>{frame=0;const max=el.scrollWidth-el.clientWidth;root.style.setProperty('--rail-progress',String(max>0?Math.max(0,Math.min(1,el.scrollLeft/max)):1))};
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const wheel=(e:WheelEvent)=>{
   if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||!e.cancelable)return;
   const max=el.scrollWidth-el.clientWidth,delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientWidth:1);
   if((delta>0&&el.scrollLeft<max-1)||(delta<0&&el.scrollLeft>1)){e.preventDefault();el.scrollLeft=Math.max(0,Math.min(max,el.scrollLeft+delta))}
  };
  el.addEventListener('scroll',queue,{passive:true});el.addEventListener('wheel',wheel,{passive:false});
  const resize=new ResizeObserver(queue);resize.observe(el);queue();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();el.removeEventListener('scroll',queue);el.removeEventListener('wheel',wheel)};
 },[]);
 return <section className="distribution-chapter instrument-gallery" id="instruments" aria-labelledby="distribution-title" ref={section}>
  <div className="chapter-label"><span>03 / INSTRUMENT INDEX</span><span>{publicToolCount} FREE UTILITIES</span></div>
  <div className="chapter-heading"><h2 id="distribution-title">A tool for<br/><em>every checkpoint.</em></h2><p>Explore the complete collection. Each instrument opens directly and runs locally in your browser.</p></div>
  <div className="instrument-guide"><span>THE COLLECTION / 01 — {publicToolCount}</span><span id="instrument-instructions">Scroll, swipe or drag to explore <span aria-hidden="true">↔</span></span></div>
  <div className="instrument-rail" ref={rail} tabIndex={0} role="region" aria-label="Horizontal tool gallery" aria-describedby="instrument-instructions"
   onPointerDown={e=>{suppressClick.current=false;if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;drag.current={id:e.pointerId,x:e.clientX,left:e.currentTarget.scrollLeft,moved:false}}}
   onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const distance=e.clientX-d.x;if(!d.moved&&Math.abs(distance)>7){d.moved=true;suppressClick.current=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.dragging='true'}if(d.moved){e.preventDefault();e.currentTarget.scrollLeft=d.left-distance}}}
   onPointerUp={e=>{if(drag.current?.id===e.pointerId){drag.current=null;delete e.currentTarget.dataset.dragging}}}
   onPointerCancel={e=>{drag.current=null;delete e.currentTarget.dataset.dragging}}
   onLostPointerCapture={e=>{drag.current=null;delete e.currentTarget.dataset.dragging}}
   onPointerLeave={()=>{if(!drag.current?.moved)drag.current=null}}
   onClickCapture={e=>{if(suppressClick.current&&e.detail!==0){e.preventDefault();e.stopPropagation();suppressClick.current=false}}}
   onDragStart={e=>e.preventDefault()}
   onKeyDown={e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
    const links=[...e.currentTarget.querySelectorAll<HTMLAnchorElement>('.instrument-card')];
    if(!links.length)return;
    const index=links.indexOf(document.activeElement as HTMLAnchorElement);
    const next=e.key==='Home'?0:e.key==='End'?links.length-1:Math.max(0,Math.min(links.length-1,index+(e.key==='ArrowRight'?1:-1)));
    e.preventDefault();links[next].focus({preventScroll:true});links[next].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
   }}>
   {publicToolIds.map((id,i)=>{const tool=publicToolContent[id],meta=toolPresentation[id];return <Link className="instrument-card" key={id} href={'/tools/'+id+'/'} aria-label={tool.title} draggable={false} data-tone={meta.tone}>
    <div className="instrument-card-index"><span>INSTRUMENT / {String(i+1).padStart(2,'0')}</span><span>{meta.category}</span></div>
    <ToolCover id={id}/>
    <div className="instrument-card-copy"><h3>{tool.title}</h3><p>{tool.description}</p></div>
    <div className="instrument-card-footer"><span>FREE / LOCAL</span><span className="instrument-open">Explore tool <span className="arrow-ne" aria-hidden="true">↗</span></span></div>
   </Link>})}
  </div>
  <div className="instrument-gallery-footer"><span aria-hidden="true" className="instrument-progress"><i/></span><Link className="text-link" href="/tools/">View all {publicToolCount} tools →</Link></div>
 </section>
}
