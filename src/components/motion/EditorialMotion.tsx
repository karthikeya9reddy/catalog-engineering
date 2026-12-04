'use client';
import {useEffect} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';
import {clamp,ease,lerp} from './geometry';

/** A single scroll-following compositor pass, with cached physical endpoints.
 * Never intercept wheel/touch; finish before the sticky stage releases. */
function installQuickTrain(section:HTMLElement,stage:HTMLElement,grid:HTMLElement,heading:HTMLElement,cards:HTMLElement[]){
 let frame=0,lastTime=0,phase=0,goal=0,start=0,end=1,release=1,exit=0,entry=0,titleFrom=0,titleTo=0,painted=NaN;
 let measured=false,viewport=innerHeight;
 const focused=()=>stage.matches(':has(:focus-visible)');
 const paint=()=>{
  if(phase===painted)return;painted=phase;
  const p=ease(phase);
  grid.style.transform=`translate3d(${lerp(entry,exit,p).toFixed(2)}px,0,0)`;
  heading.style.transform=`translate3d(${lerp(titleFrom,titleTo,p).toFixed(2)}px,0,0)`;
  cards.forEach((card,i)=>{
   const sign=i%2===0?1:-1;
   const arrive=ease((phase-i*.035)/.46),depart=ease((phase-.48-i*.025)/.34),settle=ease((phase-.86)/.14);
   const y=lerp(lerp(lerp(sign*55,sign*9,arrive),-sign*38,depart),0,settle);
   const angle=lerp(lerp(lerp(sign*6,sign*1.5,arrive),-sign*4,depart),0,settle);
   card.style.transform=`translate3d(0,${y.toFixed(2)}px,0) rotate(${angle.toFixed(3)}deg)`;
   card.style.setProperty('--flight',lerp(lerp(1-arrive,.7,depart),0,settle).toFixed(3));
  });
 };
 const stop=()=>{cancelAnimationFrame(frame);frame=0;lastTime=0};
 const updateGoal=()=>{goal=clamp((scrollY-start)/Math.max(1,end-start))};
 function draw(now:number){
  frame=0;if(document.hidden||focused()){lastTime=0;return}
  const dt=lastTime?Math.min(48,now-lastTime):16.667;lastTime=now;
  phase+=(goal-phase)*(1-Math.exp(-dt/86));
  if(Math.abs(phase-goal)<.0006)phase=goal;
  paint();
  if(phase!==goal)frame=requestAnimationFrame(draw);else lastTime=0;
 }
 const queue=()=>{
  if(!measured||document.hidden||focused())return;
  updateGoal();
  // Enforce the measured final position on release (also for a large wheel jump);
  // outside the entry range, settle once instead of animating invisible cards.
  if(scrollY<start-viewport*.2||scrollY>=release){stop();phase=goal;paint();return}
  if(!frame&&phase!==goal)frame=requestAnimationFrame(draw);
 };
 const measure=()=>{
  if(focused())return;
  const finalCard=cards.at(-1);if(!finalCard)return;
  const top=section.getBoundingClientRect().top+scrollY;
  const sticky=parseFloat(getComputedStyle(stage).top)||0;
  viewport=innerHeight;
  release=top+section.offsetHeight-stage.offsetHeight-sticky;
  start=top-viewport*.83;
  // The last 100px of vertical travel is a settling buffer, not repeated motion.
  end=Math.max(start+1,release-Math.min(100,viewport*.12));
  entry=section.clientWidth*.91;
  // offsetLeft/Width are untransformed, unlike bounding rects; the last card
  // is neutral at phase 1. Its right edge clears the left clip by 8px.
  exit=-(grid.offsetLeft+finalCard.offsetLeft+finalCard.offsetWidth+8);
  titleFrom=-section.clientWidth*.34;titleTo=section.clientWidth*.11;
  measured=true;updateGoal();stop();phase=goal;painted=NaN;paint();
 };
 const resume=()=>{if(!focused())measure()};
 const reset=()=>{stop();if(!document.hidden)measure()};
 const resize=new ResizeObserver(measure);resize.observe(section);resize.observe(stage);resize.observe(grid);
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
 stage.addEventListener('focusout',resume);document.addEventListener('visibilitychange',reset);measure();
 return()=>{stop();resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);stage.removeEventListener('focusout',resume);document.removeEventListener('visibilitychange',reset);
  grid.style.removeProperty('transform');heading.style.removeProperty('transform');cards.forEach(card=>{card.style.removeProperty('transform');card.style.removeProperty('--flight')});
 };
}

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
   const stage=shortcuts?.querySelector<HTMLElement>('.quick-flight-stage');
   const heading=shortcuts?.querySelector<HTMLElement>('.quick-train-title');
   let disposeTrain:undefined|(()=>void);
   if(shortcuts&&stage&&grid&&heading&&desktop){
    shortcuts.dataset.flight='active';
    disposeTrain=installQuickTrain(shortcuts,stage,grid,heading,cards);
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
   return()=>{disposeTrain?.();delete home.dataset.editorialMotion;if(shortcuts)delete shortcuts.dataset.flight};
  },home);
  return()=>mm.revert();
 },[]);
 return null;
}
