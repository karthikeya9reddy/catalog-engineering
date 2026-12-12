'use client';
import {useExpertControls} from './useExpertControls';
import {useSyncExternalStore,type ReactNode} from 'react';
import Link from './DocumentLink';

const subscribe=(listen:()=>void)=>{window.addEventListener('hashchange',listen);return()=>window.removeEventListener('hashchange',listen)};
const snapshot=()=>window.location.hash;
const serverSnapshot=()=>'';
export default function WorkspaceNavigator({workflow,quality,readiness=false,operations=false,children}:{workflow:boolean;quality:boolean;readiness?:boolean;operations?:boolean;children:ReactNode}){
 const [allControls]=useExpertControls();
 const hash=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
 const mode=operations&&hash.startsWith('#operations-review')?'operations':readiness&&hash.startsWith('#readiness-studio')?'readiness':quality&&hash.startsWith('#quality-')?'quality':workflow&&hash.startsWith('#workflow-studio')?'workflow':'update';
 return <div className="studio-shell dashboard-shell" data-workflow-enabled={workflow} data-quality-enabled={quality} data-active-workspace={mode} data-shopify-active={hash==='#shopify-preflight'} data-expert-controls={allControls}><header className="workspace-dashboard">
  <div className="workspace-dashboard-top"><div><span className="workspace-kicker">CATALOG ENGINEERING / WORKSPACE</span><h1>Engineering Studio</h1><p>Choose the job you want to complete. Each workspace keeps its own local session.</p></div><Link href="/tools/" className="secondary workspace-tools-link">All quick tools ↗</Link></div>
  <p className="workspace-nav-lead">What are you working on?</p><nav className="workspace-switcher" aria-label="Choose a way to work">
   <a href="#studio-start" aria-current={mode==='update'?'page':undefined} data-workspace="update"><span className="workspace-index">01 / UPDATE</span><strong>One-time catalog update</strong><small>Compare supplier prices and safely prepare an update.</small></a>
   {quality&&<a href="#quality-studio" aria-current={mode==='quality'?'page':undefined} data-workspace="quality"><span className="workspace-index">02 / QUALITY</span><strong>Catalog quality assurance</strong><small>Find and review problems in one supplier file.</small></a>}
   {workflow&&<a href="#workflow-studio" aria-current={mode==='workflow'?'page':undefined} data-workspace="workflow"><span className="workspace-index">{quality?'03':'02'} / WORKFLOW</span><strong>Repeat a workflow</strong><small>Reuse saved settings for recurring updates.</small></a>}
   {readiness&&<a href="#readiness-studio" aria-current={mode==='readiness'?'page':undefined} data-workspace="readiness"><span className="workspace-index">MERCHANT READINESS</span><strong>Prepare for a channel</strong><small>Check a product file for a channel or migration.</small></a>}
   {operations&&<a href="#operations-review" aria-current={mode==='operations'?'page':undefined} data-workspace="operations"><span className="workspace-index">OPERATIONS REVIEW</span><strong>Review selected catalog changes</strong><small>Inspect current evidence and review scope before separate release decisions.</small></a>}
  </nav><p className="merchant-workspace-help">Need help choosing or understanding file formats? <Link href="/help/">Read the short workflow guide</Link>. You can bookmark a workspace once selected.</p>
 </header>{children}</div>
}
