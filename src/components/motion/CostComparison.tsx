'use client';
import {useState} from 'react';
import Link from '../DocumentLink';

/** Fixed demonstration only: the separator never changes any underlying amount. */
export default function CostComparison(){
 const [split,setSplit]=useState(50);
 const setFromPointer=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();setSplit(Math.max(0,Math.min(100,Math.round((e.clientX-r.left)/r.width*20)*5)))};
 return <section className="cost-comparison" aria-labelledby="cost-comparison-title">
  <div className="cost-intro"><p className="eyebrow">EXAMPLE 02 / COST CHANGE</p><h3 id="cost-comparison-title">One identity.<br/><em>Two snapshots.</em></h3><p>Drag the comparison handle or use the arrow keys to reveal the offer beside the baseline. The source values remain unchanged.</p><div className="cost-legend"><span><i/>Baseline · 20.00 USD</span><span><i/>Offer · 23.00 USD</span></div><div className="cost-delta"><span>PROPOSED DIFFERENCE</span><strong>+3.00 <small>USD</small></strong><b>+15.00%</b></div><Link className="text-link" href="/tools/supplier-price-comparator/">Compare your own files →</Link></div>
  <div className="comparison-instrument">
   <div className="comparison-header"><span>SKU A001 / SYNTHETIC</span><span>VIEW <output>{split}%</output></span></div>
   <div className="comparison-window" style={{'--split':split+'%'} as React.CSSProperties} aria-hidden="true" onPointerDown={e=>{if(e.button===0){e.currentTarget.setPointerCapture(e.pointerId);setFromPointer(e)}}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))setFromPointer(e)}}>
    <div className="compare-face compare-before"><span>BASELINE / 01</span><strong>20.00</strong><small>USD · CURRENT COST</small><i/></div>
    <div className="compare-face compare-after"><span>OFFER / 02</span><strong>23.00</strong><small>USD · PROPOSED COST</small><i/></div>
    <div className="compare-seam"><span>↔</span></div>
   </div>
   <label className="comparison-range-label">Comparison position <span>{split}% offer visible</span><input type="range" min="0" max="100" step="5" value={split} onChange={e=>setSplit(Number(e.target.value))} aria-valuetext={split+' percent offer visible'}/></label>
   <div className="comparison-stops" role="group" aria-label="Comparison views">{[[0,'Baseline'],[50,'Split'],[100,'Offer']].map(([value,label])=><button type="button" className="secondary" key={value} aria-pressed={split===value} onClick={()=>setSplit(Number(value))}>{label}</button>)}</div>
   <p className="comparison-note">Illustration only. No input, processing, approval or export occurs here.</p>
  </div>
 </section>
}
