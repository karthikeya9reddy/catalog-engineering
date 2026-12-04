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
   if(hero)gsap.fromTo(hero,{'--title-progress':0},{'--title-progress':1,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom 20%',scrub:.25}});
   const shortcuts=home.querySelector<HTMLElement>('.quick-start');
   const grid=shortcuts?.querySelector<HTMLElement>('.quick-grid');
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   if(shortcuts&&grid&&desktop){
    shortcuts.dataset.flight='active';
    // A continuous horizontal passage across the viewport, not a small entrance.
    // Each card also follows its own arc, so the photo sequence feels independently suspended.
    const flight=gsap.timeline({scrollTrigger:{trigger:shortcuts,start:'top 83%',end:'bottom 48%',scrub:.22,invalidateOnRefresh:true}});
    flight.fromTo(grid,{'--sweep':'62vw'},{'--sweep':'-62vw',duration:1,ease:'none'},0);
    cards.forEach((card,i)=>{
     const sign=i%2===0?1:-1;
     const delay=i*.025;
     flight.fromTo(card,{'--flight':1,'--flight-x':(i*22)+'px','--flight-y':(sign*(64+i*12))+'px','--flight-angle':(sign*(5+i*.8))+'deg'},
      {'--flight':0,'--flight-x':'0px','--flight-y':(sign*12)+'px','--flight-angle':'0deg',duration:.42,ease:'power2.out'},delay);
     flight.to(card,{'--flight':1,'--flight-x':(-i*18)+'px','--flight-y':(-sign*(65+i*10))+'px','--flight-angle':(-sign*(4+i*.7))+'deg',duration:.42,ease:'power1.inOut'},.5+delay);
    });
   }else{
    // Two-column and short-screen layouts remain in ordinary vertical flow.
    cards.forEach((card,i)=>{
     const sign=i%2===0?-1:1;
     gsap.fromTo(card,{'--flight':1,'--flight-x':(sign*22)+'px','--flight-y':(56+i%2*15)+'px','--flight-angle':(sign*3)+'deg'},
      {'--flight':0,'--flight-x':'0px','--flight-y':'0px','--flight-angle':'0deg',ease:'power2.out',scrollTrigger:{trigger:card,start:'top 98%',end:'top 52%',scrub:.25}});
    });
   }
   const pillars=[...home.querySelectorAll<HTMLElement>('.pillar-illustration')];
   pillars.forEach((art,i)=>{
    gsap.fromTo(art,{'--assembly':0},{'--assembly':1,ease:'power2.out',scrollTrigger:{trigger:art,start:'top 98%',end:'top '+(desktop?53+i*3:65)+'%',scrub:.3}});
   });
   home.dataset.editorialMotion='active';
   return()=>{delete home.dataset.editorialMotion;if(shortcuts)delete shortcuts.dataset.flight};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
