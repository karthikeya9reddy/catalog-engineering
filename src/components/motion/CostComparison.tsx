'use client';
import {useRef} from 'react';
import {useScrollScene} from './useScrollScene';
import Link from '../DocumentLink';

/** Fixed demonstration only: the separator never changes any underlying amount. */
export default function CostComparison(){
 const [track,panel,visual,split,mode,setSplit]=useScrollScene<HTMLElement>(50,380);
 const touch=useRef<{id:number;x:number;y:number;direction:'undecided'|'horizontal'|'vertical'}|null>(null);
 const setFromPointer=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();setSplit(Math.max(0,Math.min(100,Math.round((e.clientX-r.left)/r.width*20)*5)))};
 return <div className="demo-sequence comparison-sequence" ref={track}><section ref={panel} className="cost-comparison demo-panel" aria-labelledby="cost-comparison-title" data-scene-mode={mode} data-scene-progress={split} style={{'--scene-progress':split/100} as React.CSSProperties}>
  <div className="cost-intro"><p className="eyebrow">EXAMPLE 02 / COST CHANGE</p><h3 id="cost-comparison-title">One identity.<br/><em>Two snapshots.</em></h3><p>Scroll to scan the offer, or drag the comparison handle and use the arrow keys to inspect it. The source values remain unchanged.</p><div className="cost-legend"><span><i/>Baseline · 20.00 USD</span><span><i/>Offer · 23.00 USD</span></div><div className="cost-delta"><span>PROPOSED DIFFERENCE</span><strong>+3.00 <small>USD</small></strong><b>+15.00%</b></div><Link className="text-link" href="/tools/supplier-price-comparator/">Compare your own files →</Link></div>
  <div className="comparison-instrument">
   <div className="comparison-header"><span>SKU A001 / SYNTHETIC</span><span>VIEW <output aria-live="off">{split}%</output></span></div>
   <div className="comparison-window" ref={visual} style={{'--split':split+'%'} as React.CSSProperties} aria-hidden="true" onPointerDown={e=>{
    if(e.button!==0||!e.isPrimary)return;
    if(e.pointerType==='touch'){touch.current={id:e.pointerId,x:e.clientX,y:e.clientY,direction:'undecided'};return;}
    e.currentTarget.setPointerCapture(e.pointerId);setFromPointer(e);
   }} onPointerMove={e=>{
    const t=touch.current;
    if(t&&t.id===e.pointerId){
     const dx=Math.abs(e.clientX-t.x),dy=Math.abs(e.clientY-t.y);
     if(t.direction==='undecided'&&Math.max(dx,dy)>8)t.direction=dx>dy?'horizontal':'vertical';
     if(t.direction==='horizontal')setFromPointer(e);
    }else if(e.pointerType!=='touch'&&e.currentTarget.hasPointerCapture(e.pointerId))setFromPointer(e);
   }} onPointerUp={e=>{
    const t=touch.current;if(t?.id===e.pointerId){if(t.direction!=='vertical')setFromPointer(e);touch.current=null}
   }} onPointerCancel={e=>{if(touch.current?.id===e.pointerId)touch.current=null}}>
    <div className="compare-face compare-before"><span>BASELINE / 01</span><strong>20.00</strong><small>USD · CURRENT COST</small><i/></div>
    <div className="compare-face compare-after"><span>OFFER / 02</span><strong>23.00</strong><small>USD · PROPOSED COST</small><i/></div>
    <div className="compare-scan-ruler"/><div className="compare-seam"><span>↔</span></div>
   </div>
   <label className="comparison-range-label">Comparison position <span>{split}% offer visible</span><input type="range" min="0" max="100" step="1" value={split} onChange={e=>setSplit(Number(e.target.value))} aria-valuetext={split+' percent offer visible'}/></label>
   <div className="comparison-stops" role="group" aria-label="Comparison views">{[[0,'Baseline'],[50,'Split'],[100,'Offer']].map(([value,label])=><button type="button" className="secondary" key={value} aria-pressed={split===value} onClick={()=>setSplit(Number(value))}>{label}</button>)}</div>
   <p className="comparison-note">Illustration only. No input, processing, approval or export occurs here.</p>
  </div>
  <div className="demo-caption"><span>{mode==='scroll'?'SCROLL TO SCAN ↓':mode==='manual'?'MANUAL VIEW':'COMPARE THE SNAPSHOTS'}</span><span>FIXED VALUES / NO DATA ALTERED</span></div>
 </section></div>
}
