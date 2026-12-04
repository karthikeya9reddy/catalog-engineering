'use client';
import {useEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import Image from 'next/image';
import Link from '../DocumentLink';

// Two unique, original editorial photographs per workflow stage.
const steps=[
 {name:'Import',detail:'Source file → immutable snapshot',photos:['/editorial/workflow-import.webp','/editorial/inspect.webp']},
 {name:'Match',detail:'Verified identifier → baseline variant',photos:['/editorial/workflow-match.webp','/editorial/duplicate.webp']},
 {name:'Compare',detail:'20.00 → 23.00 USD',photos:['/editorial/workflow-compare.webp','/editorial/compare.webp']},
 {name:'Guard',detail:'15% example increase → review',photos:['/editorial/workflow-guard.webp','/editorial/validate.webp']},
 {name:'Review',detail:'Generic staging → not Shopify import',photos:['/editorial/workflow-review.webp','/hero/catalog.webp']},
];
const last=steps.length-1;

/** Real document geometry, no pin, artificial track, custom scroll engine or per-frame layout. */
export default function WorkflowScene(){
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0),selected=useRef(0);
 const drive=useRef<(n:number)=>void>(()=>{});
 useEffect(()=>{
  const el=section.current,art=stage.current;if(!el||!art)return;
  const rows=[...art.querySelectorAll<HTMLElement>('.workflow-row')];
  const pairs=rows.map(row=>[...row.querySelectorAll<HTMLElement>('.workflow-band')]);
  const mm=gsap.matchMedia();
  mm.add({animate:'(prefers-reduced-motion: no-preference)',still:'(prefers-reduced-motion: reduce)'},ctx=>{
   const animated=!!ctx.conditions?.animate;let centers:number[]=[],frame=0,current=-1,visible=false;
   let pointerX=NaN,pointerY=NaN;
   if(animated)el.dataset.reel='active';
   const select=(n:number,direction=1,instant=false)=>{
    if(n===current)return;
    const prior=current;current=n;selected.current=n;setActive(n);
    if(!animated)return;
    const hide=(pair:HTMLElement[],snap:boolean)=>pair.forEach((photo,side)=>{
     gsap.killTweensOf(photo);
     const vars={autoAlpha:0,rotationX:direction*88,rotationZ:side===0?-7:7,y:direction*18,scale:.96};
     if(snap)gsap.set(photo,vars);else gsap.to(photo,{...vars,duration:.25,ease:'power2.in',overwrite:true});
    });
    if(prior>=0)hide(pairs[prior],instant);
    for(let i=0;i<pairs.length;i++)if(i!==n&&i!==prior)hide(pairs[i],true);
    pairs[n].forEach((photo,side)=>{
     gsap.killTweensOf(photo);const tilt=side===0?-7:7;
     if(instant)gsap.set(photo,{autoAlpha:1,rotationX:0,rotationZ:tilt,y:0,scale:1});
     else gsap.fromTo(photo,{autoAlpha:0,rotationX:-direction*86,rotationZ:tilt,y:-direction*18,scale:.96},{autoAlpha:1,rotationX:0,rotationZ:tilt,y:0,scale:1,duration:.42,delay:side*.035,ease:'power3.out',overwrite:true});
    });
   };
   function update(){frame=0;if(!centers.length||!animated||!visible)return;const line=window.scrollY+innerHeight*.48;let nearest=0;for(let i=1;i<centers.length;i++)if(Math.abs(centers[i]-line)<Math.abs(centers[nearest]-line))nearest=i;select(nearest,nearest>=current?1:-1,current<0)}
   const queue=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(update)};
   // Select on real fine-pointer movement, never on a stationary cursor's synthetic
   // enter events while the document scrolls. Scrolling always retains control.
   const hover=(event:PointerEvent)=>{
    if(!animated||!visible||event.pointerType!=='mouse'||document.hidden)return;
    if(event.clientX===pointerX&&event.clientY===pointerY)return;
    pointerX=event.clientX;pointerY=event.clientY;
    if(!(event.target instanceof Element)||!event.target.closest('.workflow-label'))return;
    const row=event.target.closest<HTMLElement>('.workflow-row');
    if(!row||!art.contains(row))return;
    const n=rows.indexOf(row);if(n<0)return;
    cancelAnimationFrame(frame);frame=0;select(n,n>=current?1:-1);
   };
   const leave=()=>{pointerX=pointerY=NaN;queue()};
   const measure=()=>{centers=rows.map(row=>{const r=row.getBoundingClientRect();return r.top+scrollY+r.height/2});queue()};
   const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){measure();queue()}else{cancelAnimationFrame(frame);frame=0}},{rootMargin:'100px'});
   const resize=new ResizeObserver(measure);resize.observe(art);resize.observe(document.body);
   drive.current=n=>{select(n,n>=current?1:-1,true);if(centers[n]!==undefined)window.scrollTo({top:centers[n]-innerHeight*.48,behavior:'instant'})};
   select(selected.current,1,true);io.observe(art);measure();
   if(animated){window.addEventListener('scroll',queue,{passive:true});art.addEventListener('pointermove',hover,{passive:true});art.addEventListener('pointerleave',leave,{passive:true})}window.addEventListener('resize',measure,{passive:true});
   return()=>{cancelAnimationFrame(frame);io.disconnect();resize.disconnect();window.removeEventListener('scroll',queue);art.removeEventListener('pointermove',hover);art.removeEventListener('pointerleave',leave);window.removeEventListener('resize',measure);gsap.killTweensOf(pairs.flat());gsap.set(pairs.flat(),{clearProps:'transform,opacity,visibility'});delete el.dataset.reel;drive.current=()=>{}};
  },el);
  return()=>mm.revert();
 },[]);
 return <section className="workflow-chapter" id="method" ref={section} aria-label="Sample catalog workflow">
  <div className="workflow-layout"><div className="workflow-stage" ref={stage} role="group" tabIndex={0} aria-label="Workflow photographs" aria-describedby="workflow-keyboard-help" onKeyDown={e=>{
   if(e.target!==e.currentTarget)return;const n=e.key==='ArrowRight'||e.key==='ArrowDown'?Math.min(last,selected.current+1):e.key==='ArrowLeft'||e.key==='ArrowUp'?Math.max(0,selected.current-1):e.key==='Home'?0:e.key==='End'?last:null;
   if(n!==null){e.preventDefault();drive.current(n)}
  }}><div className="workflow-reel" aria-hidden="true">{steps.map((step,i)=><div className="workflow-row" key={step.name} data-stage={i} data-current={i===active}>
   <span className="workflow-label">{step.name}</span>
   {step.photos.map((photo,side)=><div className={'workflow-band workflow-band-'+side} key={photo}><div className="workflow-tile"><Image className="workflow-photo" src={photo} alt="" width={360} height={250} loading="lazy" decoding="async"/></div></div>)}
  </div>)}</div><span className="visually-hidden" id="workflow-keyboard-help">Scroll or move your pointer over a word to explore the five sample stages. Use arrow keys, Home and End to select a stage.</span><p className="workflow-detail visually-hidden" aria-live="polite">{steps[active].detail}</p></div></div>
  <div className="workflow-actions"><div className="workflow-fields" aria-label="Illustrative data field objects">{['SKU','GTIN','COST'].map(s=><button className="momentum-chip" key={s} type="button" onClick={e=>e.currentTarget.classList.toggle('chip-activated')} aria-label={'Nudge '+s+' data field'}>{s}<span aria-hidden="true">↗</span></button>)}</div><Link className="button workflow-studio-link" href="/studio/">Open Studio <span className="arrow-ne">↗</span></Link></div>
 </section>
}
