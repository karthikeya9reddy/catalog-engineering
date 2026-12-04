'use client';
import {useEffect,useRef} from 'react';
import Link from '../DocumentLink';
import ToolCover from '../ToolCover';
import {publicToolContent,publicToolIds,toolPresentation,publicToolCount} from '../tool-presentation';

type Drag={id:number;x:number;left:number;moved:boolean};

/** Native document scroll drives the sticky gallery. No wheel interception or scroll lock.
 * The unenhanced rail remains natively scrollable, including with reduced motion. */
export default function InstrumentGallery(){
 const rail=useRef<HTMLDivElement>(null);
 const section=useRef<HTMLElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 const drag=useRef<Drag|null>(null);
 const suppressClick=useRef(false);
 const seek=useRef<(left:number)=>void>(()=>{});
 const reveal=useRef<(link:HTMLElement)=>void>(()=>{});
 useEffect(()=>{
  const el=rail.current,root=section.current,track=stage.current,surface=panel.current;if(!el||!root||!track||!surface)return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n:number,hi:number)=>Math.max(0,Math.min(hi,n));
  let frame=0,enabled=false,travel=0,top=0,applied=el.scrollLeft;
  const maximum=()=>Math.max(0,el.scrollWidth-el.clientWidth);
  const start=()=>window.scrollY+track.getBoundingClientRect().top-top;
  const progress=()=>root.style.setProperty('--rail-progress',String(maximum()?clamp(el.scrollLeft/maximum(),1):1));
  const draw=()=>{
   frame=0;
   if(enabled){const x=clamp((window.scrollY-start())/travel,1)*maximum();el.scrollLeft=x;applied=el.scrollLeft}
   progress();
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  const move=(left:number)=>{
   const x=clamp(left,maximum());
   if(enabled&&maximum()){
    window.scrollTo({top:start()+x/maximum()*travel,behavior:'instant'});
   }
   el.scrollLeft=x;applied=el.scrollLeft;progress();
   if(enabled)queue();
  };
  seek.current=move;
  reveal.current=link=>{
   const base=el.getBoundingClientRect(),rect=link.getBoundingClientRect(),x=rect.left-base.left+el.scrollLeft;
   const current=enabled?applied:el.scrollLeft;
   if(x<current+5)move(x-5);
   else if(x+rect.width>current+el.clientWidth-5)move(x+rect.width-el.clientWidth+5);
  };
  const measure=()=>{
   // Reserve actual sticky header and chapter navigation heights, not device assumptions.
   let inset=12;
   for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav')){
    const css=getComputedStyle(nav);
    if(css.position==='sticky'||css.position==='fixed')inset=Math.max(inset,(parseFloat(css.top)||0)+nav.offsetHeight+12);
   }
   const height=surface.offsetHeight,available=window.innerHeight-inset-12;
   enabled=!mq.matches&&maximum()>0&&height<=available;
   if(enabled){
    top=Math.round(inset+Math.max(0,(available-height)/2));
    travel=Math.ceil(maximum()*.72);
    track.style.setProperty('--pin-top',top+'px');
    track.style.setProperty('--pin-height',height+travel+'px');
    track.dataset.pinned='true';
   }else{
    delete track.dataset.pinned;track.style.removeProperty('--pin-top');track.style.removeProperty('--pin-height');
   }
   queue();
  };
  // Native horizontal trackpad/swipe and browser focus scrolls can still seek the same timeline.
  const railScroll=()=>{
   if(enabled&&Math.abs(el.scrollLeft-applied)>2){
    const y=window.scrollY-start();
    if(y>=-2&&y<=travel+2){move(el.scrollLeft);return;}
   }
   progress();
  };
  const resize=new ResizeObserver(measure);resize.observe(surface);resize.observe(el);
  for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav'))resize.observe(nav);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
  el.addEventListener('scroll',railScroll,{passive:true});mq.addEventListener('change',measure);measure();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);el.removeEventListener('scroll',railScroll);mq.removeEventListener('change',measure);delete track.dataset.pinned;track.style.removeProperty('--pin-top');track.style.removeProperty('--pin-height')};
 },[]);
 return <section className="distribution-chapter instrument-gallery" id="instruments" aria-labelledby="distribution-title" ref={section}>
  <div className="chapter-label"><span>03 / INSTRUMENT INDEX</span><span>{publicToolCount} FREE UTILITIES</span></div>
  <div className="chapter-heading"><h2 id="distribution-title">A tool for<br/><em>every checkpoint.</em></h2><p>Explore the complete collection. Each instrument opens directly and runs locally in your browser.</p></div>
  <div className="instrument-track" ref={stage}><div className="instrument-panel" ref={panel}>
  <div className="instrument-guide"><span>THE COLLECTION / 01 — {publicToolCount}</span><span id="instrument-instructions"><span className="instrument-hint-native">Swipe or drag to explore ↔</span><span className="instrument-hint-pinned">Scroll down to explore ↓</span></span></div>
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
   {publicToolIds.map((id,i)=>{const tool=publicToolContent[id],meta=toolPresentation[id];return <Link className="instrument-card" key={id} href={'/tools/'+id+'/'} aria-label={tool.title} draggable={false} data-tone={meta.tone}>
    <div className="instrument-card-index"><span>INSTRUMENT / {String(i+1).padStart(2,'0')}</span><span>{meta.category}</span></div>
    <ToolCover id={id}/>
    <div className="instrument-card-copy"><h3>{tool.title}</h3><p>{tool.description}</p></div>
    <div className="instrument-card-footer"><span>FREE / LOCAL</span><span className="instrument-open">Explore tool <span className="arrow-ne" aria-hidden="true">↗</span></span></div>
   </Link>})}
  </div>
  <div className="instrument-gallery-footer"><span aria-hidden="true" className="instrument-progress"><i/></span><Link className="text-link" href="/tools/">View all {publicToolCount} tools →</Link></div>
  </div></div>
 </section>
}
