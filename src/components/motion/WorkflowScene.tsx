'use client';
import {useEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';
import Image from 'next/image';
import Link from '../DocumentLink';
import {clamp,ease} from './geometry';

// Each frame is an original, individually composed catalog-themed artwork.
const steps=[
 {name:'Import',detail:'Source file → immutable snapshot',photos:['workflow-import','01','02','03','04','25','24','31']},
 {name:'Match',detail:'Verified identifier → baseline variant',photos:['workflow-match','duplicate','05','06','07','08','09','29']},
 {name:'Compare',detail:'20.00 → 23.00 USD',photos:['compare','workflow-compare','10','11','12','13','14','20']},
 {name:'Guard',detail:'15% example increase → review',photos:['workflow-guard','validate','inspect','15','16','17','18','21']},
 {name:'Review',detail:'Generic staging → not Shopify import',photos:['workflow-review','19','22','23','26','27','28','30']},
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
   let spacing=84,spread=0,previous=-1;
   const measure=()=>{spacing=clamp(art.clientHeight*.135,60,104);spread=clamp(art.clientWidth*.09,36,180);previous=-1;paint()};
   const move=(node:HTMLElement,x:number,y:number,scale=1)=>{
    node.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${scale.toFixed(4)})`;
   };
   const hidden=new Set<HTMLElement>();
   function paint(){
    const p=state.position;if(p===previous)return;previous=p;
    const chapter=Math.round(p);
    for(let i=0;i<entries.length;i++){
     const {row,label,bands}=entries[i],d=i-p,dist=Math.abs(d);
     move(row,0,d*spacing);
     // Labels stay on a continuous vertical reel; the color never flashes at a breakpoint.
     const emphasis=ease(1-dist);
     label.style.opacity=(.11+.89*emphasis).toFixed(3);
     const alpha=ease(1-dist);
     for(const [side,band] of bands.entries()){
      if(dist>=1){
       if(!hidden.has(band.el)){band.el.style.opacity='0';band.el.style.visibility='hidden';hidden.add(band.el)}
       continue;
      }
      if(hidden.delete(band.el)||band.el.style.visibility!=='visible')band.el.style.visibility='visible';
      const sign=side===0?-1:1;
      // The belt moves sideways continuously. The outer frames are phase-delayed
      // relative to the inner frames, creating a traveling diagonal wave.
      move(band.el,sign*spread*(.28*dist)+d*spread*.38,0);
      band.el.style.opacity=alpha.toFixed(3);
      for(const [j,tile] of band.tiles.entries()){
       const outward=side===0?3-j:j;
       const phase=outward/3;
       const wave=ease(dist)*(1-ease(dist));
       const y=Math.sign(d)*wave*spacing*(.2+phase*2.5);
       move(tile,sign*phase*spread*wave*.42,y,1-wave*(.1+phase*.4));
      }
     }
    }
    select(chapter);
   }
   const tween=gsap.to(state,{position:last,ease:'none',onUpdate:paint,scrollTrigger:{
    trigger:el,start:'top 8%',end:'bottom 92%',scrub:.26,invalidateOnRefresh:true,onRefresh:measure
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
       <Image className="workflow-photo" src={/^\d+$/.test(photo)?'/editorial/reel-v2/frame-'+photo+'.webp':'/editorial/'+photo+'.webp'} alt="" width={360} height={280} loading="lazy" decoding="async"/>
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
