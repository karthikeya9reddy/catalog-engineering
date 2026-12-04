'use client';
import {useEffect,useRef,useState} from 'react';
import Link from '../DocumentLink';
import Image from 'next/image';
import {clamp,ease,sceneProgress} from './geometry';
const steps=[
 {n:'01',name:'Import',desc:'Inspect supplier files.',tag:'CSV / XLSX',detail:'Source file → immutable snapshot'},
 {n:'02',name:'Match',desc:'Match product identities.',tag:'SKU / GTIN',detail:'Verified identifier → baseline variant'},
 {n:'03',name:'Compare',desc:'Compare costs.',tag:'BEFORE / AFTER',detail:'20.00 → 23.00 USD'},
 {n:'04',name:'Guard',desc:'Check policies.',tag:'POLICY',detail:'15% example increase → review'},
 {n:'05',name:'Review',desc:'Review changes.',tag:'STAGING',detail:'Generic staging → not Shopify import'},
];

// Only the nearest photo plane has visible text; adjacent photos provide spatial depth.
export default function WorkflowScene(){
 const section=useRef<HTMLElement>(null),scene=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);const controls=useRef<HTMLDivElement>(null);const drive=useRef<(n:number)=>void>(()=>{});
 useEffect(()=>{
 const el=section.current,art=scene.current;if(!el||!art)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),nodes=[...art.querySelectorAll<HTMLElement>('.tunnel-panel')],cursors=[...art.querySelectorAll<HTMLElement>('.build-cursor')],tokens=[...art.querySelectorAll<HTMLElement>('.momentum-chip')];
 let visible=false,frame=0,prev=0,p=0,goal=0,velocity=0,previous=0,selected=-1,front=-1,paused=false,needsRead=false,paintedP=NaN,paintedVelocity=NaN,geometryTop=0,geometryHeight=1;
 const springs=tokens.map(()=>({x:0,y:0,vx:0,vy:0,spin:0,vs:0,dirty:false}));
 const measure=()=>{const r=el.getBoundingClientRect();geometryTop=r.top+window.scrollY;geometryHeight=r.height;read()};
 function request(){if(!frame&&visible&&!document.hidden&&!mq.matches)frame=requestAnimationFrame(draw)}
 function read(){if(!visible||mq.matches)return;needsRead=true;request()}
 function draw(t:number){
  frame=0;const dt=prev?Math.min(50,t-prev):16.667;prev=t;
  if(needsRead){needsRead=false;const next=sceneProgress(geometryTop-window.scrollY,geometryHeight,innerHeight);velocity=clamp((next-previous)*20,-1,1);if(Math.abs(next-previous)>.003)paused=false;previous=next;if(!paused)goal=clamp((next-.12)/.76)}
  p+=(goal-p)*(1-Math.exp(-dt/105));velocity*=Math.exp(-dt/110);
  if(Math.abs(p-goal)<.0006)p=goal;if(Math.abs(velocity)<.008)velocity=0;
  const chapter=Math.min(4,Math.round(p*4)),changed=chapter!==front;
  if(!paused&&chapter!==selected){selected=chapter;setActive(chapter)}
  // Transform only nearby planes. Do not rewrite attributes or z-order per frame.
  if(p!==paintedP||velocity!==paintedVelocity){
   for(let i=0;i<nodes.length;i++){
    const d=i-p*4,near=Math.abs(d)<1.65;
    if(nodes[i].dataset.near!==String(near))nodes[i].dataset.near=String(near);
    if(changed){nodes[i].dataset.front=String(i===chapter);nodes[i].style.zIndex=String(100-Math.abs(i-chapter)*10)}
    if(!near)continue;
    const depth=Math.abs(d),z=-depth*220,x=d*83;
    nodes[i].style.transform=`translate3d(${x.toFixed(2)}px,${(depth*12).toFixed(2)}px,${z.toFixed(2)}px) rotateY(${(-d*15).toFixed(2)}deg) scale(${(1-Math.min(.06,Math.abs(velocity)*.06)).toFixed(4)})`;
    nodes[i].style.opacity=String(clamp(1-depth*.29,.12,1));
   }
   front=chapter;
   art!.style.setProperty('--warp',Math.abs(velocity).toFixed(3));art!.style.setProperty('--camera',p.toFixed(4));art!.style.setProperty('--pitch',(-velocity*6).toFixed(2)+'deg');
   cursors.forEach((cursor,i)=>{const q=ease(clamp(p*5-i));const show=q>0&&q<1&&(Math.abs(p-goal)>.025||Math.abs(velocity)>.025);cursor.style.opacity=show?'1':'0';if(show)cursor.style.transform=`translate3d(${((q-.5)*72).toFixed(1)}px,${((1-q)*38).toFixed(1)}px,0)`});
   paintedP=p;paintedVelocity=velocity;
  }
  let unsettled=false;const tick=dt/16.667;
  for(let i=0;i<tokens.length;i++){
   const s=springs[i];if(!s.dirty)continue;
   s.vx=(s.vx-s.x*.095*tick)*Math.pow(.83,tick);s.vy=(s.vy-s.y*.095*tick)*Math.pow(.83,tick);s.vs=(s.vs-s.spin*.085*tick)*Math.pow(.82,tick);
   s.x+=s.vx*tick;s.y+=s.vy*tick;s.spin+=s.vs*tick;
   s.dirty=Math.abs(s.x)+Math.abs(s.y)+Math.abs(s.vx)+Math.abs(s.vy)+Math.abs(s.spin)>.12;
   if(s.dirty)tokens[i].style.transform=`translate3d(${s.x}px,${s.y}px,0) rotate(${s.spin}deg)`;else{tokens[i].style.removeProperty('transform');Object.assign(s,{x:0,y:0,vx:0,vy:0,spin:0,vs:0})}
   unsettled||=s.dirty;
  }
  if(p!==goal||velocity!==0||unsettled)request();else prev=0;
 }
 function hit(e:Event){const target=e.currentTarget as HTMLElement;const i=tokens.indexOf(target),s=springs[i];if(!s||mq.matches)return;s.dirty=true;s.vx=(i%2?1:-1)*17;s.vy=-13;s.vs=(i%2?1:-1)*8;request()}
 function hover(e:PointerEvent){if(e.pointerType==='mouse')hit(e)}
 function reset(){cancelAnimationFrame(frame);frame=0;prev=0;paintedP=paintedVelocity=NaN;front=-1;for(const n of [...nodes,...cursors,...tokens]){n.style.removeProperty('transform');n.style.removeProperty('opacity');n.style.removeProperty('z-index');delete n.dataset.front;delete n.dataset.near}art!.style.removeProperty('--pitch');art!.style.removeProperty('--camera');art!.style.removeProperty('--warp');if(!mq.matches)measure()}
 function manual(){paused=true}
 drive.current=(n:number)=>{paused=true;needsRead=false;selected=n;goal=n/4;setActive(n);request()};
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure();else{cancelAnimationFrame(frame);frame=0;prev=0}},{rootMargin:'25px'});
 const resize=new ResizeObserver(measure);resize.observe(el);resize.observe(document.body);
 io.observe(el);window.addEventListener('scroll',read,{passive:true});window.addEventListener('resize',measure,{passive:true});mq.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);controls.current?.addEventListener('pointerdown',manual);controls.current?.addEventListener('keydown',manual);
 const ctl=controls.current;tokens.forEach(token=>{token.addEventListener('click',hit);token.addEventListener('pointerenter',hover)});
 return()=>{io.disconnect();resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',read);window.removeEventListener('resize',measure);mq.removeEventListener('change',reset);document.removeEventListener('visibilitychange',reset);ctl?.removeEventListener('pointerdown',manual);ctl?.removeEventListener('keydown',manual);tokens.forEach(token=>{token.removeEventListener('click',hit);token.removeEventListener('pointerenter',hover)})}
 },[]);
 return <section className="workflow-chapter" id="method" ref={section} aria-labelledby="workflow-movement-title"><div className="chapter-heading"><h2 id="workflow-movement-title">Follow the data.<br/><em>Not the noise.</em></h2><p>Sample workflow.</p></div>
 <div className="workflow-layout"><div className="workflow-stage" ref={scene}><div className="tunnel-lines" aria-hidden="true"/><div className="tunnel-reticle" aria-hidden="true"><i/><i/><i/><i/></div><div className="tunnel-planes" aria-hidden="true">{steps.map((s,i)=><div className={'tunnel-panel '+(i===active?'current':'')} key={s.n} data-stage={i}><div className="workflow-plane-edge"/><div className="tunnel-content"><b>{s.name}</b></div><div className="workflow-plane-art"><Image className="workflow-photo" src={`/editorial/workflow-${s.name.toLowerCase()}.webp`} alt="" width={960} height={640} loading="lazy" decoding="async"/></div></div>)}</div><div className="build-swarm" aria-hidden="true">{['Source','Map','Verify','Review','Stage'].map(s=><span className="build-cursor" key={s}><i>↖</i></span>)}</div><div className="motion-chips" aria-label="Illustrative data field objects">{['SKU','GTIN','COST'].map(s=><button className="momentum-chip" key={s} type="button" onClick={e=>e.currentTarget.classList.toggle('chip-activated')} aria-label={'Nudge '+s+' data field'}>{s}<span className="arrow-ne">↗</span></button>)}</div></div>
 <div className="workflow-index" ref={controls}>{steps.map((s,i)=><button className="workflow-item" aria-pressed={active===i} onClick={()=>drive.current(i)} type="button" key={s.n}><span className="workflow-step-id">{s.n}</span><div><strong>{s.name}</strong><small>{s.desc}</small></div><span className="workflow-step-arrow" aria-hidden="true">↗</span></button>)}<p key={active} className="workflow-detail visually-hidden" aria-live="polite">{steps[active].detail}</p><Link className="button" href="/studio/">Open Studio <span className="arrow-ne">↗</span></Link></div></div>
 </section>
}
