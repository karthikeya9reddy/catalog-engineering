'use client';
import {useState} from 'react';
import ToolPreview from './ToolPreview';
import ToolCover from './ToolCover';
import Link from './DocumentLink';
import {content} from '../engine/tool-content';
import {toolCategories,toolPresentation} from './tool-presentation';
import type {ToolId} from '../engine/operations';

const allIds=Object.keys(content) as ToolId[];
export default function ToolDirectory(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All tools'),[selected,setSelected]=useState<ToolId>('csv-inspector'),[view,setView]=useState<'index'|'gallery'>('index'),[expanded,setExpanded]=useState<ToolId|null>(null);
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matchesQuery=(id:ToolId)=>{const meta=toolPresentation[id],item=content[id];return terms.every(q=>(item.title+' '+item.description+' '+meta.category+' '+meta.keywords).toLowerCase().includes(q))};
 const searched=allIds.filter(matchesQuery);
 const matches=searched.filter(id=>category==='All tools'||toolPresentation[id].category===category);
 const active=matches.includes(selected)?selected:matches[0];
 const clear=()=>{setQuery('');setCategory('All tools');setSelected('csv-inspector');setExpanded(null)};
 return <section className="tool-directory" aria-label="Find a catalog tool" data-view={view}>
  <div className="directory-controls"><label className="directory-search">Find the right tool<span className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setExpanded(null)}} placeholder="Try SKU, CSV, barcode, or compare…" /></span></label>
  <div className="directory-toolbar"><div className="filter-group" role="group" aria-label="Filter by task">{toolCategories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>{setCategory(c);setExpanded(null)}}>{c}<span className="facet-count" aria-hidden="true">{searched.filter(id=>c==='All tools'||toolPresentation[id].category===c).length}</span></button>)}</div><div className="view-switch" role="group" aria-label="Tool layout"><button type="button" className="secondary" aria-pressed={view==='index'} onClick={()=>{setView('index');setExpanded(null)}}><span aria-hidden="true" className="view-icon view-list"/>Index</button><button type="button" className="secondary" aria-pressed={view==='gallery'} onClick={()=>{setView('gallery');setExpanded(null)}}><span aria-hidden="true" className="view-icon view-grid"/>Gallery</button></div></div></div>
  <div className="directory-result"><span role="status">{matches.length} of 10 tools</span><span className="directory-mode-caption" aria-hidden="true">{view==='index'?'INDEX / SYNCHRONIZED PREVIEW':'GALLERY / FIELD OBJECTS'}</span>{(query||category!=='All tools')&&<button type="button" className="secondary small" onClick={clear}>Clear filters</button>}</div>
  {matches.length?<div className="directory-spread"><div className="cards directory-cards">{matches.map(id=>{const item=content[id],meta=toolPresentation[id],ordinal=String(allIds.indexOf(id)+1).padStart(2,'0');return <div className="tool-entry" key={id}><Link href={'/tools/'+id+'/'} className="panel feature tool-card" data-tone={meta.tone} data-selected={id===active} onPointerEnter={e=>{if(e.pointerType==='mouse')setSelected(id)}} onFocus={()=>setSelected(id)}><div className="tool-card-top"><span className="tool-symbol" aria-hidden="true">{meta.symbol}</span><span className="tool-ordinal" aria-hidden="true">{ordinal} / 10</span></div>{view==='gallery'&&<ToolCover id={id}/>}<h3>{item.title}</h3><p>{item.description}</p><div className="tool-card-end"><span className="category-tag">{meta.category}</span><span>Free · Local</span><b>Open tool <span aria-hidden="true" className="arrow-ne">↗</span></b></div></Link><button className="secondary quick-look" type="button" aria-expanded={expanded===id} aria-label={(expanded===id?'Hide preview for ':'Preview ')+item.title} onClick={()=>{setSelected(id);setExpanded(v=>v===id?null:id)}}>{expanded===id?'Close preview':'Quick look'}<span aria-hidden="true">{expanded===id?'−':'+'}</span></button>{expanded===id&&<div className="inline-tool-preview"><ToolPreview id={id} index={allIds.indexOf(id)} inline/></div>}</div>})}</div>{active&&<ToolPreview id={active} index={allIds.indexOf(active)}/>}</div>:<div className="panel directory-empty"><h3>No matching tools</h3><p>Try another search, such as “CSV” or “price”, or show all ten tools.</p><button onClick={clear}>Show all tools</button></div>}
 </section>
}
