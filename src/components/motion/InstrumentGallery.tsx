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
 const stage=useRef<HTMLDivElement>(null);
 const panel=useRef<HTMLDivElement>(null);
 const drag=useRef<Drag|null>(null);
 const suppressClick=useRef(false);
 const seek=useRef<(left:number)=>void>(()=>{});
 const reveal=useRef<(link:HTMLElement)=>void>(()=>{});
 useEffect(()=>{
  const el=rail.current,track=stage.current,surface=panel.current;if(!el||!track||!surface)return;
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n:number,hi:number)=>Math.max(0,Math.min(hi,n));
  let frame=0,enabled=false,travel=0,top=0,applied=el.scrollLeft,startY=0,maxScroll=0;
  const maximum=()=>maxScroll;
  const start=()=>startY;
  const draw=()=>{
   frame=0;
   if(enabled){const x=clamp((window.scrollY-start())/travel,1)*maximum();if(Math.abs(x-applied)>.5){applied=Math.round(x);el.scrollLeft=applied}}
  };
  const queue=()=>{if(enabled&&!frame&&Math.abs(clamp((window.scrollY-start())/travel,1)*maximum()-applied)>.5)frame=requestAnimationFrame(draw)};
  const move=(left:number)=>{
   const x=clamp(left,maximum());
   if(enabled&&maximum()){
    window.scrollTo({top:start()+x/maximum()*travel,behavior:'instant'});
   }
   applied=Math.round(x);el.scrollLeft=applied;
   if(enabled)queue();
  };
  seek.current=move;
  reveal.current=link=>{
   // Full-bleed scrollports have intentional endpoint gutters. Keyboard Home
   // and End should reveal the true first/last resting positions, not crop padding.
   if(link===el.firstElementChild){move(0);return}
   if(link===el.lastElementChild){move(maximum());return}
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
   // The browser can clamp scrollLeft during responsive reflow; do not treat that as user input.
   applied=el.scrollLeft;maxScroll=Math.max(0,el.scrollWidth-el.clientWidth);
   const height=surface.offsetHeight,available=window.innerHeight-inset-12;
   enabled=!mq.matches&&maximum()>0&&height<=available;
   if(enabled){
    top=Math.round(inset+Math.max(0,(available-height)/2));
    // Preserve every checkpoint while reducing the vertical travel to a compact proportion.
    travel=Math.ceil(Math.min(maximum()*.38,innerHeight*2.15));
    startY=window.scrollY+track.getBoundingClientRect().top-top;
    const pinTop=top+'px',pinHeight=height+travel+'px';
    if(track.style.getPropertyValue('--pin-top')!==pinTop)track.style.setProperty('--pin-top',pinTop);
    if(track.style.getPropertyValue('--pin-height')!==pinHeight)track.style.setProperty('--pin-height',pinHeight);
    if(track.dataset.pinned!=='true')track.dataset.pinned='true';
   }else{
    delete track.dataset.pinned;track.style.removeProperty('--pin-top');track.style.removeProperty('--pin-height');
    cancelAnimationFrame(frame);frame=0;
   }
   queue();
  };
  // Native horizontal trackpad/swipe and browser focus scrolls can still seek the same timeline.
  const railScroll=()=>{
   if(enabled&&Math.abs(el.scrollLeft-applied)>2){
    const y=window.scrollY-start();
    if(y>=-2&&y<=travel+2){move(el.scrollLeft);return;}
   }
  };
  const resize=new ResizeObserver(measure);resize.observe(surface);resize.observe(el);resize.observe(document.body);
  for(const nav of document.querySelectorAll<HTMLElement>('.top,.chapter-nav'))resize.observe(nav);
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
  el.addEventListener('scroll',railScroll,{passive:true});mq.addEventListener('change',measure);measure();
  return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);el.removeEventListener('scroll',railScroll);mq.removeEventListener('change',measure);delete track.dataset.pinned;track.style.removeProperty('--pin-top');track.style.removeProperty('--pin-height');seek.current=()=>{};reveal.current=()=>{}};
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
