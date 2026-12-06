'use client';
import {useState} from 'react';
import ToolPreview from './ToolPreview';
import ToolCover from './ToolCover';
import Link from './DocumentLink';
import {publicToolContent as content,publicToolIds as allIds,publicToolCount,toolCategories,toolPresentation,type PublicToolId} from './tool-presentation';
export default function ToolDirectory(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All tools'),[expanded,setExpanded]=useState<PublicToolId|null>(null);
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matchesQuery=(id:PublicToolId)=>{const meta=toolPresentation[id],item=content[id];return terms.every(q=>(item.title+' '+item.description+' '+meta.category+' '+meta.keywords).toLowerCase().includes(q))};
 const searched=allIds.filter(matchesQuery);
 const matches=searched.filter(id=>category==='All tools'||toolPresentation[id].category===category);
 const clear=()=>{setQuery('');setCategory('All tools');setExpanded(null)};
 return <section id="intelligence-tools" className="tool-directory" aria-label="Find a catalog tool" data-view="gallery">
  <p className="muted">Find a tool by the task you need. For a complete supplier catalog update instead, <Link href="/studio/">open Engineering Studio</Link>.</p><nav className="task-shortcuts" aria-label="Start with a problem"><span>Start with a problem</span><Link href="/tools/duplicate-sku-finder/">Find repeated SKUs ↗</Link><Link href="/tools/supplier-price-comparator/">Compare supplier costs ↗</Link><Link href="/tools/catalog-quality-report/">Check catalog quality ↗</Link><Link href="/tools/csv-inspector/">Open a CSV ↗</Link></nav><div className="directory-controls"><label className="directory-search">Search tools<span className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setExpanded(null)}} placeholder="SKU, CSV, barcode…" /></span></label>
  <div className="directory-toolbar"><div className="filter-group" role="group" aria-label="Filter by task">{toolCategories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>{setCategory(c);setExpanded(null)}}>{c}<span className="facet-count" aria-hidden="true">{searched.filter(id=>c==='All tools'||toolPresentation[id].category===c).length}</span></button>)}</div></div></div>
  <div className="directory-result"><span role="status">{matches.length} of {publicToolCount} tools</span>{(query||category!=='All tools')&&<button data-control-tone="warm" type="button" className="secondary small" onClick={clear}>Clear filters</button>}</div>
  {matches.length?<div className="directory-spread"><div className="cards directory-cards">{matches.map(id=>{const item=content[id],meta=toolPresentation[id];return <div className="tool-entry" key={id}><Link href={'/tools/'+id+'/'} className="panel feature tool-card" data-tone={meta.tone}><ToolCover id={id}/><h3>{item.title}</h3><p>{item.description}</p><div className="tool-card-end"><span className="category-tag">{meta.category}</span><b>Open tool <span aria-hidden="true" className="arrow-ne">↗</span></b></div></Link><button className="secondary quick-look" type="button" aria-expanded={expanded===id} aria-label={(expanded===id?'Hide preview for ':'Preview ')+item.title} onClick={()=>{setExpanded(v=>v===id?null:id)}}>{expanded===id?'Close preview':'Quick look'}<span aria-hidden="true">{expanded===id?'−':'+'}</span></button>{expanded===id&&<div className="inline-tool-preview"><ToolPreview id={id}/></div>}</div>})}</div></div>:<div className="panel directory-empty"><h3>No matching tools</h3><p>Try another search or clear filters.</p><button data-control-tone="sample" onClick={clear}>Show all tools</button></div>}
 </section>
}
