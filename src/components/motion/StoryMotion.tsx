'use client';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {useEffect} from 'react';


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
 let frame=0,start=0,end=1,active=false,disposed=false,lastScroll=-1;
 let geometry:Array<{x:number;y:number;dx:number;dy:number;sx:number;sy:number}>=[];
 const draw=()=>{
  frame=0;if(!active||document.hidden)return;
  const p=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,end-start)));
  const state=p<=0?'inline':p>=1?'docked':'travel';
  if(stage.dataset.transfer!==state)stage.dataset.transfer=state;
  if(state!=='travel')return;
  clones.forEach((node,i)=>{const g=geometry[i];if(!g)return;
   const delay=i*.026;const q=Math.max(0,Math.min(1,(p-delay)/(1-delay-(4-i)*.025)));const u=q*q*(3-2*q);
   const x=g.x+g.dx*u,y=g.y+g.dy*u-Math.sin(Math.PI*u)*(14+i*7);
   node.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+(g.sx-1)*u)+','+(1+(g.sy-1)*u)+')';
  });
 };
 const queue=()=>{if(!active||frame||document.hidden)return;const y=window.scrollY;if(y===lastScroll)return;lastScroll=y;if((y<=start&&stage.dataset.transfer==='inline')||(y>=end&&stage.dataset.transfer==='docked'))return;frame=requestMotionFrame(draw)};
 const measure=()=>{
  if(disposed)return;
  active=!media.matches;
  if(!active){cancelMotionFrame(frame);frame=0;delete stage.dataset.transfer;return}
  lastScroll=-1;
  const base=stage.getBoundingClientRect(),from=manifest.getBoundingClientRect(),to=timeline.getBoundingClientRect();
  start=scrollY+from.top+from.height*.5-innerHeight*.5+32;
  end=Math.max(start+100,scrollY+to.top+to.height*.5-innerHeight*.5);
  // Read all geometry before mutating a clone; avoid five forced style/layout flushes.
  const measurements=sources.map((source,i)=>({a:source.getBoundingClientRect(),b:targets[i].getBoundingClientRect(),w:source.offsetWidth||1,h:source.offsetHeight||1,font:getComputedStyle(source).fontSize}));
  geometry=measurements.map(({a,b,w,h,font},i)=>{
   const node=clones[i];node.style.width=w+'px';node.style.height=h+'px';node.style.fontSize=font;
   return {x:a.left-base.left+(a.width-w)/2,y:a.top-base.top+(a.height-h)/2,dx:b.left-a.left-(a.width-w)/2,dy:b.top-a.top-(a.height-h)/2,sx:b.width/w,sy:b.height/h};
  });
  cancelMotionFrame(frame);frame=0;draw();
 };
 const ro=new ResizeObserver(measure);ro.observe(stage);ro.observe(manifest);ro.observe(timeline);
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
 const visibility=()=>{if(document.hidden){cancelMotionFrame(frame);frame=0}else measure()};
 document.addEventListener('visibilitychange',visibility);media.addEventListener('change',measure);document.fonts.ready.then(()=>{if(!disposed)measure()});measure();
 return ()=>{disposed=true;cancelMotionFrame(frame);ro.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);document.removeEventListener('visibilitychange',visibility);delete stage.dataset.transfer;clones.forEach(node=>node.remove())};
}

/** Viewport-scoped motion, only on decorative inline emblems and text.
 * The transfer additionally schedules a single frame only while scrolling within its range. */
export default function StoryMotion(){
 useEffect(()=>{
  const root=document.querySelector('.home-page');if(!root)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const stopTransfer=installTransfer(root);
  const nodes=[...root.querySelectorAll<HTMLElement>('[data-story-reveal],.story-timeline')];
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
