'use client';
import {useEffect,useRef,useState} from 'react';
import Link from '../DocumentLink';
import Image from 'next/image';
import {clamp,sceneProgress} from './geometry';
const steps=[
 {n:'01',name:'Import',detail:'Source file → immutable snapshot'},
 {n:'02',name:'Match',detail:'Verified identifier → baseline variant'},
 {n:'03',name:'Compare',detail:'20.00 → 23.00 USD'},
 {n:'04',name:'Guard',detail:'15% example increase → review'},
 {n:'05',name:'Review',detail:'Generic staging → not Shopify import'},
];

// Left-bound page turn: the outgoing photograph reveals the next sheet beneath it.
export default function WorkflowScene(){
 const section=useRef<HTMLElement>(null),scene=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);const drive=useRef<(n:number)=>void>(()=>{});
 useEffect(()=>{
 const el=section.current,art=scene.current;if(!el||!art)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),nodes=[...art.querySelectorAll<HTMLElement>('.tunnel-panel')],tokens=[...art.querySelectorAll<HTMLElement>('.momentum-chip')];
 let visible=false,frame=0,prev=0,p=0,goal=0,velocity=0,previous=0,selected=-1,front=-1,paused=false,needsRead=false,paintedP=NaN,geometryTop=0,geometryHeight=1;
 const springs=tokens.map(()=>({x:0,y:0,vx:0,vy:0,spin:0,vs:0,dirty:false}));
 const measure=()=>{const r=el.getBoundingClientRect();geometryTop=r.top+window.scrollY;geometryHeight=r.height;read()};
 function request(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 function read(){if(!visible)return;needsRead=true;request()}
 function draw(t:number){
  frame=0;const dt=prev?Math.min(50,t-prev):16.667;prev=t;
  if(needsRead){needsRead=false;const next=sceneProgress(geometryTop-window.scrollY,geometryHeight,innerHeight);velocity=clamp((next-previous)*20,-1,1);if(Math.abs(next-previous)>.003)paused=false;previous=next;if(!paused)goal=clamp((next-.12)/.76)}
  if(mq.matches){p=Math.round(goal*4)/4;goal=p;velocity=0}else{p+=(goal-p)*(1-Math.exp(-dt/105));velocity*=Math.exp(-dt/110)}
  if(Math.abs(p-goal)<.0006)p=goal;if(Math.abs(velocity)<.008)velocity=0;
  const chapter=Math.min(4,Math.round(p*4)),changed=chapter!==front;
  if(!paused&&chapter!==selected){selected=chapter;setActive(chapter)}
  // Both sheets stay opaque. The upper sheet rotates away around the spine,
  // revealing the next image underneath; reversing progress reverses the page.
  if(p!==paintedP){
   const position=p*4,lower=Math.floor(position),upper=Math.ceil(position),turn=position-lower;
   for(let i=0;i<nodes.length;i++){
    const near=i===lower||i===upper;
    if(nodes[i].dataset.near!==String(near))nodes[i].dataset.near=String(near);
    if(changed)nodes[i].dataset.front=String(i===chapter);
    if(!near)continue;
    const turning=i===lower&&lower!==upper;
    nodes[i].style.zIndex=String(i===lower?2:1);
    nodes[i].style.opacity='1';
    nodes[i].style.transform=turning?`rotateY(${(-180*turn).toFixed(2)}deg)`:'none';
    nodes[i].style.setProperty('--page-shade',turning?(Math.sin(Math.PI*turn)*.52).toFixed(3):'0');
   }
   front=chapter;paintedP=p;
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
 function reset(){cancelAnimationFrame(frame);frame=0;prev=0;paintedP=NaN;front=-1;for(const spring of springs)Object.assign(spring,{x:0,y:0,vx:0,vy:0,spin:0,vs:0,dirty:false});for(const n of [...nodes,...tokens]){n.style.removeProperty('transform');n.style.removeProperty('opacity');n.style.removeProperty('z-index');n.style.removeProperty('--page-shade');delete n.dataset.front;delete n.dataset.near}measure()}
 drive.current=(n:number)=>{paused=true;needsRead=false;previous=sceneProgress(geometryTop-window.scrollY,geometryHeight,innerHeight);selected=n;goal=n/4;setActive(n);request()};
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure();else{cancelAnimationFrame(frame);frame=0;prev=0}},{rootMargin:'25px'});
 const resize=new ResizeObserver(measure);resize.observe(el);resize.observe(document.body);
 io.observe(el);window.addEventListener('scroll',read,{passive:true});window.addEventListener('resize',measure,{passive:true});mq.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);
 tokens.forEach(token=>{token.addEventListener('click',hit);token.addEventListener('pointerenter',hover)});
 return()=>{io.disconnect();resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',read);window.removeEventListener('resize',measure);mq.removeEventListener('change',reset);document.removeEventListener('visibilitychange',reset);tokens.forEach(token=>{token.removeEventListener('click',hit);token.removeEventListener('pointerenter',hover)})}
 },[]);
 return <section className="workflow-chapter" id="method" ref={section} aria-label="Sample catalog workflow">
 <div className="workflow-layout"><div className="workflow-stage" ref={scene} role="group" tabIndex={0} aria-label="Workflow photographs" aria-describedby="workflow-keyboard-help" onKeyDown={e=>{if(e.target!==e.currentTarget)return;const next=e.key==='ArrowRight'?Math.min(4,active+1):e.key==='ArrowLeft'?Math.max(0,active-1):e.key==='Home'?0:e.key==='End'?4:null;if(next!==null){e.preventDefault();drive.current(next)}}}><div className="tunnel-planes" aria-hidden="true">{steps.map((s,i)=><div className={'tunnel-panel '+(i===active?'current':'')} key={s.n} data-stage={i}><div className="tunnel-content"><b>{s.name}</b></div><div className="workflow-plane-art"><Image className="workflow-photo" src={`/editorial/workflow-${s.name.toLowerCase()}.webp`} alt="" width={960} height={640} loading="lazy" decoding="async"/></div></div>)}</div><div className="motion-chips" aria-label="Illustrative data field objects">{['SKU','GTIN','COST'].map(s=><button className="momentum-chip" key={s} type="button" onClick={e=>e.currentTarget.classList.toggle('chip-activated')} aria-label={'Nudge '+s+' data field'}>{s}<span className="arrow-ne">↗</span></button>)}</div></div>
 <span className="visually-hidden" id="workflow-keyboard-help">Scroll to explore the five sample stages, or use left and right arrow keys, Home and End.</span><p key={active} className="workflow-detail visually-hidden" aria-live="polite">{steps[active].detail}</p><Link className="button workflow-studio-link" href="/studio/">Open Studio <span className="arrow-ne">↗</span></Link></div>
 </section>
}
