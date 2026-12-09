'use client';
import {useEffect,useState,useSyncExternalStore} from 'react';
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
/** Prevent actions that require React event handlers before hydration is complete. */
export function useClientReady(){return useSyncExternalStore(subscribe,client,server)}

/**
 * File/worker actions become available only after this tool's mount effects
 * and first browser frame. A document can render the UI before those effects
 * complete. Keep controls disabled rather than accepting a lost activation.
 */
export function useToolClientReady(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>setReady(true));
  return()=>cancelAnimationFrame(frame);
 },[]);
 return ready;
}
