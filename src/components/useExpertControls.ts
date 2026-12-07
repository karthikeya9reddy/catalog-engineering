'use client';
import {useState,useSyncExternalStore} from 'react';
const subscribe=()=>()=>{};
const client=()=>new URLSearchParams(window.location.search).get('controls')==='all';
const server=()=>false;
/** Explicit public URL preference, not stored merchant data or tracking. */
export function useExpertControls(){
 const bookmarked=useSyncExternalStore(subscribe,client,server);
 const [chosen,setChosen]=useState<boolean|null>(null);
 return [chosen??bookmarked,setChosen] as const;
}
