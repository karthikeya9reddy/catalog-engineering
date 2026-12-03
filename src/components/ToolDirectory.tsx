'use client';
import {useState} from 'react';
import ToolPreview from './ToolPreview';
import Link from './DocumentLink';
import {content} from '../engine/tool-content';
import {toolCategories,toolPresentation} from './tool-presentation';
import type {ToolId} from '../engine/operations';

export default function ToolDirectory(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All tools'),[selected,setSelected]=useState<ToolId>('csv-inspector');
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matches=(Object.keys(content) as ToolId[]).filter(id=>{
  const meta=toolPresentation[id],item=content[id];
  return (category==='All tools'||meta.category===category) && terms.every(q=>(item.title+' '+item.description+' '+meta.category+' '+meta.keywords).toLowerCase().includes(q));
 });
 const active=matches.includes(selected)?selected:matches[0];
 const clear=()=>{setQuery('');setCategory('All tools');setSelected('csv-inspector')};
 return <section className="tool-directory" aria-label="Find a catalog tool">
  <div className="directory-controls"><label className="directory-search">Find the right tool<span className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try SKU, CSV, barcode, or compare…" /></span></label>
  <div className="filter-group" role="group" aria-label="Filter by task">{toolCategories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
  <div className="directory-result"><span role="status">{matches.length} of 10 tools</span>{(query||category!=='All tools')&&<button type="button" className="secondary small" onClick={clear}>Clear filters</button>}</div>
  {matches.length?<div className="directory-spread"><div className="cards directory-cards">{matches.map(id=>{const item=content[id],meta=toolPresentation[id];return <Link key={id} href={'/tools/'+id+'/'} className="panel feature tool-card" data-tone={meta.tone} data-selected={id===active} onPointerEnter={e=>{if(e.pointerType==='mouse')setSelected(id)}} onFocus={()=>setSelected(id)}><div className="tool-card-top"><span className="tool-symbol" aria-hidden="true">{meta.symbol}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="tool-card-end"><span className="category-tag">{meta.category}</span><span>Free · Local</span><b>Open tool <span aria-hidden="true" className="arrow-ne">↗</span></b></div></Link>})}</div>{active&&<ToolPreview id={active} index={(Object.keys(content) as ToolId[]).indexOf(active)}/>}</div>:<div className="panel directory-empty"><h3>No matching tools</h3><p>Try another search, such as “CSV” or “price”, or show all ten tools.</p><button onClick={clear}>Show all tools</button></div>}
 </section>
}
