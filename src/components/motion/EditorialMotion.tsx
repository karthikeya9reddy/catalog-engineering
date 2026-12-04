'use client';
import {useEffect} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';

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
   const hero=home.querySelector<HTMLElement>('.signature-hero');
   if(hero)gsap.fromTo(hero,{'--title-progress':0},{'--title-progress':1,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom 20%',scrub:.16}});
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   // Modest reversible entry choreography in normal flow; no pinned train.
   cards.forEach((card,i)=>{
    const sign=i%2===0?-1:1;
    gsap.fromTo(card,{'--flight':.65,'--flight-x':(sign*12)+'px','--flight-y':(28+i%2*10)+'px','--flight-angle':(sign*1.5)+'deg'},
     {'--flight':0,'--flight-x':'0px','--flight-y':'0px','--flight-angle':'0deg',ease:'power2.out',scrollTrigger:{trigger:card,start:'top 98%',end:'top 60%',scrub:.16}});
   });
   const pillars=[...home.querySelectorAll<HTMLElement>('.pillar-illustration')];
   pillars.forEach((art,i)=>{
    gsap.fromTo(art,{'--assembly':0},{'--assembly':1,ease:'power2.out',scrollTrigger:{trigger:art,start:'top 98%',end:'top '+(desktop?53+i*3:65)+'%',scrub:.18}});
   });
   home.dataset.editorialMotion='active';
   return()=>{delete home.dataset.editorialMotion};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
