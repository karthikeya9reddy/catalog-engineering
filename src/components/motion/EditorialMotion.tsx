'use client';
import {useEffect} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';
import {installToolTrain} from './ToolTrainMotion';

/** Scoped GSAP choreography. This module animates only decorative geometry;
 * links and application state are never read or replaced. Native scroll remains in control. */
export default function EditorialMotion(){
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);
  const home=document.querySelector<HTMLElement>('.home-page');
  if(!home)return;
  const mm=gsap.matchMedia();
  mm.add({motion:'(prefers-reduced-motion: no-preference)',desktop:'(min-width: 900px) and (min-height: 600px)'},ctx=>{
   if(!ctx.conditions?.motion)return;
   const desktop=ctx.conditions.desktop;
   const shortcuts=home.querySelector<HTMLElement>('.quick-start');
   const grid=shortcuts?.querySelector<HTMLElement>('.quick-grid');
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   const stage=shortcuts?.querySelector<HTMLElement>('.quick-flight-stage');
   const heading=shortcuts?.querySelector<HTMLElement>('.quick-train-title');
   let disposeTrain:undefined|(()=>void);
   if(shortcuts&&stage&&grid&&heading&&desktop){
    shortcuts.dataset.flight='active';
    disposeTrain=installToolTrain(stage,grid,heading,cards);
   }else{
    // Two-column and short-screen layouts remain in ordinary vertical flow.
    cards.forEach((card,i)=>{
     const sign=i%2===0?-1:1;
     gsap.fromTo(card,{'--flight':1,'--flight-x':(sign*22)+'px','--flight-y':(56+i%2*15)+'px','--flight-angle':(sign*3)+'deg'},
      {'--flight':0,'--flight-x':'0px','--flight-y':'0px','--flight-angle':'0deg',ease:'power2.out',scrollTrigger:{trigger:card,start:'top 98%',end:'top 52%',scrub:.16}});
    });
   }
   const pillars=[...home.querySelectorAll<HTMLElement>('.pillar-illustration')];
   pillars.forEach((art)=>{
    gsap.fromTo(art,{'--assembly':0},{'--assembly':1,ease:'none',scrollTrigger:{trigger:art,start:'top 98%',end:'top '+(desktop?42:58)+'%',scrub:.32}});
   });
   home.querySelectorAll<HTMLElement>('[data-feature-scene]').forEach(scene=>{
    gsap.fromTo(scene,{'--feature-progress':0},{'--feature-progress':1,ease:'none',scrollTrigger:{trigger:scene,start:'top 96%',end:'top 35%',scrub:.32}});
   });
   home.dataset.editorialMotion='active';
   return()=>{disposeTrain?.();delete home.dataset.editorialMotion;if(shortcuts)delete shortcuts.dataset.flight};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
