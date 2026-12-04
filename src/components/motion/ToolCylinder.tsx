'use client';
import {useState,useRef} from 'react';
import Link from '../DocumentLink';
import {cylinderOffset,wrapIndex} from './geometry';
import {publicToolContent,publicToolIds,toolPresentation,publicToolCount} from '../tool-presentation';

const tools=publicToolIds.map(id=>({id,title:publicToolContent[id].title,tag:toolPresentation[id].category,glyph:toolPresentation[id].symbol}));
type Selection={active:number;motion:'step'|'jump'};
type Drag={id:number;x:number;y:number};
export default function ToolCylinder(){
 const [{active,motion},setSelection]=useState<Selection>({active:0,motion:'jump'});
 const start=useRef<Drag|null>(null);
 const move=(direction:number)=>setSelection(s=>({active:wrapIndex(s.active+direction,tools.length),motion:'step'}));
 const jump=(index:number)=>setSelection({active:wrapIndex(index,tools.length),motion:'jump'});
 return <section className="distribution-chapter" id="instruments" aria-labelledby="distribution-title">
  <div className="chapter-label"><span>03 / INSTRUMENT INDEX</span><span>{publicToolCount} FREE UTILITIES</span></div>
  <div className="chapter-heading"><h2 id="distribution-title">A tool for<br/><em>every checkpoint.</em></h2><p>Browse the instruments. All {publicToolCount} remain free, local and available from the complete tools index.</p></div>
  <div className="cylinder-layout">
   <div className="cylinder-stage" data-motion={motion} aria-hidden="true"
    onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;start.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerUp={e=>{const drag=start.current;if(!drag||drag.id!==e.pointerId)return;start.current=null;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)move(dx<0?1:-1)}}
    onPointerCancel={()=>{start.current=null}} onLostPointerCapture={()=>{start.current=null}}>
    <div className="cylinder-axis"/><div className="cylinder-guide"><span>TOOL RING / DRAG TO EXPLORE</span><span>01 — {publicToolCount}</span></div>
    {tools.map(({id,title,tag,glyph},i)=>{const offset=cylinderOffset(i,active,tools.length);return <div key={id} className={'cylinder-card '+(offset===0?'selected':'')} data-offset={offset} data-visible={Math.abs(offset)<=2} style={{'--offset':offset,'--distance':Math.abs(offset)} as React.CSSProperties}><span>INSTRUMENT / {String(i+1).padStart(2,'0')}</span><b>{glyph}</b><strong>{title}</strong><small>{tag.toUpperCase()}</small></div>})}
   </div>
   <div className="cylinder-controls" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();jump(e.key==='Home'?0:tools.length-1)}}}>
    <p className="eyebrow">SELECTED INSTRUMENT / {String(active+1).padStart(2,'0')}</p>
    <h3 aria-live="polite">{tools[active].title}</h3>
    <div className="actions"><button type="button" className="orbital-button" onClick={()=>move(-1)} aria-label="Previous instrument">←</button><button type="button" className="orbital-button" onClick={()=>move(1)} aria-label="Next instrument">→</button></div>
    <div className="cylinder-position" aria-hidden="true"><span>{String(active+1).padStart(2,'0')}</span><div><i style={{width:(active+1)/publicToolCount*100+'%'}}/></div><span>{publicToolCount}</span></div>
    <div className="cylinder-dots" role="group" aria-label="Select instrument">{tools.map((tool,i)=><button type="button" key={tool.id} aria-label={tool.title} aria-pressed={active===i} onClick={()=>jump(i)}/>)}</div>
    <Link className="button" href={'/tools/'+tools[active].id+'/'}>Open selected tool <span className="arrow-ne">↗</span></Link>
    <Link className="text-link" href="/tools/">View all {publicToolCount} tools →</Link>
   </div>
  </div>
 </section>
}
