'use client';
import {useClientReady} from './useClientReady';
import {useExpertControls} from './useExpertControls';
import {useEffect,useRef,useState,type ReactNode} from 'react';

type Stage=0|1|2;
const labels=['Choose files','Confirm & run','Review results'] as const;
/** User may revisit any reachable stage. A changed run/input state resets the
 * view to the current step, not the underlying data. All controls stay mounted. */
export function useToolJourney(filesReady:boolean,hasResult:boolean){
 const phase:Stage=hasResult?2:filesReady?1:0;
 const [selection,setSelection]=useState<{phase:Stage;stage:Stage}|null>(null);
 const [all,setAll]=useExpertControls();
 const [lastPhase,setLastPhase]=useState(phase);
 if(lastPhase!==phase){setLastPhase(phase);setSelection(null)}
 const stage=selection?.phase===phase?Math.min(selection.stage,phase) as Stage:phase;
 return {phase,stage,all,setAll,go:(next:Stage)=>{if(next<=phase)setSelection({phase,stage:next})}};
}
type Journey=ReturnType<typeof useToolJourney>;
export function ToolJourneyNav({journey}:{journey:Journey}){
 const {phase,stage,all,go,setAll}=journey;
 const clientReady=useClientReady();
 return <div className="journey-navigation"><div className="tool-progress journey-steps" role="group" aria-label="Tool workflow">{labels.map((label,i)=><button type="button" key={label} className="secondary" disabled={!clientReady||i>phase} aria-current={i===stage?'step':undefined} data-current={i===stage} onClick={()=>go(i as Stage)}>0{i+1} <b>{label}</b></button>)}</div><button type="button" className="secondary journey-mode" disabled={!clientReady} aria-pressed={all} onClick={()=>setAll(!all)}>{all?'Return to guided view':'Show all controls'}</button></div>;
}
export function ToolJourneyPanel({journey,index,children}:{journey:Journey;index:Stage;children:ReactNode}){
 const heading=useRef<HTMLDivElement>(null),prior=useRef(journey.stage);
 const active=journey.all||journey.stage===index;
 useEffect(()=>{if(prior.current!==journey.stage){prior.current=journey.stage;if(!journey.all&&journey.stage===index)heading.current?.focus({preventScroll:false})}},[journey.stage,journey.all,index]);
 return <div className="journey-panel stack" hidden={!active} tabIndex={-1} aria-label={labels[index]} ref={heading}>{children}</div>
}
