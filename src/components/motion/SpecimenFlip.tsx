'use client';
import {useScrollScene} from './useScrollScene';

export default function SpecimenFlip(){
 const [track,panel,visual,progress,mode,change]=useScrollScene<HTMLDivElement>(0,340);
 const flipped=progress>=50;
 return <div className="demo-sequence specimen-sequence" ref={track}>
  <div className="specimen demo-panel" ref={panel} data-flipped={flipped} data-scene-mode={mode} data-scene-progress={progress} style={{'--scene-progress':progress/100} as React.CSSProperties}>
   <div><h3>One product. Two prices.</h3><p>Scroll or select to turn the sample card.</p><p className="specimen-status visually-hidden" aria-live={mode==='manual'?'polite':'off'}>{flipped?'Proposed: 23.00 USD':'Baseline: 20.00 USD'}</p></div>
   <div className="specimen-stage" ref={visual} role="button" tabIndex={0} aria-label={flipped?'Show baseline':'Show proposed cost'} aria-pressed={flipped} onClick={()=>change(flipped?0:100)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();change(flipped?0:100)}}}>

    <div className="specimen-orbit" aria-hidden="true"><i/><i/><i/></div><div className="specimen-scroll" aria-hidden="true"><div className="specimen-rotor"><div className="specimen-face"><span>SKU A001</span><strong>20.00</strong><small>Current cost · USD</small><div className="specimen-chip" aria-hidden="true"><i/><i/><i/></div></div><div className="specimen-face specimen-back"><span>SKU A001</span><strong>23.00</strong><small>Proposed cost · USD</small><div className="specimen-chip" aria-hidden="true"><i/><i/><i/></div></div></div></div>
   </div>
  </div>
 </div>
}
