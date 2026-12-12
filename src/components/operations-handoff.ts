import type {InspectorHandoff} from '../engine/operations-review/handoff';
const timeout=45000;
export function sendInspectorReview(h:InspectorHandoff,current:()=>boolean,notify:(message:string)=>void){
 const child=window.open('/studio/#operations-review','_blank');
 if(!child){notify('Allow the local Studio window, or select files directly there.');return}
 let finished=false;const nonce=crypto.randomUUID();
 function cleanup(){if(finished)return;finished=true;window.removeEventListener('message',receive);window.clearTimeout(timer)}
 function receive(e:MessageEvent){
  if(finished||e.origin!==location.origin||e.source!==child)return;
  if(e.data?.kind==='CE_REVIEW_READY'){child!.postMessage({kind:'CE_REVIEW_OFFER',nonce},location.origin);return}
  if(e.data?.kind!=='CE_REVIEW_ACCEPT'||e.data?.nonce!==nonce)return;
  if(!current()){child!.postMessage({kind:'CE_REVIEW_REJECT',nonce},location.origin);cleanup();notify('Source changed; rerun the inspector.');return}
  child!.postMessage({kind:'CE_REVIEW_PAYLOAD',nonce,payload:h},location.origin);cleanup();notify('Inspector source sent locally. Confirm the new review scope in Studio.');
 }
 const timer=window.setTimeout(()=>{cleanup();notify('Review handoff expired; rerun or select files in Studio.')},timeout);
 window.addEventListener('message',receive);
 return cleanup;
}
