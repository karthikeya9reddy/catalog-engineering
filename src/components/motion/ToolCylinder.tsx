'use client';
import {useState,useRef} from 'react';
import Link from '../DocumentLink';
import {cylinderOffset,wrapIndex} from './geometry';
const tools=[
 ['csv-inspector','CSV inspector','Inspect','≡'],
 ['shopify-csv-validator','Shopify CSV validator','Validate','✓'],
 ['duplicate-sku-finder','Duplicate SKU finder','Identify','≠'],
 ['barcode-validator','Barcode validator','Verify','▥'],
 ['csv-cleaner','CSV cleaner','Clean','⋮'],
 ['xlsx-to-csv','XLSX to CSV','Convert','⇌'],
 ['catalog-comparison','Catalog comparison','Compare','◫'],
 ['supplier-price-comparator','Supplier price comparator','Compare','±'],
 ['missing-data-detector','Missing data detector','Detect','◌'],
 ['variant-checker','Variant checker','Check','⋈'],
];
export default function ToolCylinder(){
 const [active,setActive]=useState(0);const start=useRef<number|null>(null);
 const move=(d:number)=>setActive(i=>wrapIndex(i+d,tools.length));
 return <section className="distribution-chapter" id="instruments" aria-labelledby="distribution-title"><div className="chapter-label"><span>03 / INSTRUMENT INDEX</span><span>10 FREE UTILITIES</span></div><div className="chapter-heading"><h2 id="distribution-title">A tool for<br/><em>every checkpoint.</em></h2><p>Browse the instruments. All ten remain free, local and available from the complete tools index.</p></div><div className="cylinder-layout"><div className="cylinder-stage" onPointerDown={e=>{if(e.pointerType==='touch')start.current=e.clientX}} onPointerUp={e=>{if(start.current!==null){const d=e.clientX-start.current;if(Math.abs(d)>45)move(d<0?1:-1);start.current=null}}} onPointerCancel={()=>{start.current=null}} aria-hidden="true">
 <div className="cylinder-axis"/><div className="cylinder-guide"><span>TOOL RING</span><span>01 — 10</span></div>{tools.map(([id,title,tag,glyph],i)=>{const offset=cylinderOffset(i,active,tools.length);return <div key={id} className={'cylinder-card '+(offset===0?'selected':'')} data-offset={offset} style={{'--offset':offset,'--distance':Math.min(Math.abs(offset),3)} as React.CSSProperties}><span>INSTRUMENT / {String(i+1).padStart(2,'0')}</span><b>{glyph}</b><strong>{title}</strong><small>{tag.toUpperCase()}</small></div>})}</div>
 <div className="cylinder-controls" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();setActive(e.key==='Home'?0:tools.length-1)}}}><p className="eyebrow">SELECTED INSTRUMENT / {String(active+1).padStart(2,'0')}</p><h3 key={active} aria-live="polite">{tools[active][1]}</h3><div className="actions"><button type="button" className="orbital-button" onClick={()=>move(-1)} aria-label="Previous instrument">←</button><button type="button" className="orbital-button" onClick={()=>move(1)} aria-label="Next instrument">→</button></div><div className="cylinder-position" aria-hidden="true"><span>{String(active+1).padStart(2,'0')}</span><div><i style={{width:(active+1)*10+'%'}}/></div><span>10</span></div><div className="cylinder-dots" role="group" aria-label="Select instrument">{tools.map((tool,i)=><button type="button" key={tool[0]} aria-label={tool[1]} aria-pressed={active===i} onClick={()=>setActive(i)}/>)}</div><Link className="button" href={'/tools/'+tools[active][0]+'/'}>Open selected tool <span className="arrow-ne">↗</span></Link><Link className="text-link" href="/tools/">View all ten tools →</Link></div></div></section>
}
