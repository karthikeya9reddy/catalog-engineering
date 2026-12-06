'use client';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {useEffect} from 'react';
import {settleProgress,storyTransferTarget,STORY_TRANSFER_TIME_MS} from './scroll-progress';


// The original inline stamps travel to the timeline; document scrolling stays native.
// Measurements are cached between resizes, and each frame writes transforms only.
function installTransfer(root:Element){
 const stage=root.querySelector<HTMLElement>('.story-transfer-stage');
 const manifest=stage?.querySelector<HTMLElement>('.story-manifest');
 const timeline=stage?.querySelector<HTMLElement>('.story-timeline');
 if(!stage||!manifest||!timeline)return ()=>{};
 const sources=[...manifest.querySelectorAll<HTMLElement>('.story-stamp')];
 const targets=[...timeline.querySelectorAll<HTMLElement>('.story-timeline-slot .story-stamp')];
 if(sources.length!==5||targets.length!==5)return ()=>{};
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const clones=sources.map(source=>{const node=source.cloneNode(true) as HTMLElement;node.classList.add('story-flight');node.setAttribute('aria-hidden','true');stage.append(node);return node});
 let frame=0,start=0,end=1,active=false,disposed=false,current=NaN,last=0;
 let stageTop=0,stageBottom=0,destination:0|1=0;
 const target=()=>destination=storyTransferTarget(window.scrollY,start,end,destination);
 let geometry:Array<{x:number;y:number;dx:number;dy:number;sx:number;sy:number;pose?:number}>=[];
 const draw=(now:number)=>{
  frame=0;if(!active||document.hidden){last=0;return}
  const desired=target(),y=window.scrollY;
  // Crossing the small native-scroll threshold chooses the destination. Follow it
  // continuously at any refresh rate, including after the last wheel event.
  // An offscreen jump/restoration must not replay an invisible flight.
  const offscreen=stageBottom<=y||stageTop>=y+innerHeight;
  const p=!Number.isFinite(current)||offscreen?desired:settleProgress(current,desired,last?now-last:16.667,STORY_TRANSFER_TIME_MS);
  if(current===p){last=0;return}
  current=p;
  const state=p<=0?'inline':p>=1?'docked':'travel';
  if(stage.dataset.transfer!==state)stage.dataset.transfer=state;
  if(state==='travel')clones.forEach((node,i)=>{const g=geometry[i];if(!g)return;
   const delay=i*.026;const q=Math.max(0,Math.min(1,(p-delay)/(1-delay-(4-i)*.025)));const u=q*q*(3-2*q);
   if(g.pose===u)return;g.pose=u;
   const x=g.x+g.dx*u,y=g.y+g.dy*u-Math.sin(Math.PI*u)*(14+i*7);
   node.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+(g.sx-1)*u)+','+(1+(g.sy-1)*u)+')';
  });
  if(p!==desired){last=now;queue()}else last=0;
 };
 function queue(){if(!active||document.hidden)return;const desired=target();if(!frame&&current!==desired)frame=requestMotionFrame(draw)}
 const measure=()=>{
  if(disposed)return;
  active=!media.matches;
  if(!active){cancelMotionFrame(frame);frame=0;delete stage.dataset.transfer;return}
  current=NaN;last=0;
  const base=stage.getBoundingClientRect(),from=manifest.getBoundingClientRect(),to=timeline.getBoundingClientRect();
  stageTop=scrollY+base.top;stageBottom=scrollY+base.bottom;
  start=scrollY+from.top+from.height*.5-innerHeight*.5+32;
  end=Math.max(start+100,scrollY+to.top+to.height*.5-innerHeight*.5);
  // Read all geometry before mutating a clone; avoid five forced style/layout flushes.
  const measurements=sources.map((source,i)=>({a:source.getBoundingClientRect(),b:targets[i].getBoundingClientRect(),w:source.offsetWidth||1,h:source.offsetHeight||1,font:getComputedStyle(source).fontSize}));
  geometry=measurements.map(({a,b,w,h,font},i)=>{
   const node=clones[i];node.style.width=w+'px';node.style.height=h+'px';node.style.fontSize=font;
   return {x:a.left-base.left+(a.width-w)/2,y:a.top-base.top+(a.height-h)/2,dx:b.left-a.left-(a.width-w)/2,dy:b.top-a.top-(a.height-h)/2,sx:b.width/w,sy:b.height/h};
  });
  cancelMotionFrame(frame);frame=0;draw(performance.now());
 };
 const ro=new ResizeObserver(measure);ro.observe(stage);ro.observe(manifest);ro.observe(timeline);
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
 const visibility=()=>{if(document.hidden){cancelMotionFrame(frame);frame=0;last=0}else measure()};
 document.addEventListener('visibilitychange',visibility);media.addEventListener('change',measure);document.fonts.ready.then(()=>{if(!disposed)measure()});measure();
 return ()=>{disposed=true;cancelMotionFrame(frame);ro.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);document.removeEventListener('visibilitychange',visibility);delete stage.dataset.transfer;clones.forEach(node=>node.remove())};
}

/** Viewport-scoped motion, only on decorative inline emblems and text.
 * The transfer schedules frames only until its current scroll destination settles. */
export default function StoryMotion(){
 useEffect(()=>{
  const root=document.querySelector('.home-page');if(!root)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const stopTransfer=installTransfer(root);
  const nodes=[...root.querySelectorAll<HTMLElement>('[data-story-reveal],.story-timeline,.story-transfer-stage')];
  const io=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const node=entry.target as HTMLElement;
    if(entry.isIntersecting&&!media.matches&&!document.hidden)node.dataset.storyVisible='true';
    else delete node.dataset.storyVisible;
   }
  },{threshold:.16});
  nodes.forEach(node=>io.observe(node));
  const reset=()=>{nodes.forEach(node=>{delete node.dataset.storyVisible;io.unobserve(node);io.observe(node)})};
  media.addEventListener('change',reset);document.addEventListener('visibilitychange',reset);
  return()=>{stopTransfer();io.disconnect();media.removeEventListener('change',reset);document.removeEventListener('visibilitychange',reset);nodes.forEach(node=>delete node.dataset.storyVisible)};
 },[]);
 return null;
}
