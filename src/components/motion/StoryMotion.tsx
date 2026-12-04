'use client';
import {useEffect} from 'react';

/** Finite, viewport-scoped motion, only on decorative inline emblems and text.
 * No frame loop, scroll handler, masks over text, or layout changes. */
export default function StoryMotion(){
 useEffect(()=>{
  const root=document.querySelector('.home-page');if(!root)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const nodes=[...root.querySelectorAll<HTMLElement>('[data-story-reveal]')];
  const io=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const node=entry.target as HTMLElement;
    if(entry.isIntersecting&&!media.matches)node.dataset.storyVisible='true';
    else delete node.dataset.storyVisible;
   }
  },{threshold:.16});
  nodes.forEach(node=>io.observe(node));
  const reset=()=>{nodes.forEach(node=>{delete node.dataset.storyVisible;io.unobserve(node);io.observe(node)})};
  media.addEventListener('change',reset);
  return()=>{io.disconnect();media.removeEventListener('change',reset);nodes.forEach(node=>delete node.dataset.storyVisible)};
 },[]);
 return null;
}
