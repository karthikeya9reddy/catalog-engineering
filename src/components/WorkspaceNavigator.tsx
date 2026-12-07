'use client';
import {useSyncExternalStore,type ReactNode} from 'react';
import Link from './DocumentLink';

const subscribe=(listen:()=>void)=>{window.addEventListener('hashchange',listen);return()=>window.removeEventListener('hashchange',listen)};
const snapshot=()=>window.location.hash;
const serverSnapshot=()=>'';
export default function WorkspaceNavigator({workflow,quality,readiness=false,children}:{workflow:boolean;quality:boolean;readiness?:boolean;children:ReactNode}){
 const hash=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
 const mode=readiness&&hash.startsWith('#readiness-studio')?'readiness':quality&&hash.startsWith('#quality-')?'quality':workflow&&hash.startsWith('#workflow-studio')?'workflow':'update';
 return <div className="studio-shell dashboard-shell" data-workflow-enabled={workflow} data-quality-enabled={quality} data-active-workspace={mode}><header className="workspace-dashboard">
  <div className="workspace-dashboard-top"><div><span className="workspace-kicker">CATALOG ENGINEERING / WORKSPACE</span><h1>Engineering Studio</h1><p>Choose a workspace for the job. Each keeps its own session; files stay in your browser.</p></div><Link href="/tools/" className="secondary workspace-tools-link">All quick tools ↗</Link></div>
  <nav className="workspace-switcher" aria-label="Choose a way to work">
   <a href="#studio-start" aria-current={mode==='update'?'page':undefined} data-workspace="update"><span className="workspace-index">01 / UPDATE</span><strong>One-time catalog update</strong><small>Compare supplier costs, review changes, and prepare guarded staging.</small></a>
   {quality&&<a href="#quality-studio" aria-current={mode==='quality'?'page':undefined} data-workspace="quality"><span className="workspace-index">02 / QUALITY</span><strong>Catalog quality assurance</strong><small>Profile data, define quality rules and repair supplier metadata.</small></a>}
   {workflow&&<a href="#workflow-studio" aria-current={mode==='workflow'?'page':undefined} data-workspace="workflow"><span className="workspace-index">{quality?'03':'02'} / WORKFLOW</span><strong>Repeat a workflow</strong><small>Reuse recipes, process batches and review every run.</small></a>}
   {readiness&&<a href="#readiness-studio" aria-current={mode==='readiness'?'page':undefined} data-workspace="readiness"><span className="workspace-index">MERCHANT READINESS</span><strong>Prepare for a channel</strong><small>Check mapped fields or rehearse a catalog migration locally.</small></a>}
  </nav>
 </header>{children}</div>
}
