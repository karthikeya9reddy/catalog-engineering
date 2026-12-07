'use client';
import {useSyncExternalStore} from 'react';
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
/** Prevent actions that require React event handlers before hydration is complete. */
export function useClientReady(){return useSyncExternalStore(subscribe,client,server)}
