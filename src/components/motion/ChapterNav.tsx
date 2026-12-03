'use client';
import {useEffect,useState} from 'react';
const chapters=[['pillars','01','System'],['method','02','Method'],['instruments','03','Instruments'],['release','04','Release']];
export default function ChapterNav(){
 const [active,setActive]=useState(''),[progress,setProgress]=useState(0);
 useEffect(()=>{
  let raf=0;
  function update(){raf=0;let next='';for(const [id] of chapters){const e=document.getElementById(id);if(e&&e.getBoundingClientRect().top<innerHeight*.48)next=id}setActive(next);const m=document.querySelector('.home-page');if(m){const r=m.getBoundingClientRect(),total=Math.max(1,r.height-innerHeight);setProgress(Math.max(0,Math.min(100,Math.round(-r.top/total*100))))}}
  function queue(){if(!raf)raf=requestAnimationFrame(update)}
  window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});update();
  return()=>{window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);cancelAnimationFrame(raf)};
 },[]);
 return <nav className="chapter-nav" aria-label="Homepage sections" style={{'--chapter-progress':progress+'%'} as React.CSSProperties}><div className="chapter-progress" aria-hidden="true"/><div className="chapter-nav-label"><span>CE / FIELD GUIDE</span><small>{active?chapters.find(c=>c[0]===active)?.[2]+' / '+progress+'%':'Explore by chapter'}</small></div>{chapters.map(([id,n,name])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined}><span>{n}</span><strong>{name}</strong><i aria-hidden="true">↘</i></a>)}</nav>
}
