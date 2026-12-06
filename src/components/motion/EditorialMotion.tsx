'use client';
import {useEffect} from 'react';
import {installToolTrain} from './ToolTrainMotion';
import {requestMotionFrame,cancelMotionFrame} from './frame-clock';
import {cardFlight,scrollProgress,settleProgress} from './scroll-progress';

type Scene = {
 element: HTMLElement;
 enter: number;
 exit: number;
 time: number;
 properties: (progress: number) => Record<string,string>;
 top: number;
 current: number;
};

/** Layout-space top, unaffected by the cards' decorative transforms. */
function layoutTop(element: HTMLElement) {
 let top=0;
 for(let node:HTMLElement|null=element;node;node=node.offsetParent as HTMLElement|null)top+=node.offsetTop;
 return top;
}

function installScenes(home:HTMLElement,desktop:boolean){
 const scenes:Scene[]=[];
 const add=(element:HTMLElement,enter:number,exit:number,time:number,properties:Scene['properties'])=>{
  scenes.push({element,enter,exit,time,properties,top:0,current:NaN});
 };
 if(!desktop)home.querySelectorAll<HTMLElement>('.quick-flight').forEach((card,index)=>{
  add(card,.98,.52,42,progress=>cardFlight(progress,index));
 });
 home.querySelectorAll<HTMLElement>('.pillar-illustration').forEach(art=>{
  add(art,.98,desktop?.42:.58,70,progress=>({'--assembly':progress.toFixed(4)}));
 });
 home.querySelectorAll<HTMLElement>('[data-feature-scene]').forEach(scene=>{
  add(scene,.96,.35,70,progress=>({'--feature-progress':progress.toFixed(4)}));
 });
 let frame=0,last=0,viewport=innerHeight,measurePending=true;
 const paint=(scene:Scene,progress:number)=>{
  if(scene.current===progress)return;
  scene.current=progress;
  for(const [key,value] of Object.entries(scene.properties(progress))){
   if(scene.element.style.getPropertyValue(key)!==value)scene.element.style.setProperty(key,value);
  }
 };
 const draw=(now:number)=>{
  frame=0;if(document.hidden){last=0;return}
  if(measurePending){
   viewport=innerHeight;
   for(const scene of scenes)scene.top=layoutTop(scene.element);
   measurePending=false;
  }
  const y=scrollY,elapsed=last?now-last:16.667;
  let moving=false;
  for(const scene of scenes){
   const target=scrollProgress(y,scene.top,viewport,scene.enter,scene.exit);
   // Scenes far outside the viewport snap to the correct endpoint. In-range
   // scenes settle smoothly, even when scroll direction changes mid-flight.
   const offscreen=scene.top>y+viewport*1.15||scene.top<y-viewport;
   const next=!Number.isFinite(scene.current)||offscreen?target:settleProgress(scene.current,target,elapsed,scene.time);
   paint(scene,next);
   if(next!==target)moving=true;
  }
  if(moving){last=now;queue()}else last=0;
 };
 function queue(){if(!frame&&!document.hidden)frame=requestMotionFrame(draw)}
 const onScroll=()=>{
  if(frame||document.hidden)return;
  const y=scrollY;
  if(measurePending||scenes.some(scene=>scene.current!==scrollProgress(y,scene.top,viewport,scene.enter,scene.exit)))queue();
 };
 const measure=()=>{measurePending=true;queue()};
 const visibility=()=>{if(document.hidden){cancelMotionFrame(frame);frame=0;last=0}else measure()};
 const resize=new ResizeObserver(measure);resize.observe(home);
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',measure,{passive:true});
 document.addEventListener('visibilitychange',visibility);
 measure();
 return ()=>{
  cancelMotionFrame(frame);resize.disconnect();
  window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',measure);
  document.removeEventListener('visibilitychange',visibility);
  for(const scene of scenes)for(const key of Object.keys(scene.properties(0)))scene.element.style.removeProperty(key);
 };
}

/** Native-scroll choreography only; links, tool state and scrolling stay native. */
export default function EditorialMotion(){
 useEffect(()=>{
  const home=document.querySelector<HTMLElement>('.home-page');if(!home)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=matchMedia('(min-width: 900px) and (min-height: 600px)');
  let dispose:(()=>void)|undefined;
  const configure=()=>{
   dispose?.();dispose=undefined;
   if(reduced.matches)return;
   const shortcuts=home.querySelector<HTMLElement>('.quick-start');
   const grid=shortcuts?.querySelector<HTMLElement>('.quick-grid');
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   const stage=shortcuts?.querySelector<HTMLElement>('.quick-flight-stage');
   const heading=shortcuts?.querySelector<HTMLElement>('.quick-train-title');
   let disposeTrain:(()=>void)|undefined;
   if(shortcuts&&stage&&grid&&heading&&desktop.matches){
    shortcuts.dataset.flight='active';
    disposeTrain=installToolTrain(stage,grid,heading,cards);
   }
   const disposeScenes=installScenes(home,desktop.matches);
   home.dataset.editorialMotion='active';
   dispose=()=>{disposeScenes();disposeTrain?.();delete home.dataset.editorialMotion;if(shortcuts)delete shortcuts.dataset.flight};
  };
  reduced.addEventListener('change',configure);desktop.addEventListener('change',configure);configure();
  return()=>{dispose?.();reduced.removeEventListener('change',configure);desktop.removeEventListener('change',configure)};
 },[]);
 return null;
}
