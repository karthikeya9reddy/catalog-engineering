'use client';
import {useEffect,useRef} from 'react';
import Link from '../DocumentLink';
import ToolCover from '../ToolCover';
import {publicToolContent,publicToolIds,toolPresentation,publicToolCount} from '../tool-presentation';

type Drag={id:number;x:number;left:number;moved:boolean};

/** Native horizontal rail; vertical page scrolling is never redirected. */
export default function InstrumentGallery(){
 const rail=useRef<HTMLDivElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 const drag=useRef<Drag|null>(null);
 const suppressClick=useRef(false);
 const seek=useRef<(left:number)=>void>(()=>{});
 const reveal=useRef<(link:HTMLElement)=>void>(()=>{});
 useEffect(()=>{
  const el=rail.current;if(!el)return;
  const maximum=()=>Math.max(0,el.scrollWidth-el.clientWidth);
  const move=(left:number)=>{el.scrollLeft=Math.max(0,Math.min(maximum(),left))};
  seek.current=move;
  reveal.current=link=>{
   const base=el.getBoundingClientRect(),rect=link.getBoundingClientRect();
   if(rect.left<base.left+5)move(el.scrollLeft+rect.left-base.left-5);
   else if(rect.right>base.right-5)move(el.scrollLeft+rect.right-base.right+5);
  };
  return()=>{seek.current=()=>{};reveal.current=()=>{}};
 },[]);
 return <section className="distribution-chapter instrument-gallery" id="instruments" aria-labelledby="distribution-title">

  <div className="instrument-track" ref={stage}><div className="instrument-panel" ref={panel}>
  <div className="chapter-heading"><h2 id="distribution-title">A tool for<br/><em>every checkpoint.</em></h2><p>16 free, local tools.</p></div>
  <div className="instrument-guide"><span id="instrument-instructions"><span className="instrument-hint-native">Swipe or drag to explore ↔</span><span className="instrument-hint-pinned">Scroll down to explore ↓</span></span></div>
  <div className="instrument-rail" ref={rail} tabIndex={0} role="region" aria-label="Horizontal tool gallery" aria-describedby="instrument-instructions"
   onPointerDown={e=>{suppressClick.current=false;if(e.pointerType!=='mouse'||e.button!==0||!e.isPrimary)return;drag.current={id:e.pointerId,x:e.clientX,left:e.currentTarget.scrollLeft,moved:false}}}
   onPointerMove={e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const distance=e.clientX-d.x;if(!d.moved&&Math.abs(distance)>7){d.moved=true;suppressClick.current=true;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.dataset.dragging='true'}if(d.moved){e.preventDefault();seek.current(d.left-distance)}}}
   onPointerUp={e=>{if(drag.current?.id===e.pointerId){drag.current=null;delete e.currentTarget.dataset.dragging}}}
   onPointerCancel={e=>{drag.current=null;delete e.currentTarget.dataset.dragging}}
   onLostPointerCapture={e=>{drag.current=null;delete e.currentTarget.dataset.dragging}}
   onPointerLeave={()=>{if(!drag.current?.moved)drag.current=null}}
   onClickCapture={e=>{if(suppressClick.current&&e.detail!==0){e.preventDefault();e.stopPropagation();suppressClick.current=false}}}
   onDragStart={e=>e.preventDefault()}
   onFocusCapture={e=>{if(e.target instanceof HTMLElement&&e.target.matches('.instrument-card'))reveal.current(e.target)}}
   onKeyDown={e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
    const links=[...e.currentTarget.querySelectorAll<HTMLAnchorElement>('.instrument-card')];
    if(!links.length)return;
    const index=links.indexOf(document.activeElement as HTMLAnchorElement);
    const next=e.key==='Home'?0:e.key==='End'?links.length-1:Math.max(0,Math.min(links.length-1,index+(e.key==='ArrowRight'?1:-1)));
    e.preventDefault();links[next].focus({preventScroll:true});reveal.current(links[next]);
   }}>
   {publicToolIds.map((id)=>{const tool=publicToolContent[id],meta=toolPresentation[id];return <Link className="instrument-card" key={id} href={'/tools/'+id+'/'} aria-label={tool.title} draggable={false} data-tone={meta.tone}>
    <ToolCover id={id}/>
    <div className="instrument-card-copy"><h3>{tool.title}</h3></div>
    <span className="instrument-card-arrow arrow-ne" aria-hidden="true">↗</span>
   </Link>})}
  </div>
  <div className="instrument-gallery-footer"><Link className="text-link" href="/tools/">View all {publicToolCount} tools →</Link></div>
  </div></div>
 </section>
}
