'use client';
import {useRef} from 'react';
import {useScrollScene} from './useScrollScene';
import Link from '../DocumentLink';

/** Fixed synthetic schemas: the separator only changes which schema is visible. */
export default function SchemaComparison(){
 const [track,panel,visual,split,mode,setSplit]=useScrollScene<HTMLElement>(50,380);
 const touch=useRef<{id:number;x:number;y:number;direction:'undecided'|'horizontal'|'vertical'}|null>(null);
 const setFromPointer=(e:React.PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();setSplit(Math.max(0,Math.min(100,Math.round((e.clientX-r.left)/r.width*20)*5)))};
 return <div className="demo-sequence comparison-sequence" ref={track}><section ref={panel} className="cost-comparison demo-panel" aria-labelledby="cost-comparison-title" data-scene-mode={mode} data-scene-progress={split} style={{'--scene-progress':split/100} as React.CSSProperties}>
  <div className="cost-intro"><h3 id="cost-comparison-title">Spot the <em>schema drift.</em></h3><p>Scroll or drag to reveal a changed file structure.</p><div className="schema-summary"><div><strong>− GTIN</strong><small>Column removed</small></div><div><strong>+ Currency</strong><small>Column added</small></div></div><Link className="text-link" href="/tools/schema-drift-comparator/">Compare your file schemas →</Link></div>
  <div className="comparison-instrument">

   <div className="comparison-window" ref={visual} style={{'--split':split+'%'} as React.CSSProperties} role="slider" tabIndex={0} aria-label="Compare original and incoming file schema" aria-describedby="schema-example-description" aria-valuemin={0} aria-valuemax={100} aria-valuenow={split} aria-valuetext={split+' percent incoming schema visible'} onKeyDown={e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))return;
    e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?100:split+(['ArrowRight','ArrowUp','PageUp'].includes(e.key)?1:-1)*(e.key.startsWith('Page')?10:1);setSplit(next);
   }} onPointerDown={e=>{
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
    <div className="compare-face compare-before" aria-hidden="true"><div className="schema-sheet"><div className="schema-sheet-title">Original schema</div><div className="schema-field">SKU<i/></div><div className="schema-field schema-removed">GTIN<i>−</i></div><div className="schema-field">Cost<i/></div></div></div>
    <div className="compare-face compare-after" aria-hidden="true"><div className="schema-sheet"><div className="schema-sheet-title">Incoming schema</div><div className="schema-field">SKU<i/></div><div className="schema-field">Cost<i/></div><div className="schema-field schema-added">Currency<i>+</i></div></div></div>
    <div className="compare-seam" aria-hidden="true"/>
   </div>
   <p className="comparison-note">Sample data only.</p><p className="visually-hidden" id="schema-example-description">The original schema contains SKU, GTIN and Cost. The incoming schema replaces GTIN with Currency.</p>
  </div>
 </section></div>
}
