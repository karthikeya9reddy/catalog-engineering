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
   const shortcuts=home.querySelector<HTMLElement>('.quick-start');
   const grid=shortcuts?.querySelector<HTMLElement>('.quick-grid');
   const cards=[...home.querySelectorAll<HTMLElement>('.quick-flight')];
   if(shortcuts&&grid&&desktop){
    shortcuts.dataset.flight='active';
    const heading=shortcuts.querySelector<HTMLElement>('.quick-train-title');
    // A native-scroll train. Its tail stops within the stage, so the directory link
    // is available as the next destination rather than disappearing offscreen.
    const flight=gsap.timeline({scrollTrigger:{trigger:shortcuts,start:'top 83%',end:'bottom 48%',scrub:.12,invalidateOnRefresh:true}});
    flight.fromTo(grid,{'--sweep':()=>innerWidth*.91+'px'},{'--sweep':()=>-Math.max(0,grid.scrollWidth-shortcuts.clientWidth*.69)+'px',duration:1,ease:'none'},0);
    if(heading)flight.fromTo(heading,{'--heading-x':'-34vw'},{'--heading-x':'11vw',duration:1,ease:'none'},0);
    cards.forEach((card,i)=>{
     const sign=i%2===0?1:-1;
     flight.fromTo(card,{'--flight':1,'--flight-x':'0px','--flight-y':(sign*55)+'px','--flight-angle':(sign*6)+'deg'},
      {'--flight':0,'--flight-y':(sign*9)+'px','--flight-angle':(sign*1.5)+'deg',duration:.46,ease:'sine.inOut'},i*.035);
     flight.to(card,{'--flight':.7,'--flight-y':(-sign*38)+'px','--flight-angle':(-sign*4)+'deg',duration:.42,ease:'sine.inOut'},.48+i*.025);
    });
   }else{
    // Two-column and short-screen layouts remain in ordinary vertical flow.
    cards.forEach((card,i)=>{
     const sign=i%2===0?-1:1;
     gsap.fromTo(card,{'--flight':1,'--flight-x':(sign*22)+'px','--flight-y':(56+i%2*15)+'px','--flight-angle':(sign*3)+'deg'},
      {'--flight':0,'--flight-x':'0px','--flight-y':'0px','--flight-angle':'0deg',ease:'power2.out',scrollTrigger:{trigger:card,start:'top 98%',end:'top 52%',scrub:.16}});
    });
   }
   const pillars=[...home.querySelectorAll<HTMLElement>('.pillar-illustration')];
   pillars.forEach((art,i)=>{
    gsap.fromTo(art,{'--assembly':0},{'--assembly':1,ease:'power2.out',scrollTrigger:{trigger:art,start:'top 98%',end:'top '+(desktop?53+i*3:65)+'%',scrub:.18}});
   });
   home.dataset.editorialMotion='active';
   return()=>{delete home.dataset.editorialMotion;if(shortcuts)delete shortcuts.dataset.flight};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
