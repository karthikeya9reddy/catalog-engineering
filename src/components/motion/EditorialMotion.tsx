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
  mm.add({motion:'(prefers-reduced-motion: no-preference)',desktop:'(min-width: 900px)'},ctx=>{
   if(!ctx.conditions?.motion)return;
   const desktop=ctx.conditions.desktop;
   const hero=home.querySelector<HTMLElement>('.signature-hero');
   if(hero)gsap.fromTo(hero,{'--title-progress':0},{'--title-progress':1,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom 20%',scrub:.25}});
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   cards.forEach((card,i)=>{
    const sign=i%2===0?-1:1;
    gsap.fromTo(card,{'--flight':1},{'--flight':0,ease:'power2.out',scrollTrigger:{trigger:home.querySelector('.quick-start'),start:'top '+(95-i*3)+'%',end:desktop?'top '+(14-i*3)+'%':'top 34%',scrub:.32}});
    card.style.setProperty('--flight-x',desktop?sign*(26+i*3)+'px':'0px');
    card.style.setProperty('--flight-y',(desktop?72+i*21:35)+'px');
    card.style.setProperty('--flight-angle',desktop?sign*(3+i*.4)+'deg':'0deg');
   });
   const pillars=[...home.querySelectorAll<HTMLElement>('.pillar-illustration')];
   pillars.forEach((art,i)=>{
    gsap.fromTo(art,{'--assembly':0},{'--assembly':1,ease:'power2.out',scrollTrigger:{trigger:art,start:'top 98%',end:'top '+(desktop?53+i*3:65)+'%',scrub:.3}});
   });
   home.dataset.editorialMotion='active';
   return()=>{delete home.dataset.editorialMotion;cards.forEach(card=>{for(const p of ['--flight-x','--flight-y','--flight-angle'])card.style.removeProperty(p)})};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
