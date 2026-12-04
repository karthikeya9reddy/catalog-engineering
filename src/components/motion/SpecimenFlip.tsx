'use client';
import {useScrollScene} from './useScrollScene';

export default function SpecimenFlip(){
 const [track,panel,visual,progress,mode,change]=useScrollScene<HTMLDivElement>(0,340);
 const flipped=progress>=50;
 return <div className="demo-sequence specimen-sequence" ref={track}>
  <div className="specimen demo-panel" ref={panel} data-flipped={flipped} data-scene-mode={mode} data-scene-progress={progress} style={{'--scene-progress':progress/100} as React.CSSProperties}>
   <div><p className="eyebrow">FIELD SPECIMEN / SYNTHETIC</p><h3>Two views. One identity.</h3><p>Scroll to rotate the example record and reveal its proposed cost, or turn it yourself. This illustration does not modify your catalog.</p><button className="secondary" type="button" aria-pressed={flipped} onClick={()=>change(flipped?0:100)}>{flipped?'Show baseline':'Show proposed cost'} ↻</button><p className="specimen-status" aria-live={mode==='manual'?'polite':'off'}>{flipped?'Proposed: 23.00 USD':'Baseline: 20.00 USD'}</p></div>
   <div className="specimen-stage" ref={visual} aria-hidden="true">
    <div className="specimen-registration"><span>IDENTITY / A001</span><span>{flipped?'02 / OFFER':'01 / BASE'}</span></div>
    <div className="specimen-orbit"><i/><i/><i/><i/></div><div className="specimen-axis"/>
    <div className="specimen-scroll"><div className="specimen-rotor"><div className="specimen-face"><span>SKU A001 / BASELINE</span><strong>20.00</strong><small>USD · CURRENT COST</small><div className="specimen-ruler"><i/><i/><i/><i/><i/></div></div><div className="specimen-face specimen-back"><span>SKU A001 / PROPOSED</span><strong>23.00</strong><small>USD · REVIEW REQUIRED</small><div className="specimen-ruler"><i/><i/><i/><i/><i/></div></div></div></div>
    <div className="specimen-trackline"><span>01 / BASE</span><i><b/></i><span>02 / OFFER</span></div>
   </div>
   <div className="demo-caption"><span>{mode==='scroll'?'SCROLL TO ROTATE ↓':mode==='manual'?'MANUAL VIEW':'TURN THE RECORD'}</span><span>IDENTITY UNCHANGED / A001</span></div>
  </div>
 </div>
}
