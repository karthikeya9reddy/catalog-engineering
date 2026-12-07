'use client';
import {useState} from 'react';
import ToolPreview from './ToolPreview';
import ToolCover from './ToolCover';
import Link from './DocumentLink';
import {publicToolContent as content,publicToolIds as allIds,publicToolCount,toolCategories,categoryDescriptions,toolPresentation,type PublicToolId} from './tool-presentation';

export default function ToolDirectory(){
 const [query,setQuery]=useState(''),[category,setCategory]=useState<(typeof toolCategories)[number]>('All tools'),[expanded,setExpanded]=useState<PublicToolId|null>(null);
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const searched=allIds.filter(id=>{const meta=toolPresentation[id],item=content[id];return terms.every(q=>(item.title+' '+item.description+' '+meta.category+' '+meta.keywords).toLowerCase().includes(q))});
 const matches=searched.filter(id=>category==='All tools'||toolPresentation[id].category===category);
 const groups=toolCategories.filter(c=>c!=='All tools').map(c=>({category:c,ids:matches.filter(id=>toolPresentation[id].category===c)})).filter(g=>g.ids.length);
 const clear=()=>{setQuery('');setCategory('All tools');setExpanded(null)};
 const card=(id:PublicToolId)=>{const item=content[id],meta=toolPresentation[id];return <div className="tool-entry" key={id}><Link href={'/tools/'+id+'/'} className="panel feature tool-card" data-tone={meta.tone}><ToolCover id={id}/><h3>{item.title}</h3><p>{item.description}</p><div className="tool-card-end"><span className="category-tag">{meta.category}</span><b>Open tool <span aria-hidden="true" className="arrow-ne">↗</span></b></div></Link><button className="secondary quick-look" type="button" aria-expanded={expanded===id} aria-label={(expanded===id?'Hide preview for ':'Preview ')+item.title} onClick={()=>{setExpanded(v=>v===id?null:id)}}>{expanded===id?'Close preview':'Quick look'}<span aria-hidden="true">{expanded===id?'−':'+'}</span></button>{expanded===id&&<div className="inline-tool-preview"><ToolPreview id={id}/></div>}</div>};
 return <section id="intelligence-tools" className="tool-directory" aria-label="Find a catalog tool" data-view="gallery">
  <div className="directory-intro"><div><span className="workspace-kicker">01 / QUICK TOOLS</span><p>Choose one task, get a result, and download it. No setup required.</p></div><Link className="directory-studio-link" href="/studio/"><strong>Working on a complete catalog?</strong><span>Open Engineering Studio ↗</span></Link></div>
  <div className="directory-controls"><label className="directory-search">Search tools<span className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setExpanded(null)}} placeholder="SKU, CSV, barcode…" /></span></label>
  <div className="directory-toolbar"><div className="filter-group" role="group" aria-label="Filter by task">{toolCategories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>{setCategory(c);setExpanded(null)}}>{c}<span className="facet-count" aria-hidden="true">{searched.filter(id=>c==='All tools'||toolPresentation[id].category===c).length}</span></button>)}</div></div></div>
  <div className="directory-result"><span role="status">{matches.length} of {publicToolCount} tools</span>{(query||category!=='All tools')&&<button data-control-tone="warm" type="button" className="secondary small" onClick={clear}>Clear filters</button>}</div>
  {matches.length?<div className="directory-spread">{groups.map(g=><section className="directory-category" key={g.category} aria-label={g.category}><header><div><h2>{g.category}</h2><p>{categoryDescriptions[g.category as keyof typeof categoryDescriptions]}</p></div><span>{g.ids.length} {g.ids.length===1?'tool':'tools'}</span></header><div className="cards directory-cards">{g.ids.map(card)}</div></section>)}</div>:<div className="panel directory-empty"><h3>No matching tools</h3><p>Try another search or clear filters.</p><button data-control-tone="sample" onClick={clear}>Show all tools</button></div>}
 </section>
}
