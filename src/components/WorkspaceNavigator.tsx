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
  <div className="workspace-dashboard-top"><div><span className="workspace-kicker">CATALOG ENGINEERING / WORKSPACE</span><h1>Engineering Studio</h1><p>Choose a workspace for the job. Start with an example if you are new, or choose your existing workflow. Each keeps its own session; files stay in your browser.</p></div><Link href="/tools/" className="secondary workspace-tools-link">All quick tools ↗</Link></div>
  <nav className="workspace-switcher" aria-label="Choose a way to work">
   <a href="#studio-start" aria-current={mode==='update'?'page':undefined} data-workspace="update"><span className="workspace-index">01 / UPDATE</span><strong>One-time catalog update</strong><small>Have a current catalog and a supplier price file? Check changes before preparing a separate staging file.</small></a>
   {quality&&<a href="#quality-studio" aria-current={mode==='quality'?'page':undefined} data-workspace="quality"><span className="workspace-index">02 / QUALITY</span><strong>Catalog quality assurance</strong><small>Have one supplier file? Find missing or inconsistent data and review possible repairs.</small></a>}
   {workflow&&<a href="#workflow-studio" aria-current={mode==='workflow'?'page':undefined} data-workspace="workflow"><span className="workspace-index">{quality?'03':'02'} / WORKFLOW</span><strong>Repeat a workflow</strong><small>Do the same update regularly? Reuse saved settings and review each run.</small></a>}
   {readiness&&<a href="#readiness-studio" aria-current={mode==='readiness'?'page':undefined} data-workspace="readiness"><span className="workspace-index">MERCHANT READINESS</span><strong>Prepare for a channel</strong><small>Preparing a product file for a channel or moving catalogs? Check field coverage before proceeding.</small></a>}
  </nav><p className="merchant-workspace-help">Need help choosing or understanding file formats? <Link href="/help/">Read the short workflow guide</Link>. You can bookmark a workspace once selected.</p>
 </header>{children}</div>
}
