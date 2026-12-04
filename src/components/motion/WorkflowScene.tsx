'use client';
import {useEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';
import Image from 'next/image';
import Link from '../DocumentLink';
import {clamp,ease} from './geometry';

// All images are local, illustrative photographs. Alternate wide and portrait
// crops are art-directed from the existing catalog photo collection.
const steps=[
 {name:'Import',detail:'Source file → immutable snapshot',photos:['inspect','guard-detail','workflow-import','duplicate','import-wide','workflow-review','label-detail','match-portrait']},
 {name:'Match',detail:'Verified identifier → baseline variant',photos:['import-detail','match-detail','workflow-match','validate','duplicate-detail','workflow-guard','review-wide','inspect-detail']},
 {name:'Compare',detail:'20.00 → 23.00 USD',photos:['compare','match-wide','workflow-compare','inspect','compare-wide','workflow-review','guard-portrait','import-portrait']},
 {name:'Guard',detail:'15% example increase → review',photos:['validate','compare-detail','workflow-guard','workflow-match','guard-wide','quote-detail','review-portrait','duplicate']},
 {name:'Review',detail:'Generic staging → not Shopify import',photos:['compare-portrait','review-detail','workflow-review','workflow-guard','proof-detail','inspect','workflow-import','duplicate-detail']},
];
const last=steps.length-1;

export default function WorkflowScene(){
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0),selected=useRef(0);
 const drive=useRef<(n:number)=>void>(()=>{});
 useEffect(()=>{
  const el=section.current,art=stage.current;if(!el||!art)return;
  gsap.registerPlugin(ScrollTrigger);
  const rows=[...art.querySelectorAll<HTMLElement>('.workflow-row')];
  const mm=gsap.matchMedia();
  const select=(i:number)=>{if(selected.current!==i){selected.current=i;setActive(i)}};
  mm.add({animate:'(prefers-reduced-motion: no-preference)',still:'(prefers-reduced-motion: reduce)'},ctx=>{
   if(!ctx.conditions?.animate){drive.current=select;return}
   el.dataset.reel='active';
   const state={position:0};
   const entries=rows.map(row=>{
    const label=row.querySelector<HTMLElement>('.workflow-label')!;
    const bands=[...row.querySelectorAll<HTMLElement>('.workflow-band')];
    return {row,label,bands:bands.map(b=>({el:b,tiles:[...b.querySelectorAll<HTMLElement>('.workflow-tile')]}))};
   });
   let spacing=80,spread=0,previous=-1;
   const measure=()=>{spacing=clamp(art.clientHeight*.145,65,115);spread=clamp(art.clientWidth*.17,70,270);previous=-1;paint()};
   function paint(){
    const p=state.position;if(p===previous)return;previous=p;
    const chapter=Math.round(p);
    for(let i=0;i<entries.length;i++){
     const {row,label,bands}=entries[i],d=i-p,dist=Math.abs(d);
     row.style.transform=`translate3d(0,${d*spacing}px,0)`;
     label.style.opacity=String(.24+.76*ease(1-dist));
     label.style.transform=`scale(${1-.11*clamp(dist)})`;
     // The outgoing and incoming strips briefly coexist. Each side travels
     // horizontally and each frame follows a different phase of the same wave.
     const alpha=ease(1-dist);
     for(const [side,band] of bands.entries()){
      const sign=side===0?-1:1;
      band.el.style.transform=`translate3d(${sign*(dist*spread*.86)+d*spread*.46}px,0,0)`;
      band.el.style.opacity=String(alpha);band.el.style.visibility=alpha<.002?'hidden':'visible';
      if(alpha<.002)continue;
      for(const [j,tile] of band.tiles.entries()){
       const phase=j*.42+side*.24;
       const wave=Math.sin(d*Math.PI+phase)*Math.sin(Math.PI*clamp(dist))*spacing*.58;
       tile.style.transform=`translate3d(0,${wave}px,0) rotate(${wave*.045}deg) scale(${1-.12*clamp(dist)})`;
      }
     }
    }
    select(chapter);
   }
   const tween=gsap.to(state,{position:last,ease:'none',onUpdate:paint,scrollTrigger:{
    trigger:el,start:'top 8%',end:'bottom 92%',scrub:.42,invalidateOnRefresh:true,onRefresh:measure
   }});
   measure();
   drive.current=(n)=>{
    const t=tween.scrollTrigger;if(!t)return;
    window.scrollTo({top:t.start+(t.end-t.start)*n/last,behavior:'instant'});
    ScrollTrigger.update();t.getTween()?.progress(1);tween.progress(n/last);paint();
   };
   return()=>{
    delete el.dataset.reel;
    for(const {row,label,bands} of entries){
     gsap.set([row,label,...bands.flatMap(b=>[b.el,...b.tiles])],{clearProps:'transform,opacity,visibility'});
    }
    drive.current=select;
   };
  },el);
  return()=>{mm.revert();drive.current=()=>{}};
 },[]);
 return <section className="workflow-chapter" id="method" ref={section} aria-label="Sample catalog workflow">
  <div className="workflow-layout">
   <div className="workflow-stage" ref={stage} role="group" tabIndex={0} aria-label="Workflow photographs" aria-describedby="workflow-keyboard-help" onKeyDown={e=>{
    if(e.target!==e.currentTarget)return;
    const n=e.key==='ArrowRight'||e.key==='ArrowDown'?Math.min(last,selected.current+1):e.key==='ArrowLeft'||e.key==='ArrowUp'?Math.max(0,selected.current-1):e.key==='Home'?0:e.key==='End'?last:null;
    if(n!==null){e.preventDefault();drive.current(n)}
   }}>
    <div className="workflow-reel" aria-hidden="true">
     {steps.map((step,i)=><div className="workflow-row" key={step.name} data-stage={i} data-current={i===active}>
      {[0,1].map(side=><div className={'workflow-band workflow-band-'+side} key={side}>{step.photos.slice(side*4,side*4+4).map((photo,j)=><div className="workflow-tile" data-shape={(i+j+side)%3} key={photo}>
       <Image className="workflow-photo" src={photo.endsWith('-detail')||photo.endsWith('-wide')||photo.endsWith('-portrait')?'/editorial/reel/'+photo+'.webp':'/editorial/'+photo+'.webp'} alt="" width={360} height={280} loading="lazy" decoding="async"/>
      </div>)}</div>)}
      <span className="workflow-label">{step.name}</span>
     </div>)}
    </div>
    <span className="visually-hidden" id="workflow-keyboard-help">Scroll to explore the five sample stages. Use arrow keys, Home and End to select a stage.</span>
    <p className="workflow-detail visually-hidden" aria-live="polite">{steps[active].detail}</p>
   </div>
  </div>
   <div className="workflow-actions"><div className="workflow-fields" aria-label="Illustrative data field objects">{['SKU','GTIN','COST'].map(s=><button className="momentum-chip" key={s} type="button" onClick={e=>e.currentTarget.classList.toggle('chip-activated')} aria-label={'Nudge '+s+' data field'}>{s}<span aria-hidden="true">↗</span></button>)}</div><Link className="button workflow-studio-link" href="/studio/">Open Studio <span className="arrow-ne">↗</span></Link></div>
 </section>
}
