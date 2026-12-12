'use client';
import {useEffect,useRef,useState} from 'react';
import {LocalWorker,download} from './client';
import {useToolClientReady} from './useClientReady';
import {ToolFileInput,ToolInputPreview} from './ToolInputPreview';
import {ToolJourneyNav,ToolJourneyPanel,useToolJourney} from './ToolJourney';
import {ReviewSession,type Scope,type Snapshot,type Decision} from '../engine/operations-review/session';
import type {ReviewInput,ReviewResult} from '../engine/operations-review/integrated';
import {filterIssues,issueCounts,makeDecision,detailFor,type Issue} from '../engine/operations-review/evidence';
import {confirmScope,reviewChecklist,diagnosticPacket,type ScopeReview,type ReviewPurpose} from '../engine/operations-review/review';
import {saveBookmark,loadBookmark,clearOperationsConfig,parseBookmark,type ReviewBookmark} from '../engine/operations-review/config';
import type {Table} from '../engine/data';
const sample=(text:string,name:string)=>new File([text],name,{type:'text/csv'});
const currencies=['USD','EUR','GBP','INR'];
export default function OperationsReview(){
 const ready=useToolClientReady(),worker=useRef<LocalWorker|null>(null),session=useRef<ReviewSession|null>(null),generation=useRef(0);
 const [purpose,setPurpose]=useState<ReviewPurpose>('inspect'),[source,setSource]=useState<Table|null>(null),[candidate,setCandidate]=useState<Table|null>(null),[identity,setIdentity]=useState(''),[otherIdentity,setOtherIdentity]=useState(''),[required,setRequired]=useState<string[]>([]),[cost,setCost]=useState(''),[otherCost,setOtherCost]=useState(''),[curr,setCurr]=useState(''),[otherCurr,setOtherCurr]=useState(''),[unit,setUnit]=useState(''),[otherUnit,setOtherUnit]=useState(''),[threshold,setThreshold]=useState('1500'),[confirmed,setConfirmed]=useState(false);
 const [result,setResult]=useState<ReviewResult|null>(null),[snapshot,setSnapshot]=useState<Snapshot|null>(null),[confirmation,setConfirmation]=useState<ScopeReview>(),[checklist,setChecklist]=useState<Awaited<ReturnType<typeof reviewChecklist>>|null>(null),[decisions,setDecisions]=useState<Decision[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[stale,setStale]=useState(false),[query,setQuery]=useState(''),[page,setPage]=useState(0),[selected,setSelected]=useState<Issue|null>(null),[detailConsent,setDetailConsent]=useState(false),[label,setLabel]=useState(''),[configText,setConfigText]=useState(''),[imported,setImported]=useState<ReviewBookmark|null>(null),[notice,setNotice]=useState('');
 const detailButton=useRef<HTMLButtonElement|null>(null),offer=useRef<string|null>(null),accepting=useRef(false);
 const [hasOffer,setHasOffer]=useState(false);
 const journey=useToolJourney(!!source&&(purpose==='inspect'||!!candidate),!!result);
 function invalidate(){offer.current=null;accepting.current=false;setHasOffer(false);generation.current++;worker.current?.cancel();session.current?.close();session.current=null;setBusy(false);setStale(!!result||!!snapshot);setResult(null);setSnapshot(null);setConfirmation(undefined);setChecklist(null);setDecisions([]);setSelected(null);setDetailConsent(false);setConfirmed(false);setError('');setPage(0)}
 function clear(){invalidate();setSource(null);setCandidate(null);setIdentity('');setOtherIdentity('');setCost('');setOtherCost('');setRequired([]);setCurr('');setOtherCurr('');setUnit('');setOtherUnit('');setThreshold('1500');setQuery('');setStale(false);setNotice('');setLabel('');setConfigText('');setImported(null)}
 useEffect(()=>{const channel=new BroadcastChannel('catalog-lifecycle');channel.onmessage=e=>{if(e.data==='clear'){generation.current++;worker.current?.cancel();session.current?.close();session.current=null;setBusy(false);setSource(null);setCandidate(null);setIdentity('');setOtherIdentity('');setCost('');setOtherCost('');setRequired([]);setCurr('');setOtherCurr('');setUnit('');setOtherUnit('');setThreshold('1500');setQuery('');setPage(0);setStale(false);setResult(null);setSnapshot(null);setConfirmation(undefined);setChecklist(null);setDecisions([]);setSelected(null);setDetailConsent(false);setConfirmed(false);setError('');setLabel('');setConfigText('');setImported(null);setNotice('Local review cleared.')}};return()=>{channel.close();generation.current++;worker.current?.cancel();session.current?.close()}},[]);
 useEffect(()=>{
  if(location.hash!=='#operations-review'||!window.opener)return;
  const opener=window.opener as Window;let timer:ReturnType<typeof setTimeout>|undefined;
  const receive=async(e:MessageEvent)=>{
   if(e.origin!==location.origin||e.source!==opener)return;
   if(e.data?.kind==='CE_REVIEW_OFFER'&&typeof e.data.nonce==='string'&&/^[a-f0-9-]{36}$/.test(e.data.nonce)){
    offer.current=e.data.nonce;setHasOffer(true);if(timer)clearTimeout(timer);timer=setTimeout(()=>{offer.current=null;accepting.current=false;setHasOffer(false);setNotice('Inspector handoff expired; reselect files or rerun.')},45000);return;
   }
   if(!accepting.current||!offer.current||e.data?.nonce!==offer.current)return;
   if(e.data.kind!=='CE_REVIEW_PAYLOAD'&&e.data.kind!=='CE_REVIEW_REJECT')return;
   offer.current=null;accepting.current=false;setHasOffer(false);if(timer)clearTimeout(timer);
   if(e.data.kind==='CE_REVIEW_REJECT'){setNotice('Inspector result changed; rerun the original tool.');return}
   const n=++generation.current;worker.current?.cancel();session.current?.close();session.current=null;setBusy(true);setResult(null);setSnapshot(null);setChecklist(null);setConfirmation(undefined);setDecisions([]);setSelected(null);setConfirmed(false);setSource(null);setCandidate(null);setPurpose('inspect');setIdentity('');setRequired([]);setStale(false);
   try{const value=await (worker.current??=new LocalWorker()).run<{table:Table;summary:string}>('review-handoff-verify',e.data.payload);
    if(n===generation.current){setSource(value.table);setNotice('Current inspector result verified locally: '+value.summary+'. Select scope and rerun required checks.')}
   }catch{if(n===generation.current)setNotice('Unsupported or stale inspection; rerun or select original file.')}finally{if(n===generation.current)setBusy(false)}
  };
  window.addEventListener('message',receive);opener.postMessage({kind:'CE_REVIEW_READY'},location.origin);
  return()=>{window.removeEventListener('message',receive);if(timer)clearTimeout(timer);offer.current=null;accepting.current=false};
 },[]);
 async function load(f:File,second=false){
  invalidate();if(second){setCandidate(null);setOtherIdentity('');setOtherCost('')}else{setSource(null);setIdentity('');setCost('');setRequired([])}
  if(!/\.csv$/i.test(f.name)){setError('Choose a CSV file for this review.');return}
  const n=generation.current;setBusy(true);
  try{const t=await (worker.current??=new LocalWorker()).parse(f,'',',');if(n!==generation.current)return;if(second)setCandidate(t);else setSource(t)}
  catch(e){if(n===generation.current)setError(e instanceof Error?e.message:'Unable to read source')}finally{if(n===generation.current)setBusy(false)}
 }
 async function example(){
  clear();const n=generation.current;setBusy(true);
  try{const w=worker.current??=new LocalWorker(),t=await w.parse(sample('SKU,Title,Cost\n001,Sample tee,20.00\n002,Sample hat,15.00\n','practice.csv'),'',',');if(n!==generation.current)return;
   const c=purpose==='compare'?await w.parse(sample('SKU,Title,Cost\n001,Sample tee,23.00\n002,Sample hat,15.00\n','practice-candidate.csv'),'',','):null;if(n!==generation.current)return;
   setSource(t);setCandidate(c);setIdentity('SKU');setOtherIdentity('SKU');setRequired(['Title']);setCost('Cost');setOtherCost('Cost');setCurr('USD');setOtherCurr('USD');setUnit('item');setOtherUnit('item');setNotice('Synthetic practice inputs loaded. Review settings and explicitly confirm before running.');
  }catch(e){if(n===generation.current)setError(String(e))}finally{if(n===generation.current)setBusy(false)}
 }
 async function run(){
  if(!source||!confirmed||purpose==='compare'&&!candidate)return;
  generation.current++;worker.current?.cancel();session.current?.close();setResult(null);setSnapshot(null);setChecklist(null);setConfirmation(undefined);setDecisions([]);setSelected(null);setPage(0);setError('');setBusy(true);
  const n=generation.current,w=worker.current??=new LocalWorker(),s=new ReviewSession(()=>w.cancel());session.current=s;
  const input:ReviewInput=purpose==='inspect'?{purpose,source,identity,required,confirmed:true}:{purpose,source,candidate:candidate!,identity,candidateIdentity:otherIdentity,cost,candidateCost:otherCost,currency:curr,candidateCurrency:otherCurr,unit,candidateUnit:otherUnit,thresholdBps:Number(threshold),confirmed:true};
  try{
   const scope=await w.run<Scope>('review-bind',{input,revision:1});if(n!==generation.current)return;
   if(!await s.select(scope)||n!==generation.current)return;
   const job=s.start(),r=await w.run<ReviewResult>('review-run',{input,job});if(n!==generation.current)return;
   if(!s.complete(job,r.evidence,r.complete))throw Error('Current evidence could not be verified');
   const snap=s.current(),check=await reviewChecklist(snap,purpose);if(n!==generation.current)return;
   setResult(r);setSnapshot(snap);setChecklist(check);setStale(false);
  }catch(e){if(n===generation.current)setError(e instanceof Error?e.message:'Review failed; rerun')}finally{if(n===generation.current)setBusy(false)}
 }
 async function review(){
  if(!snapshot)return;const n=generation.current;try{const c=await confirmScope(snapshot,true),check=await reviewChecklist(snapshot,purpose,c);if(n===generation.current){setConfirmation(c);setChecklist(check)}}catch(e){if(n===generation.current)setError(String(e))}
 }
 async function decide(item:Issue,kind:Decision['kind']){
  if(!snapshot)return;const n=generation.current;try{const decision=await makeDecision(item,snapshot.revision,kind);if(n===generation.current)setDecisions(d=>[...d.filter(x=>x.issueKey!==decision.issueKey),decision])}catch(e){if(n===generation.current)setError(String(e))}
 }
 async function report(){
  if(!snapshot||!result)return;const n=generation.current;try{const p=await diagnosticPacket(snapshot,purpose,result.issues,decisions,confirmation,detailConsent?{previewed:true,confirmed:true}:undefined);if(n===generation.current)download(p.filename,p.data)}catch(e){if(n===generation.current)setError('Report unavailable; retry. '+String(e))}
 }
 const select=(name:string,value:string,set:(v:string)=>void,t:Table|null)=><label>{name}<select disabled={busy} value={value} onChange={e=>{invalidate();set(e.target.value)}}><option value="">Select column</option>{t?.headers.map(h=><option key={h}>{h}</option>)}</select></label>;
 const currencySelect=(name:string,value:string,set:(v:string)=>void)=><label>{name}<select disabled={busy} value={value} onChange={e=>{invalidate();set(e.target.value)}}><option value="">Select currency</option>{currencies.map(c=><option key={c}>{c}</option>)}</select></label>;
 const filtered=filterIssues(result?.issues??[],decisions,{query}),counts=issueCounts(result?.issues??[]);
 function resume(bookmark:ReviewBookmark){clear();setPurpose(bookmark.goal==='compare'?'compare':'inspect');setLabel(bookmark.label);setNotice('Configuration only. Reselect files and mappings and rerun all checks.')}
 function storageError(){setNotice('Local storage unavailable or invalid; continue in memory. No evidence restored.')}
 return <section id="operations-review" className="panel stack" aria-label="Catalog operations and release review">
  <h2>Review selected catalog evidence</h2>{hasOffer&&<div className="notice"><p>An inspector result is available from the window you explicitly opened. This does not restore a completed review.</p><button type="button" disabled={busy} onClick={()=>{if(offer.current&&window.opener){accepting.current=true;window.opener.postMessage({kind:'CE_REVIEW_ACCEPT',nonce:offer.current},location.origin)}}}>Use current inspector source</button></div>}<p>Local diagnostic review only. It does not approve a release or authorize a store import. Existing Catalog Guard remains independent.</p>
  <label>What are you reviewing?<select value={purpose} disabled={!ready||busy} onChange={e=>{clear();setPurpose(e.target.value as ReviewPurpose)}}><option value="inspect">Inspect a catalog</option><option value="compare">Compare proposed supplier costs</option></select></label>
  <ToolJourneyNav journey={journey}/>
  <ToolJourneyPanel journey={journey} index={0}><p>Select original comma-delimited CSV files, maximum 10 MiB each and 25,000 records. No upload.</p><button className="secondary" type="button" disabled={!ready||busy} onClick={()=>void example()}>Load practice example</button><ToolFileInput label="Source CSV" accept=".csv" busy={!ready||busy} onFile={f=>void load(f)} table={source}/>{source&&<ToolInputPreview label="First file" table={source}/>}
  {purpose==='compare'&&<><ToolFileInput label="Candidate CSV" accept=".csv" busy={!ready||busy} onFile={f=>void load(f,true)} table={candidate}/>{candidate&&<ToolInputPreview label="Second file" table={candidate}/>}</>}</ToolJourneyPanel>
  <ToolJourneyPanel journey={journey} index={1}><h3>Confirm scope and run checks</h3>{select('Source identity column',identity,setIdentity,source)}
  {purpose==='inspect'?<fieldset><legend>Required fields for this review</legend>{source?.headers.map(h=><label key={h}><input type="checkbox" checked={required.includes(h)} disabled={busy} onChange={e=>{invalidate();setRequired(v=>e.target.checked?[...v,h]:v.filter(x=>x!==h))}}/>{h}</label>)}</fieldset>:<>{select('Candidate identity column',otherIdentity,setOtherIdentity,candidate)}{select('Source cost',cost,setCost,source)}{select('Candidate cost',otherCost,setOtherCost,candidate)}{currencySelect('Source currency',curr,setCurr)}{currencySelect('Candidate currency',otherCurr,setOtherCurr)}<label>Source cost unit<input maxLength={40} value={unit} disabled={busy} onChange={e=>{invalidate();setUnit(e.target.value)}}/></label><label>Candidate cost unit<input maxLength={40} value={otherUnit} disabled={busy} onChange={e=>{invalidate();setOtherUnit(e.target.value)}}/></label><label>Maximum increase (basis points; 1500 = 15%)<input type="number" min="0" max="100000" value={threshold} disabled={busy} onChange={e=>{invalidate();setThreshold(e.target.value)}}/></label></>}
  <label><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>{if(!e.target.checked)invalidate();else setConfirmed(true)}}/> I confirm these roles, exact identity namespace and selected fields. No inferred matching.</label><button type="button" disabled={!ready||busy||!confirmed||!source||!identity||(purpose==='inspect'?!required.length:!candidate||!otherIdentity||!cost||!otherCost||!curr||!otherCurr||!unit||!otherUnit)} onClick={()=>void run()}>Run selected checks</button></ToolJourneyPanel>
  {busy&&<p role="status">Processing locally… <button type="button" className="secondary" onClick={invalidate}>Cancel</button></p>}{error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}{stale&&<p role="status">STALE — inputs or settings changed; run checks again.</p>}
  <ToolJourneyPanel journey={journey} index={2}>{result&&snapshot&&checklist&&<><h3>Current review</h3><p role="status">{checklist.status}. {checklist.limitation}</p><p>Selected input records: {result.coverage.inputRecords.join(' and ')}. Required predicates:</p><ul>{checklist.predicates.map(p=><li key={p.id}>{p.id}: {p.status} — {snapshot.evidence.find(e=>e.checkId===p.id)?.summary??'Evidence unavailable'}</li>)}</ul>
   {result.impact&&<details open><summary>Change impact</summary><p>{result.impact.limitation}</p><ul>{Object.entries(result.impact.baseline.counts).map(([k,v])=><li key={k}>{k}: {v}</li>)}</ul><p>Supplier unmatched: {result.impact.supplierDiagnostics.unmatched}; excluded: {result.impact.supplierDiagnostics.excluded}; invalid: {result.impact.supplierDiagnostics.invalid}.</p><p>Unknown monetary comparisons: {result.impact.baseline.monetaryUnknown}.</p>{result.impact.baseline.groups.map(g=><p key={g.currency+g.unit}>{g.currency} / {g.unit} · {g.records} matched records · baseline {g.baseline} · proposed {g.candidate} · delta {g.delta}</p>)}<p>{result.impact.baseline.limitation}</p></details>}
   <h3>Issue queue</h3><p>{counts.issues} issue entries; {counts.uniqueKnownRecords} distinct known record references; {counts.unknownReferenceIssues} aggregate-only entries. {counts.limitedDetail?'Details are limited.':''}</p><label>Filter issues<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);setSelected(null)}}/></label><ul>{filtered.slice(page*20,page*20+20).map(item=><li key={item.key}><button type="button" className="secondary" onClick={e=>{detailButton.current=e.currentTarget;setSelected(item)}}>{item.checkId} · {item.reference?item.reference.artifactId+' record '+item.reference.record:'aggregate'} · {decisions.find(d=>d.issueKey===item.key)?.kind??'UNREVIEWED'}</button></li>)}</ul><div><button type="button" className="secondary" disabled={!page} onClick={()=>{setPage(p=>p-1);setSelected(null)}}>Previous</button> <button type="button" className="secondary" disabled={(page+1)*20>=filtered.length} onClick={()=>{setPage(p=>p+1);setSelected(null)}}>Next</button></div>
   {selected&&<section className="notice" aria-label="Selected evidence"><h4>{selected.checkId}</h4><p>{detailFor(result.issues,selected.key,{revision:snapshot.revision,scopeKey:snapshot.scopeKey!}).message}</p><p>{selected.reference?selected.reference.artifactId+' logical record '+selected.reference.record:'Exact record unavailable; inspect the aggregate evidence.'}</p><button type="button" className="secondary" onClick={()=>void decide(selected,'ACKNOWLEDGED')}>Acknowledge (does not clear blocker)</button> <button type="button" className="secondary" onClick={()=>void decide(selected,'NEEDS_ACTION')}>Needs action</button> <button type="button" className="secondary" onClick={()=>{setSelected(null);detailButton.current?.focus()}}>Back to issue list</button></section>}
   <p>Review includes only the selected files and fields. Unknowns and failures cannot be cleared by acknowledgement. No records are created, deleted, or exported for commerce.</p><button type="button" onClick={()=>void review()}>Confirm review of included and excluded scope</button>
   <details><summary>Diagnostic packet</summary><p>Summary excludes raw rows, filenames, identifiers, hashes, notes and business monetary totals. Optional detail adds severity, outcome and up to 100 record references only.</p><label><input type="checkbox" checked={detailConsent} onChange={e=>setDetailConsent(e.target.checked)}/> Include the described bounded record references</label><button type="button" className="secondary" onClick={()=>void report()}>Download diagnostic JSON (not for import)</button></details>
  </>}</ToolJourneyPanel>
  <details><summary>Optional local configuration bookmark</summary><p>Only label, goal and input step are saved, never files, mappings, outcomes, decisions or approval. Reload requires original files and new checks.</p><label>Bookmark label<input maxLength={80} value={label} onChange={e=>setLabel(e.target.value)}/></label><button type="button" className="secondary" onClick={()=>{try{saveBookmark({schemaVersion:1,label,goal:purpose,step:'inputs'},true);setNotice('Configuration saved locally by your choice.')}catch{storageError()}}}>Save configuration on this device</button> <button type="button" className="secondary" onClick={()=>{try{const b=loadBookmark();if(b)resume(b);else setNotice('No saved configuration.')}catch{storageError()}}}>Resume saved configuration</button> <button type="button" className="secondary" onClick={()=>{try{clearOperationsConfig();setNotice('Local operations bookmark deleted.')}catch{storageError()}}}>Delete bookmark</button>
  <label>Portable configuration JSON<textarea value={configText} maxLength={65536} onChange={e=>{setConfigText(e.target.value);setImported(null)}}/></label><button className="secondary" type="button" onClick={()=>{try{setImported(parseBookmark(configText));setNotice('Review the imported configuration before using.')}catch(e){setImported(null);setNotice(String(e))}}}>Preview configuration</button>{imported&&<><p>{imported.label} · {imported.goal} · inputs only</p><button type="button" className="secondary" onClick={()=>resume(imported)}>Use configuration (no evidence restored)</button></>}</details>
  <button type="button" className="secondary" onClick={clear}>Clear review session</button>
 </section>
}
