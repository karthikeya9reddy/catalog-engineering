'use client';
import {useEffect,useRef,useState} from 'react';
import Link from '../DocumentLink';
import {clamp,ease,lerp,sceneProgress} from './geometry';
const steps=[
 {n:'01',name:'Import',desc:'Inspect supplier files.',tag:'CSV / XLSX',detail:'Source file → immutable snapshot'},
 {n:'02',name:'Match',desc:'Match product identities.',tag:'SKU / GTIN',detail:'Verified identifier → baseline variant'},
 {n:'03',name:'Compare',desc:'Compare costs.',tag:'BEFORE / AFTER',detail:'20.00 → 23.00 USD'},
 {n:'04',name:'Guard',desc:'Check policies.',tag:'POLICY',detail:'15% example increase → review'},
 {n:'05',name:'Review',desc:'Review changes.',tag:'STAGING',detail:'Generic staging → not Shopify import'},
];

// Original, text-free diagrams. Only the active plane contains a visible illustration.
function PlaneArt({stage}:{stage:number}){
 const diagrams=[
  <g key="import"><rect x="64" y="31" width="112" height="118" rx="4"/><path d="M64 58h112M64 85h112M64 112h112M101 31v118M139 31v118"/><path d="M75 44h16m20 0h17m20 0h16" stroke="var(--ochre)" strokeWidth="4"/></g>,
  <g key="match"><rect x="25" y="54" width="70" height="72" rx="5"/><rect x="145" y="54" width="70" height="72" rx="5"/><path d="M95 90h50" stroke="var(--ochre)" strokeWidth="4"/><circle cx="120" cy="90" r="12" fill="var(--ink-2)" stroke="var(--ochre)"/><path d="m115 90 3 3 7-7" stroke="var(--ochre)" strokeWidth="2.5"/><path d="M43 75h34m-34 15h34m-34 15h22m86-30h34m-34 15h34m-34 15h22"/></g>,
  <g key="compare"><path d="M42 139h156M42 38v101"/><rect x="60" y="87" width="44" height="52" fill="#7193aa" stroke="none"/><rect x="122" y="59" width="44" height="80" fill="var(--ochre)" stroke="none"/><path d="m83 65 60-23 18 1m-5-11 14 11-13 12" stroke="var(--ochre)" strokeWidth="3"/></g>,
  <g key="guard"><path d="M120 29 179 50v44c0 34-31 51-59 65-28-14-59-31-59-65V50z"/><path d="m90 93 20 18 40-43" stroke="var(--ochre)" strokeWidth="6" strokeLinecap="round"/></g>,
  <g key="review"><rect x="54" y="28" width="132" height="124" rx="5"/>{[54,88,122].map(y=><g key={y}><rect x="73" y={y-9} width="18" height="18" rx="2"/><path d={`M76 ${y}l4 4 8-9`} stroke="var(--ochre)" strokeWidth="2.5"/><path d={`M106 ${y}h56`}/></g>)}</g>
 ];
 return <svg className="workflow-art" viewBox="0 0 240 180" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{diagrams[stage]}</svg>;
}
export default function WorkflowScene(){
 const section=useRef<HTMLElement>(null),scene=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);const controls=useRef<HTMLDivElement>(null);const drive=useRef<(n:number)=>void>(()=>{});
 useEffect(()=>{
 const el=section.current,art=scene.current;if(!el||!art)return;
 const mq=matchMedia('(prefers-reduced-motion: reduce)'),nodes=[...art.querySelectorAll<HTMLElement>('.tunnel-panel')],cursors=[...art.querySelectorAll<HTMLElement>('.build-cursor')],tokens=[...art.querySelectorAll<HTMLElement>('.momentum-chip')];
 let visible=false,frame=0,prev=0,p=0,goal=0,velocity=0,previous=0,selected=-1,paused=false;
 const springs=tokens.map(()=>({x:0,y:0,vx:0,vy:0,spin:0,vs:0}));
 function request(){if(!frame&&visible&&!document.hidden&&!mq.matches)frame=requestAnimationFrame(draw)}
 function read(){if(!visible||mq.matches)return;const r=el!.getBoundingClientRect();const next=sceneProgress(r.top,r.height,innerHeight);velocity=clamp((next-previous)*28,-1,1);if(Math.abs(next-previous)>.003)paused=false;previous=next;if(!paused)goal=clamp((next-.12)/.76);request()}
 function draw(t:number){frame=0;const dt=clamp((t-prev)/16.667||1,.2,2);prev=t;p=lerp(p,goal,.12);velocity*=.91;const chapter=Math.min(4,Math.round(p*4));
 if(!paused&&chapter!==selected){selected=chapter;setActive(chapter)}
 // 3D camera moves through five data planes; visual-only layers do not move link targets.
 for(let i=0;i<nodes.length;i++){const d=i-p*4;const z=-Math.abs(d)*175;const x=d*45;
 nodes[i].style.transform='translate3d('+x+'px, '+(Math.abs(d)*8)+'px,'+z+'px) rotateY('+(-d*9)+'deg) scale('+ (1-Math.min(.23,Math.abs(velocity)*.12))+')';
 nodes[i].style.opacity='1';nodes[i].style.zIndex=String(i===selected?200:100-Math.round(Math.abs(d)*10));}
 art!.style.setProperty('--warp',String(Math.abs(velocity)));art!.style.setProperty('--camera',String(p));art!.style.setProperty('--pitch',(-velocity*9)+'deg');
 cursors.forEach((cursor,i)=>{const q=ease(clamp(p*5-i));cursor.style.transform='translate('+((q-.5)*95)+'px,'+((1-q)*50)+'px)';cursor.style.opacity=String(q>0&&q<1?1:0)});
 let unsettled=false;for(let i=0;i<tokens.length;i++){const s=springs[i];s.vx=(s.vx-s.x*.095*dt)*.83;s.vy=(s.vy-s.y*.095*dt)*.83;s.vs=(s.vs-s.spin*.085*dt)*.82;s.x+=s.vx*dt;s.y+=s.vy*dt;s.spin+=s.vs*dt;tokens[i].style.transform='translate('+s.x+'px,'+s.y+'px) rotate('+s.spin+'deg)';unsettled||=Math.abs(s.x)+Math.abs(s.y)+Math.abs(s.vx)+Math.abs(s.vy)+Math.abs(s.spin)>.12}
 if(Math.abs(p-goal)>.001||Math.abs(velocity)>.01||unsettled)request()}
 function hit(e:Event){const target=e.currentTarget as HTMLElement;const i=tokens.indexOf(target),s=springs[i];if(!s||mq.matches)return;s.vx=(i%2?1:-1)*17;s.vy=-13;s.vs=(i%2?1:-1)*8;request()}
 function hover(e:PointerEvent){if(e.pointerType==='mouse')hit(e)}
 function reset(){cancelAnimationFrame(frame);frame=0;prev=0;for(const n of [...nodes,...cursors,...tokens]){n.style.removeProperty('transform');n.style.removeProperty('opacity');n.style.removeProperty('z-index')}art!.style.removeProperty('--pitch');art!.style.removeProperty('--camera');art!.style.removeProperty('--warp');if(!mq.matches)read()}
 function manual(){paused=true}
 drive.current=(n:number)=>{paused=true;selected=n;goal=n/4;setActive(n);request()};
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)read();else{cancelAnimationFrame(frame);frame=0;prev=0}},{rootMargin:'25px'});
 io.observe(el);window.addEventListener('scroll',read,{passive:true});window.addEventListener('resize',read,{passive:true});mq.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);controls.current?.addEventListener('pointerdown',manual);controls.current?.addEventListener('keydown',manual);
 const ctl=controls.current;tokens.forEach(token=>{token.addEventListener('click',hit);token.addEventListener('pointerenter',hover)});
 return()=>{io.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',read);window.removeEventListener('resize',read);mq.removeEventListener('change',reset);document.removeEventListener('visibilitychange',reset);ctl?.removeEventListener('pointerdown',manual);ctl?.removeEventListener('keydown',manual);tokens.forEach(token=>{token.removeEventListener('click',hit);token.removeEventListener('pointerenter',hover)})}
 },[]);
 return <section className="workflow-chapter" id="method" ref={section} aria-labelledby="workflow-movement-title"><div className="chapter-label"><span>The method</span></div><div className="chapter-heading"><h2 id="workflow-movement-title">Follow the data.<br/><em>Not the noise.</em></h2><p>An example workflow, from supplier file to reviewed update.</p></div>
 <div className="workflow-layout"><div className="workflow-stage" ref={scene}><div className="tunnel-lines" aria-hidden="true"/><div className="tunnel-reticle" aria-hidden="true"><i/><i/><i/><i/></div><div className="tunnel-planes" aria-hidden="true">{steps.map((s,i)=><div className={'tunnel-panel '+(i===active?'current':'')} key={s.n}><PlaneArt stage={i}/></div>)}</div><div className="build-swarm" aria-hidden="true">{['Source','Map','Verify','Review','Stage'].map(s=><span className="build-cursor" key={s}><i>↖</i></span>)}</div><div className="motion-chips" aria-label="Illustrative data field objects">{['SKU','GTIN','COST'].map(s=><button className="momentum-chip" key={s} type="button" onClick={e=>e.currentTarget.classList.toggle('chip-activated')} aria-label={'Nudge '+s+' data field'}>{s}<span className="arrow-ne">↗</span></button>)}</div></div>
 <div className="workflow-index" ref={controls}>{steps.map((s,i)=><button className="workflow-item" aria-pressed={active===i} onClick={()=>drive.current(i)} type="button" key={s.n}><span>{s.n}</span><div><strong>{s.name}</strong><small>{s.desc}</small></div></button>)}<p key={active} className="workflow-detail visually-hidden" aria-live="polite">{steps[active].detail}</p><Link className="button" href="/studio/">Open Studio <span className="arrow-ne">↗</span></Link></div></div>
 </section>
}
