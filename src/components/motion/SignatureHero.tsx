'use client';
import {useEffect,useRef} from 'react';
import {clamp,ease} from './geometry';
import {createLiquid,liquidPath,settledLiquid,stepLiquid} from './liquid-geometry';

function Title({decorative=false}:{decorative?:boolean}){
 const words=['Catalog','Engineering'].map((word,line)=><span key={word} className="signature-word" data-word={word}>{[...word].map((letter,i)=>{
  // A center-out arrival, alternating vertical approaches. Both visual layers
  // use the same immutable parameters so the liquid edge never splits a glyph.
  const distance=i-(word.length-1)/2;
  const direction=(i+line)%2===0?1:-1;
  const delay=160+line*350+Math.round(Math.abs(distance)*125);
  return <b key={i} className="signature-letter" style={{
   '--letter-delay':delay+'ms',
   '--letter-lift':direction*(.82+Math.abs(distance)*.055)+'em',
   '--letter-turn':direction*(12+Math.abs(distance)*1.6)+'deg',
   '--letter-drift':distance*.065+'em',
  } as React.CSSProperties}>{letter}</b>
 })}</span>);
 return decorative?<div className="signature-type" aria-hidden="true">{words}</div>:<h1 id="home-title" className="signature-type" aria-label="Catalog Engineering">{words}</h1>;
}
export default function SignatureHero(){
 const root=useRef<HTMLElement>(null),layer=useRef<HTMLDivElement>(null),edge=useRef<SVGPathElement>(null),rim=useRef<SVGPathElement>(null);
 useEffect(()=>{
  const el=root.current,mask=layer.current,outline=edge.current,highlight=rim.current;
  if(!el||!mask||!outline||!highlight)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(hover: none), (pointer: coarse)');
  let state=createLiquid(),width=0,height=0,tx=0,ty=0,target=0,frame=0,last=0,visible=true,inside=false,touchUntil=0,initialized=false,docTop=0,travel=-1,paintedPath='';
  const paint=()=>{
   const d=liquidPath(state);if(d===paintedPath)return;paintedPath=d;mask.style.clipPath='path("'+d+'")';outline.setAttribute('d',d);highlight.setAttribute('d',d);
   el.dataset.radius=state.radius.value.toFixed(1);
   el.dataset.center=state.x.value.toFixed(1)+','+state.y.value.toFixed(1);
   el.dataset.liquid=state.radius.value>.65?'open':'closed';
  };
  const scroll=()=>{
   const p=clamp((window.scrollY-docTop)/Math.max(1,height));
   const q=reduced.matches?0:ease(p);
   if(q!==travel){travel=q;el.style.setProperty('--hero-travel',String(q))}
   if(p>.85){inside=false;target=0}
  };
  const radius=()=>Math.min(height*.41,width*.36,440);
  const staticView=()=>{
   state=settledLiquid(width*.65,height*.49,Math.min(height*.36,width*.39,430));
   el.dataset.mode=reduced.matches?'reduced':'touch';paint();
  };
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0};
  const schedule=()=>{if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)};
  function tick(now:number){
   frame=0;if(!visible||document.hidden||reduced.matches){last=0;return}
   const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
   if(touchUntil&&now>touchUntil){touchUntil=0;target=radius()*.78;tx=width*.65;ty=height*.49}
   stepLiquid(state,tx,ty,target,dt);paint();
   if(Math.abs(state.radius.value-target)>.15||Math.abs(state.radius.velocity)>.3||Math.hypot(state.x.value-tx,state.y.value-ty)>.3||Math.hypot(state.x.velocity,state.y.velocity)>.3||state.energy>.006||touchUntil||state.nodes.some(n=>Math.abs(n.velocity)>.008))schedule();
   else{last=0;if(target===0){state.radius.value=0;paint()}}
  }
  const measure=()=>{
   const rect=el.getBoundingClientRect();width=rect.width;height=rect.height;docTop=rect.top+window.scrollY;
   stop();inside=false;touchUntil=0;target=0;initialized=false;scroll();
   if(reduced.matches||coarse.matches){staticView();tx=state.x.value;ty=state.y.value;target=state.radius.value;initialized=true}
   else{el.dataset.mode='pointer';state=createLiquid(width*.5,height*.5);paint()}
  };
  const move=(event:PointerEvent)=>{
   if(reduced.matches||event.pointerType==='touch'||!visible)return;
   const rect=el.getBoundingClientRect();tx=event.clientX-rect.left;ty=event.clientY-rect.top;
   if(!initialized||state.radius.value<1){state=createLiquid(tx,ty);initialized=true}
   inside=true;target=radius();el.dataset.mode='pointer';schedule();
  };
  const leave=()=>{if(!inside)return;inside=false;target=0;schedule()};
  const tap=(event:PointerEvent)=>{
   if(event.pointerType!=='touch'||reduced.matches)return;
   const rect=el.getBoundingClientRect();tx=event.clientX-rect.left;ty=event.clientY-rect.top;
   target=radius();touchUntil=performance.now()+1300;el.dataset.mode='touch';schedule();
  };
  const onScroll=()=>{if(!visible&&travel===1)return;scroll();if(!inside&&!coarse.matches&&state.radius.value>.65){target=0;schedule()}};
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;if(!visible){stop();inside=false;target=0;if(!coarse.matches&&!reduced.matches){state.radius.value=0;paint()}}else if(coarse.matches||reduced.matches)measure();else scroll()});
  const sizeObserver=new ResizeObserver(measure);
  el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave,{passive:true});el.addEventListener('pointerdown',tap,{passive:true});
  window.addEventListener('scroll',onScroll,{passive:true});reduced.addEventListener('change',measure);coarse.addEventListener('change',measure);
  const visibility=()=>{if(document.hidden){stop();inside=false;target=0}else if(visible)measure()};
  document.addEventListener('visibilitychange',visibility);observer.observe(el);sizeObserver.observe(el);measure();
  return()=>{stop();observer.disconnect();sizeObserver.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointerdown',tap);window.removeEventListener('scroll',onScroll);reduced.removeEventListener('change',measure);coarse.removeEventListener('change',measure);document.removeEventListener('visibilitychange',visibility)};
 },[]);
 return <section className="signature-hero" ref={root} aria-labelledby="home-title">
  <div className="signature-layer signature-primary"><div className="signature-art signature-wave" aria-hidden="true"/><Title/></div>
  <div className="signature-layer signature-secondary" ref={layer} aria-hidden="true"><div className="signature-art signature-catalog"/><Title decorative/></div>
  <svg className="signature-edge" aria-hidden="true" focusable="false"><path ref={edge} d="M0 0Z" className="liquid-rim-shadow"/><path ref={rim} d="M0 0Z" className="liquid-rim-light"/></svg>
 </section>
}
