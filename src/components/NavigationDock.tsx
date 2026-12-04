'use client';

import {useEffect,useRef,type ReactNode} from 'react';
import Link from './DocumentLink';
import Image from 'next/image';

function Tile({href,kind,children}:{href:string;kind:string;children:ReactNode}){
 return <Link href={href} className={kind==='brand'?'brand nav-tile':'nav-tile'} data-tile={kind}>
  <span className="nav-tile-ink" aria-hidden="true"/>
  <span className="nav-tile-label">{children}</span>
 </Link>;
}

/** Two directional circular color fronts; the second follows the first.
 * Input is local to each tile, never tracked or stored outside the dock. */
export default function NavigationDock(){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const dock=ref.current;if(!dock)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cleanups:Array<()=>void>=[];
  for(const tile of dock.querySelectorAll<HTMLAnchorElement>('.nav-tile')){
   const ink=tile.querySelector<HTMLElement>('.nav-tile-ink')!;
   const label=tile.querySelector<HTMLElement>('.nav-tile-label')!;
   let hovered=false,focused=false,settled=false,desired=false,revision=0;
   let waves:{node:HTMLElement;animation:Animation}[]=[],labelMotion:Animation|undefined;
   const clear=()=>{for(const {node,animation} of waves){animation.cancel();node.remove()}waves=[];labelMotion?.cancel();labelMotion=undefined};
   const paint=(on:boolean)=>{
    clear();settled=on;desired=on;
    tile.style.setProperty('--tile-painted',on?'var(--tile-fill)':'var(--tile-base)');
    tile.dataset.wavePhase=on?'filled':'rest';
   };
   const animate=(on:boolean,event?:PointerEvent)=>{
    if(on===desired)return;
    desired=on;const token=++revision;
    if(reduced.matches||!tile.animate){paint(on);return}
    const rect=tile.getBoundingClientRect();
    if(!rect.width||!rect.height){paint(on);return}
    const clamp=(n:number,max:number)=>Math.max(0,Math.min(max,n));
    const x=event?clamp(event.clientX-rect.left,rect.width):rect.width/2;
    const y=event?clamp(event.clientY-rect.top,rect.height):rect.height/2;
    const interrupted=waves.length>0;
    // Freeze interrupted fronts exactly where they are; paint over them, never
    // snap back to a base color. Bound temporary layers under frantic re-entry.
    const frozen=waves.map(wave=>getComputedStyle(wave.node).clipPath);
    for(const [i,wave] of waves.entries()){wave.node.style.clipPath=frozen[i];wave.animation.cancel()}
    if(waves.length>8){paint(settled);desired=on}
    const withdrawing=!on&&!interrupted&&settled;
    const cx=!on&&!withdrawing?rect.width-x:x,cy=!on&&!withdrawing?rect.height-y:y;
    const reach=Math.ceil(Math.hypot(Math.max(cx,rect.width-cx),Math.max(cy,rect.height-cy)))+2;
    const circle=(r:number)=>`circle(${r}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    tile.dataset.wavePhase=on?'enter':'exit';
    tile.dataset.waveOrigin=`${cx.toFixed(1)},${cy.toFixed(1)}`;
    if(withdrawing)tile.style.setProperty('--tile-painted','var(--tile-base)');
    const add=(color:string,delay:number,duration:number)=>{
     const node=document.createElement('span');node.className='nav-tile-front';
     node.style.backgroundColor=color;ink.append(node);
     const animation=node.animate([{clipPath:circle(withdrawing?reach:0)},{clipPath:circle(withdrawing?0:reach)}],{duration,delay,easing:'cubic-bezier(.24,.72,.26,1)',fill:'both'});
     waves.push({node,animation});return animation;
    };
    const outer=add('var(--tile-crest)',withdrawing?76:0,390);
    const inner=add(withdrawing||on?'var(--tile-fill)':'var(--tile-base)',withdrawing?0:76,390);
    labelMotion?.cancel();
    if(on)labelMotion=label.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-9px)',opacity:0,offset:.22},{transform:'translateY(10px)',opacity:0,offset:.23},{transform:'translateY(0)',opacity:1}],{duration:330,delay:65,easing:'cubic-bezier(.22,.72,.22,1)'});
    (withdrawing?outer:inner).onfinish=()=>{if(token===revision)paint(on)};
   };
   const enter=(e:PointerEvent)=>{if(e.pointerType==='touch')return;hovered=true;animate(true,e)};
   const leave=(e:PointerEvent)=>{if(e.pointerType==='touch')return;hovered=false;animate(focused,e)};
   const focus=()=>{focused=tile.matches(':focus-visible');if(focused)animate(true)};
   const blur=()=>{focused=false;animate(hovered)};
   const change=()=>{revision++;paint(hovered||focused)};
   tile.dataset.waveReady='true';
   tile.addEventListener('pointerenter',enter);tile.addEventListener('pointerleave',leave);
   tile.addEventListener('focus',focus);tile.addEventListener('blur',blur);
   reduced.addEventListener('change',change);
   cleanups.push(()=>{revision++;clear();delete tile.dataset.waveReady;delete tile.dataset.wavePhase;delete tile.dataset.waveOrigin;tile.style.removeProperty('--tile-painted');tile.removeEventListener('pointerenter',enter);tile.removeEventListener('pointerleave',leave);tile.removeEventListener('focus',focus);tile.removeEventListener('blur',blur);reduced.removeEventListener('change',change)});
  }
  return()=>cleanups.forEach(cleanup=>cleanup());
 },[]);
 return <header className="top"><div className="navigation-dock" ref={ref}>
  <Tile href="/" kind="brand"><span className="logo"><Image src="/favicon.svg" width={30} height={30} alt="" unoptimized/></span> <span className="brand-name">Catalog Engineering</span></Tile>
  <nav aria-label="Main navigation">
   <Tile href="/tools/" kind="tools">All tools</Tile>
   <Tile href="/security/" kind="security">Security</Tile>
   <Tile href="/help/" kind="help">How it works</Tile>
  </nav>
 </div></header>;
}
