'use client';
import {useEffect} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/dist/ScrollTrigger';
import {clamp,ease,lerp,trainCurve} from './geometry';

/** A single scroll-following compositor pass, with cached physical endpoints.
 * Never intercept wheel/touch or pin the stage: horizontal progress follows its normal vertical passage. */
function installQuickTrain(section:HTMLElement,stage:HTMLElement,grid:HTMLElement,heading:HTMLElement,cards:HTMLElement[]){
 let frame=0,lastTime=0,phase=0,goal=0,start=0,end=1,finish=1,exit=0,entry=0,titleFrom=0,titleTo=0,painted=NaN;
 let measured=false,viewport=innerHeight,width=1,gridLeft=0,amplitude=0;
 const tail=grid.querySelector<HTMLElement>('.quick-train-tail');
 let centers:number[]=[],tailCenter=0;
 const focused=()=>stage.matches(':has(:focus-visible)');
 const paint=()=>{
  if(phase===painted)return;painted=phase;
  const p=lerp(phase,ease(phase),.12),x=lerp(entry,exit,p);
  grid.style.transform=`translate3d(${x.toFixed(2)}px,0,0)`;
  // Counterflow: the heading enters from the left while the train travels left.
  // Both follow precisely the same normalized scroll progress.
  const titleWave=trainCurve(p,10,width);
  heading.style.transform=`translate3d(${lerp(titleFrom,titleTo,p).toFixed(2)}px,${titleWave.y.toFixed(2)}px,0)`;
  cards.forEach((card,i)=>{
   const u=(gridLeft+x+centers[i])/width;
   // A spatial curve, not separate timed bobs: each card follows the same
   // smooth S-shaped trajectory as its screen position moves left.
   const {y,angle}=trainCurve(u,amplitude,width);
   card.style.transform=`translate3d(0,${y.toFixed(2)}px,0) rotate(${angle.toFixed(3)}deg)`;
   const theta=Math.PI*clamp(u);
   card.style.setProperty('--flight',(Math.sin(theta)*Math.abs(Math.cos(theta))*.7).toFixed(3));
  });
  if(tail){const {y}=trainCurve((gridLeft+x+tailCenter)/width,amplitude*.48,width);tail.style.transform=`translate3d(0,${(y*(1-ease((phase-.88)/.12))).toFixed(2)}px,0)`}
 };
 const stop=()=>{cancelAnimationFrame(frame);frame=0;lastTime=0};
 const updateGoal=()=>{goal=clamp((scrollY-start)/Math.max(1,end-start))};
 function draw(now:number){
  frame=0;if(document.hidden||focused()){lastTime=0;return}
  const dt=lastTime?Math.min(48,now-lastTime):16.667;lastTime=now;
  phase+=(goal-phase)*(1-Math.exp(-dt/65));
  if(Math.abs(phase-goal)<.0006)phase=goal;
  paint();
  if(phase!==goal)frame=requestAnimationFrame(draw);else lastTime=0;
 }
 const queue=()=>{
  if(!measured||document.hidden||focused())return;
  updateGoal();
  // Finish while the departing action is still on-screen, even on a large wheel jump.
  // Outside the visible trajectory settle once rather than animating hidden cards.
  if(scrollY<start-viewport*.2||scrollY>=finish){stop();phase=goal;paint();return}
  if(!frame&&phase!==goal)frame=requestAnimationFrame(draw);
 };
 const measure=()=>{
  if(focused())return;
  const firstCard=cards[0],finalCard=cards.at(-1);if(!firstCard||!finalCard)return;
  const top=stage.getBoundingClientRect().top+scrollY;
  viewport=innerHeight;
  // Begin only after the leading card actually enters the viewport. Starting
  // at the section top consumes progress while its row is still offscreen.
  // The visible lead-in gives most of the card an opportunity to enter
  // before horizontal motion spends its readable time on-screen.
  const center=top+grid.offsetTop+grid.offsetHeight/2;
  const leadingTop=top+grid.offsetTop+firstCard.offsetTop;
  start=Math.max(0,leadingTop-viewport+clamp(firstCard.offsetHeight*.46,72,160));
  const dock=document.querySelector<HTMLElement>('.top');
  end=Math.max(start+1,center-Math.max(viewport*.15,(dock?.offsetHeight??72)+(tail?.offsetHeight??64)/2+12));
  finish=end+Math.min(90,viewport*.1);
  width=section.clientWidth;gridLeft=grid.offsetLeft;
  centers=cards.map(card=>card.offsetLeft+card.offsetWidth/2);
  if(tail)tailCenter=tail.offsetLeft+tail.offsetWidth/2;
  const css=getComputedStyle(stage);
  const remaining=stage.clientHeight-heading.offsetHeight-grid.offsetHeight-(parseFloat(css.paddingTop)||0)-(parseFloat(css.paddingBottom)||0)-(parseFloat(css.rowGap)||0);
  amplitude=clamp(remaining*.42,18,92);
  entry=width*.40;
  // offsetLeft/Width are untransformed, unlike bounding rects; the last card
  // is neutral at phase 1. Its right edge clears the left clip by 8px.
  exit=-(grid.offsetLeft+finalCard.offsetLeft+finalCard.offsetWidth+8);
  // Heading's measured width prevents clipping on desktop and short layouts.
  titleFrom=0;titleTo=Math.max(0,width-heading.offsetLeft-heading.offsetWidth-gridLeft);
  measured=true;updateGoal();stop();phase=goal;painted=NaN;paint();
 };
 const resume=()=>{if(!focused())measure()};
 const reset=()=>{stop();if(!document.hidden)measure()};
 const resize=new ResizeObserver(measure);resize.observe(section);resize.observe(stage);resize.observe(grid);
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',measure,{passive:true});
 stage.addEventListener('focusout',resume);document.addEventListener('visibilitychange',reset);measure();
 return()=>{stop();resize.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);stage.removeEventListener('focusout',resume);document.removeEventListener('visibilitychange',reset);
  grid.style.removeProperty('transform');heading.style.removeProperty('transform');tail?.style.removeProperty('transform');cards.forEach(card=>{card.style.removeProperty('transform');card.style.removeProperty('--flight')});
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
