/** Shared presentation only: the three steps reflect input and result availability. */
export default function ToolProgress({filesReady,hasResult}:{filesReady:boolean;hasResult:boolean}){
 const active=hasResult?2:filesReady?1:0;
 return <div className="tool-progress" role="group" aria-label="Tool workflow">{['Choose files','Run analysis','Review results'].map((label,index)=><span key={label} data-current={index===active} aria-current={index===active?'step':undefined}>0{index+1} <b>{label}</b></span>)}</div>;
}
