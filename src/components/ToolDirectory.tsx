'use client';
import {useClientReady} from './useClientReady';
import {useState,useSyncExternalStore} from 'react';
import ToolBookmarks from './ToolBookmarks';
import ToolPreview from './ToolPreview';
import ToolCover from './ToolCover';
import Link from './DocumentLink';
import {merchantGuidance} from './merchant-guidance';
import {publicToolContent as content,publicToolIds as allIds,publicToolCount,toolCategories,categoryDescriptions,toolPresentation,toolTasks,readDirectoryFragment,directoryFragment,OPERATIONS_ENABLED,searchPublicTools,type DirectoryView,type PublicToolId} from './tool-presentation';

const directoryEvent='ce-directory-navigation';
const subscribe=(listener:()=>void)=>{window.addEventListener('hashchange',listener);window.addEventListener(directoryEvent,listener);return()=>{window.removeEventListener('hashchange',listener);window.removeEventListener(directoryEvent,listener)}};
const snapshot=()=>window.location.hash;
const serverSnapshot=()=>'';
export default function ToolDirectory(){
 const clientReady=useClientReady();
 const [query,setQuery]=useState(''),[expanded,setExpanded]=useState<PublicToolId|null>(null),[goal,setGoal]=useState<PublicToolId|''>('');
 const {category,view}=readDirectoryFragment(useSyncExternalStore(subscribe,snapshot,serverSnapshot));
 const select=(nextCategory:typeof category,nextView:DirectoryView)=>{window.history.replaceState(window.history.state,'',directoryFragment(nextCategory,nextView));window.dispatchEvent(new Event(directoryEvent));setExpanded(null)};
 const setCategory=(next:typeof category)=>select(next,view);
 const normalized=query.trim().toLowerCase().replace(/\s+/g,' ');
 const terms=normalized.split(' ').filter(Boolean);
 // An exact tool name is a direct lookup, not a broad description search.
 const exact=allIds.filter(id=>content[id].title.toLowerCase()===normalized);
 const searched=OPERATIONS_ENABLED?searchPublicTools(query):exact.length?exact:allIds.filter(id=>{const meta=toolPresentation[id],item=content[id];return terms.every(q=>(item.title+' '+item.description+' '+meta.category+' '+meta.keywords+' '+toolTasks[id]+' '+merchantGuidance[id].goal).toLowerCase().includes(q))});
 const matches=searched.filter(id=>category==='All tools'||toolPresentation[id].category===category);
 const groups=toolCategories.filter(c=>c!=='All tools').map(c=>({category:c,ids:matches.filter(id=>toolPresentation[id].category===c)})).filter(g=>g.ids.length);
 const clear=()=>{setQuery('');setCategory('All tools');setExpanded(null)};
 const card=(id:PublicToolId)=>{const item=content[id],meta=toolPresentation[id];return <div className="tool-entry" key={id}><Link href={'/tools/'+id+'/'} className="panel feature tool-card" data-tone={meta.tone}><ToolCover id={id}/><h3>{item.title}</h3><p>{item.description}</p><div className="tool-card-end"><span className="category-tag">{meta.category}</span><b>Open tool <span aria-hidden="true" className="arrow-ne">↗</span></b></div></Link><button className="secondary quick-look" type="button" aria-expanded={expanded===id} aria-label={(expanded===id?'Hide preview for ':'Preview ')+item.title} onClick={()=>{setExpanded(v=>v===id?null:id)}}>{expanded===id?'Close preview':'Quick look'}<span aria-hidden="true">{expanded===id?'−':'+'}</span></button>{expanded===id&&<div className="inline-tool-preview"><ToolPreview id={id}/></div>}</div>};
 return <section id="intelligence-tools" className="tool-directory" aria-label="Find a catalog tool" data-view={view}>
  <div className="directory-intro"><p>Find a task below. Each tool guides you from file to result.</p><Link className="directory-studio-link" href="/studio/"><strong>Complete catalog update?</strong><span>Open Engineering Studio ↗</span></Link></div>
  <details className="studio-disclosure merchant-task-finder"><summary>Not sure which tool to use? Find one by your task</summary><p>Choose what you want to accomplish. You can browse the full directory without using this guide.</p><label>I want to…<select disabled={!clientReady} value={goal} onChange={e=>setGoal(allIds.find(id=>id===e.target.value)??'')}><option value="">Choose a task</option>{toolCategories.filter(c=>c!=='All tools').map(c=><optgroup key={c} label={c}>{allIds.filter(id=>toolPresentation[id].category===c).map(id=><option key={id} value={id}>{merchantGuidance[id].goal}</option>)}</optgroup>)}</select></label>{goal&&<div className="notice"><strong>{content[goal].title}</strong><p>{merchantGuidance[goal].inputs}</p><p>{merchantGuidance[goal].next}</p><Link href={'/tools/'+goal+'/'}>Open {content[goal].title} →</Link></div>}<p>For a full supplier update, recurring task or channel preparation, <Link href="/studio/">choose a workspace in Engineering Studio</Link>.</p></details>
  <ToolBookmarks/><div className="directory-controls"><label className="directory-search">Search tools<span className="search-box"><span aria-hidden="true">⌕</span><input disabled={!clientReady} type="search" value={query} onChange={e=>{setQuery(e.target.value);setExpanded(null)}} placeholder="e.g. find duplicate products" aria-describedby="directory-search-help" /></span></label><p id="directory-search-help" className="directory-search-help">Search by tool name or task, then narrow by category.</p>
  <div className="directory-toolbar"><div className="filter-group" role="group" aria-label="Filter by task">{toolCategories.map(c=><button key={c} type="button" aria-pressed={category===c} onClick={()=>{setCategory(c);setExpanded(null)}}>{c}<span className="facet-count" aria-hidden="true">{searched.filter(id=>c==='All tools'||toolPresentation[id].category===c).length}</span></button>)}</div></div></div>
  <div className="directory-result"><span role="status">{matches.length} of {publicToolCount} tools</span><div className="directory-result-actions">{(query||category!=='All tools')&&<button data-control-tone="warm" type="button" className="secondary small" onClick={clear}>Clear filters</button>}<div className="directory-layout-options" role="group" aria-label="Tool display"><button type="button" className="secondary small" aria-pressed={view==='gallery'} onClick={()=>select(category,'gallery')}>Illustrated gallery</button><button type="button" className="secondary small" aria-pressed={view==='compact'} onClick={()=>select(category,'compact')}>Compact list</button></div></div></div>
  {matches.length?<div className="directory-spread">{groups.map(g=><section className="directory-category" key={g.category} aria-label={g.category}><header><div><h2>{g.category}</h2><p>{categoryDescriptions[g.category as keyof typeof categoryDescriptions]}</p></div><span>{g.ids.length} {g.ids.length===1?'tool':'tools'}</span></header>{view==='gallery'?<div className="cards directory-cards">{g.ids.map(card)}</div>:<ul className="directory-compact-list">{g.ids.map(id=><li key={id}><Link href={'/tools/'+id+'/'}><span><strong>{merchantGuidance[id].goal}</strong><small>{content[id].title} · {toolTasks[id]}</small></span><span className="directory-compact-action">Open <span aria-hidden="true">↗</span></span></Link></li>)}</ul>}</section>)}</div>:<div className="panel directory-empty"><h3>No matching tools</h3><p>{searched.length&&category!=='All tools'?'Matches exist in other categories.':'Try another search or clear filters.'}</p>{searched.length>0&&category!=='All tools'&&<button className="secondary" type="button" onClick={()=>setCategory('All tools')}>Search all categories</button>}<button data-control-tone="sample" onClick={clear}>Show all tools</button></div>}
 </section>
}
