'use client';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {useEffect,useRef} from 'react';
import {clamp,ease} from './geometry';
import {installHeroScroll} from './hero-scroll';
import {createLiquid,liquidPath,settledLiquid,stepLiquid} from './liquid-geometry';

function Title({decorative=false}:{decorative?:boolean}){
 const words=['Catalog','Engineering'].map((word,line)=><span key={word} className="signature-word" data-word={word}>{[...word].map((letter,i)=>{
  // Two coherent word waves converge from opposite vertical directions. The
  // small center-out stagger is identical in both liquid typography layers.
  const distance=i-(word.length-1)/2;
  const direction=line===0?-1:1;
  const delay=80+line*180+Math.round(Math.abs(distance)*112);
  return <b key={i} className="signature-letter" style={{
   '--letter-delay':delay+'ms',
   '--letter-lift':direction*(.48+Math.abs(distance)*.028)+'em',
   '--letter-turn':distance*1.45+'deg',
   '--letter-drift':distance*.055+'em',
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
  let state=createLiquid(),width=0,height=0,tx=0,ty=0,target=0,frame=0,last=0,visible=true,inside=false,touchUntil=0,initialized=false,docTop=0,docLeft=0,travel=-1,titleProgress=-1,paintedPath='',scrollFrame=0;
  let disposeScroll:(()=>void)|undefined;let measuredViewport=0;
  const paint=()=>{
   const d=liquidPath(state);if(d!==paintedPath){paintedPath=d;mask.style.clipPath='path("'+d+'")';outline.setAttribute('d',d);highlight.setAttribute('d',d)}
   const radius=state.radius.value.toFixed(1),center=state.x.value.toFixed(1)+','+state.y.value.toFixed(1),liquid=state.radius.value>.65?'open':'closed';
   if(el.dataset.radius!==radius)el.dataset.radius=radius;
   if(el.dataset.center!==center)el.dataset.center=center;
   if(el.dataset.liquid!==liquid)el.dataset.liquid=liquid;
  };
  const scroll=()=>{
   const p=clamp((window.scrollY-docTop)/Math.max(1,height));
   // Use the same native scroll frame for both material and typography; no second GSAP scrub.
   const title=reduced.matches?0:clamp((window.scrollY-docTop)/Math.max(1,height-innerHeight*.2));
   if(title!==titleProgress){titleProgress=title;el.style.setProperty('--title-progress',String(title));if(!disposeScroll)el.style.setProperty('--title-progress-local',String(title))}
   const q=reduced.matches?0:ease(p);
   if(q!==travel){travel=q;el.style.setProperty('--hero-travel',String(q));if(!disposeScroll)el.style.setProperty('--hero-travel-local',String(q))}
   if(p>.85&&!coarse.matches){inside=false;touchUntil=0;target=0}
  };
  const radius=()=>Math.min(height*.41,width*.36,440);
  const staticView=()=>{
   state=settledLiquid(width*.65,height*.49,Math.min(height*.36,width*.39,430));
   el.dataset.mode=reduced.matches?'reduced':'touch';paint();
  };
  const stop=()=>{cancelMotionFrame(frame);frame=0;last=0};
  const schedule=()=>{if(!frame&&visible&&!document.hidden&&!reduced.matches)frame=requestMotionFrame(tick)};
  function tick(now:number){
   frame=0;if(!visible||document.hidden||reduced.matches){last=0;return}
   const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
   if(touchUntil&&now>touchUntil){touchUntil=0;target=radius()*.78;tx=width*.65;ty=height*.49}
   stepLiquid(state,tx,ty,target,dt);
   // Once the aperture is visually closed, there is no reason to keep simulating its hidden edge.
   if(target===0&&!touchUntil&&state.radius.value<.65){state=createLiquid(tx,ty);initialized=false;paint();last=0;return}
   paint();
   if(Math.abs(state.radius.value-target)>.15||Math.abs(state.radius.velocity)>.3||Math.hypot(state.x.value-tx,state.y.value-ty)>.3||Math.hypot(state.x.velocity,state.y.velocity)>.3||state.energy>.006||touchUntil||state.nodes.some(n=>Math.abs(n.velocity)>.008))schedule();
   else{last=0;if(target===0){state.radius.value=0;paint()}else{state.radius.value=target;state.x.value=tx;state.y.value=ty;paint()}}
  }
  const measure=()=>{
   const rect=el.getBoundingClientRect();measuredViewport=innerHeight;width=rect.width;height=rect.height;docTop=rect.top+window.scrollY;docLeft=rect.left+window.scrollX;
   stop();inside=false;touchUntil=0;target=0;initialized=false;
   disposeScroll?.();disposeScroll=undefined;
   el.style.removeProperty('--hero-travel-local');el.style.removeProperty('--title-progress-local');
   if(!reduced.matches)disposeScroll=installHeroScroll(el,docTop,height,innerHeight);
   el.dataset.heroScroll=disposeScroll?'native':'fallback';travel=titleProgress=-1;scroll();
   if(reduced.matches||coarse.matches){staticView();tx=state.x.value;ty=state.y.value;target=state.radius.value;initialized=true}
   else{el.dataset.mode='pointer';state=createLiquid(width*.5,height*.5);paint()}
  };
  const move=(event:PointerEvent)=>{
   if(reduced.matches||event.pointerType==='touch'||!visible)return;
   tx=event.clientX+window.scrollX-docLeft;ty=event.clientY+window.scrollY-docTop;
   if(!initialized){state=createLiquid(tx,ty);initialized=true}
   inside=true;target=radius();if(el.dataset.mode!=='pointer')el.dataset.mode='pointer';schedule();
  };
  const leave=()=>{if(!inside)return;inside=false;target=0;schedule()};
  const tap=(event:PointerEvent)=>{
   if(event.pointerType!=='touch'||reduced.matches)return;
   tx=event.clientX+window.scrollX-docLeft;ty=event.clientY+window.scrollY-docTop;
   target=radius();touchUntil=performance.now()+1300;el.dataset.mode='touch';schedule();
  };
  const onScroll=()=>{if(!visible&&travel===1&&titleProgress===1)return;if(!scrollFrame)scrollFrame=requestMotionFrame(()=>{scrollFrame=0;scroll();if(!inside&&!coarse.matches&&state.radius.value>.65){target=0;schedule()}})};
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;if(!visible){stop();inside=false;touchUntil=0;target=0;if(!coarse.matches&&!reduced.matches){state=createLiquid(tx,ty);initialized=false;paint()}}else if(coarse.matches||reduced.matches)measure();else scroll()});
  // Ignore the mandatory initial ResizeObserver notification when geometry is unchanged.
  // It must not cancel the first pointer event after hydration.
  const sizeObserver=new ResizeObserver(()=>{const rect=el.getBoundingClientRect();if(Math.abs(rect.width-width)>.1||Math.abs(rect.height-height)>.1||measuredViewport!==innerHeight)measure()});
  el.addEventListener('pointerenter',move,{passive:true});el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',leave,{passive:true});el.addEventListener('pointerdown',tap,{passive:true});
  window.addEventListener('scroll',onScroll,{passive:true});reduced.addEventListener('change',measure);coarse.addEventListener('change',measure);
  const visibility=()=>{if(document.hidden){stop();inside=false;touchUntil=0;target=0}else if(visible)measure()};
  // The cinematic track is CSS-only; its temporary layer hints are released
  // on completion, cancellation, or reduced-motion preference changes.
  const openingDone=(event:AnimationEvent)=>{if(event.animationName==='opening-type'&&event.target instanceof Element&&event.target.matches('.signature-primary .signature-type'))delete el.dataset.opening};
  const openingPreference=()=>{if(reduced.matches)delete el.dataset.opening};
  el.addEventListener('animationend',openingDone);el.addEventListener('animationcancel',openingDone);
  reduced.addEventListener('change',openingPreference);openingPreference();
  document.addEventListener('visibilitychange',visibility);observer.observe(el);sizeObserver.observe(el);measure();
  return()=>{stop();disposeScroll?.();cancelMotionFrame(scrollFrame);el.removeEventListener('animationend',openingDone);el.removeEventListener('animationcancel',openingDone);reduced.removeEventListener('change',openingPreference);observer.disconnect();sizeObserver.disconnect();el.removeEventListener('pointerenter',move);el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointerdown',tap);window.removeEventListener('scroll',onScroll);reduced.removeEventListener('change',measure);coarse.removeEventListener('change',measure);document.removeEventListener('visibilitychange',visibility)};
 },[]);
 return <section className="signature-hero" data-opening="true" ref={root} aria-labelledby="home-title">
  <div className="signature-layer signature-primary"><div className="signature-art signature-wave" aria-hidden="true"/><Title/></div>
  <div className="signature-layer signature-secondary" ref={layer} aria-hidden="true"><div className="signature-art signature-catalog"/><Title decorative/></div>
  <svg className="signature-edge" aria-hidden="true" focusable="false"><path ref={edge} d="M0 0Z" className="liquid-rim-shadow"/><path ref={rim} d="M0 0Z" className="liquid-rim-light"/></svg>
 </section>
}
