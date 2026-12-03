'use client';
import {useState} from 'react';
export default function SpecimenFlip(){
 const [flipped,setFlipped]=useState(false);
 return <div className="specimen" data-flipped={flipped}>
  <div><p className="eyebrow">FIELD SPECIMEN / SYNTHETIC</p><h3>Two views. One identity.</h3><p>Turn the example record to compare the baseline and proposed cost. This illustration does not modify your catalog.</p><button className="secondary" type="button" aria-pressed={flipped} onClick={()=>setFlipped(v=>!v)}>{flipped?'Show baseline':'Show proposed cost'} ↻</button><p className="specimen-status" aria-live="polite">{flipped?'Proposed: 23.00 USD':'Baseline: 20.00 USD'}</p></div>
  <div className="specimen-stage" aria-hidden="true"><div className="specimen-registration"><span>IDENTITY / A001</span><span>{flipped?'02 / OFFER':'01 / BASE'}</span></div><div className="specimen-scroll"><div className="specimen-rotor"><div className="specimen-face"><span>SKU A001 / BASELINE</span><strong>20.00</strong><small>USD · CURRENT COST</small><div className="specimen-ruler"><i/><i/><i/><i/><i/></div></div><div className="specimen-face specimen-back"><span>SKU A001 / PROPOSED</span><strong>23.00</strong><small>USD · REVIEW REQUIRED</small><div className="specimen-ruler"><i/><i/><i/><i/><i/></div></div></div></div></div>
 </div>
}
