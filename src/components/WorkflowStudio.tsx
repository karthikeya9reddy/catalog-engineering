'use client';
import {offerExistingReview} from './existing-review-handoff';
import {OPERATIONS_ENABLED} from '../engine/operations-review/file-content';
import {useExpertControls} from './useExpertControls';
import StudioSourcePreview from './StudioSourcePreview';
import {useEffect,useMemo,useRef,useState} from 'react';
import {validateHandoff} from './workflow-handoff';
import {LocalWorker,download} from './client';
import {demoBase,demoSupplier} from './studio-example';
import {qualityStorageEpoch,revokeQualityStorage} from '../engine/quality/storage-epoch';
import {QUALITY_ENABLED} from '../engine/quality/profile';
import {importQualityConfig} from '../engine/quality/schema';
import {listQualityConfigs,saveQualityConfig,clearProjectQualityConfigs,type QualityConfiguration} from '../engine/quality/config';
import {pinQuality,resolvedQuality,portableQualityRecipe,importQualityRecipe} from '../engine/workflow/quality-config';
import type {References} from '../engine/quality/report';
import {decimal} from '../engine/data';
import {compileRecipe,createRecipe,type Recipe, type Step} from '../engine/workflow/recipe';
import {importRecipe,portableRecipe,saveConfig,listConfig,deleteConfig,clearProjectConfig,headerSignature,mappingDraft,type MappingProfile,type ConfigRecord} from '../engine/workflow/library';
import {BatchQueue,type BatchSnapshot,type BatchJob} from '../engine/workflow/batch';
import type {Binding,WorkflowRequest,WorkflowResult} from '../engine/workflow/runner';
import {WorkflowSession,type SessionSnapshot} from './workflow-session';
import type {Mapping} from '../engine/operations';
import type {Table} from '../engine/data';
import type {WorkflowApproval,exportWorkflow} from '../engine/workflow/report';
import {reportText} from '../engine/workflow/report-text';
import {runHealth,simulate} from '../engine/workflow/analysis';
import {emptySuite,SuiteEditor} from './intelligence/StudioIntelligence';
import type {Suite} from '../engine/intelligence/suite';
const projectId='workflow-local-project';
const emptyMapping:Mapping={sku:'',gtin:'',cost:'',quantity:'',trusted:false};
type Draft={file?:File;table?:Table;mapping:Mapping;confirmed:boolean;namespace:string;unit:string;currency:string;sheet:string;revision:number};
const blank=():Draft=>({mapping:{...emptyMapping},confirmed:false,namespace:'',unit:'each',currency:'USD',sheet:'',revision:1});
type FrozenDraft=Omit<Draft,'table'>;
type FrozenJob={sources:Record<string,FrozenDraft>;reference?:{file:File;sheet:string;bindings:Record<string,string[]>}};
const boundReferences=(table:Table|undefined,bindings:Record<string,string[]>):References=>table?Object.fromEntries(Object.entries(bindings).filter(([,cols])=>cols.length&&cols.every(c=>table.headers.includes(c))).map(([id,columns])=>[id,{table,columns}])):{};
const initialBatch:BatchSnapshot={jobs:[],active:null,activeId:null,running:false};
const currencyOptions=['USD','EUR','GBP','INR'];
export default function WorkflowStudio(){
 const [allControls,setAllControls]=useExpertControls();
 const [recipe,setRecipe]=useState<Recipe>(()=>createRecipe(projectId,emptySuite)),[suite,setSuite]=useState<Suite>(emptySuite),[drafts,setDrafts]=useState<Record<string,Draft>>({}),[choices,setChoices]=useState<Record<string,string>>({}),[exclusions,setExclusions]=useState<Record<string,string>>({});
 const [state,setState]=useState<SessionSnapshot>({phase:'DRAFT',revision:0}),[batch,setBatch]=useState<BatchSnapshot>(initialBatch),[message,setMessage]=useState(''),[loading,setLoading]=useState(false),[consent,setConsent]=useState(false),[library,setLibrary]=useState<ConfigRecord[]>([]),[savedRevision,setSavedRevision]=useState(0),[page,setPage]=useState(0),[approval,setApproval]=useState<WorkflowApproval|null>(null),[warnings,setWarnings]=useState(false),[confirmedReview,setConfirmedReview]=useState(false),[exportedReport,setExportedReport]=useState(''),[detail,setDetail]=useState(false),[reviewJob,setReviewJob]=useState<string|null>(null);
 const [qualityConfig,setQualityConfig]=useState<QualityConfiguration|null>(null),[qualitySlot,setQualitySlot]=useState(''),[qualityWarningDigest,setQualityWarningDigest]=useState<string|undefined>();
 const [qualityReference,setQualityReference]=useState<{file:File;table:Table}|null>(null),[qualityReferenceSheet,setQualityReferenceSheet]=useState(''),[qualityReferenceBindings,setQualityReferenceBindings]=useState<Record<string,string[]>>({});
 const [configBusy,setConfigBusy]=useState(false),[sampleActive,setSampleActive]=useState(false);
 const [sourceView,setSourceView]=useState<{source:string;row:number}|null>(null);
 const sourceHeading=useRef<HTMLHeadingElement|null>(null);
 useEffect(()=>{if(sourceView)sourceHeading.current?.focus()},[sourceView]);
 const qualityEpoch=useRef<string|null>(null),worker=useRef<LocalWorker|null>(null),session=useRef<WorkflowSession|null>(null),queue=useRef<BatchQueue<FrozenJob>|null>(null),generation=useRef(0);
 const w=()=>worker.current??(worker.current=new LocalWorker());
 const runSession=()=>session.current??(session.current=new WorkflowSession(setState,w()));
 const processing=loading||state.phase==='RUNNING'||state.phase==='VALIDATING'||batch.running;
 const busy=processing||configBusy;
 function invalidate(clearDecisions=true){setQualityWarningDigest(undefined);setLoading(false);setSourceView(null);setApproval(null);setWarnings(false);setConfirmedReview(false);setExportedReport('');setDetail(false);generation.current++;runSession().edit();setMessage('');setPage(0);if(clearDecisions){setReviewJob(null);queue.current?.releaseDetail();setChoices({});setExclusions({})}}
 function reset(){qualityEpoch.current=null;setQualityReference(null);setQualityReferenceSheet('');setQualityReferenceBindings({});setQualityConfig(null);setQualitySlot('');setQualityWarningDigest(undefined);setSampleActive(false);setConfigBusy(false);setSourceView(null);setReviewJob(null);setApproval(null);setWarnings(false);setConfirmedReview(false);setExportedReport('');setDetail(false);generation.current++;worker.current?.cancel();session.current?.edit();queue.current?.stop();queue.current=null;setBatch(initialBatch);setState({phase:'DRAFT',revision:0});setDrafts({});setChoices({});setExclusions({});setLoading(false);setLibrary([]);setConsent(false);setSavedRevision(0);setSuite(emptySuite);setRecipe(createRecipe(projectId,emptySuite));setMessage('Local workflow reset; rebind files.')}
 useEffect(()=>{
  const c=new BroadcastChannel('catalog-lifecycle');
  c.onmessage=e=>{if(e.data==='clear'||e.data==='workflow-project-clear')reset()};
  const opener=window.opener as Window|null;
  const receive=(e:MessageEvent)=>{
   if(!opener||e.origin!==window.location.origin||e.source!==opener||e.data?.kind!=='CE_WORKFLOW_HANDOFF')return;
   window.removeEventListener('message',receive);
   try{
    const h=validateHandoff(e.data),next=createRecipe(projectId,emptySuite),[base,supplier]=next.slots;
    next.steps=next.steps.map(s=>s.kind==='RUN_POLICIES'?{...s,config:{...s.config,currency:h.mapping.currency}}:s);
    reset();setRecipe(next);setSavedRevision(0);setDrafts({
     [base.id]:{...blank(),table:h.tables[0],mapping:{...emptyMapping,sku:h.mapping.baselineKey,cost:h.mapping.baselineCost},currency:h.mapping.currency},
     [supplier.id]:{...blank(),table:h.tables[1],mapping:{...emptyMapping,sku:h.mapping.supplierKey,cost:h.mapping.supplierCost},currency:h.mapping.currency}
    });setMessage('Local inputs received as a draft. Confirm declarations. Reselect original files before batch processing.');
   }catch(e){setMessage(e instanceof Error?e.message:'Unsupported handoff; rebind files.')}
   window.opener=null;
  };
  if(opener){window.addEventListener('message',receive);opener.postMessage({kind:'CE_WORKFLOW_READY'},window.location.origin)}
  return()=>{worker.current?.cancel();c.close();window.removeEventListener('message',receive)};
 },[]);
 function updateRecipe(change:Partial<Recipe>){invalidate();if(queue.current){queue.current.stop();queue.current=null;setBatch(initialBatch)}setRecipe(r=>({...r,...change,revision:r.revision+1}));if(change.slots)setDrafts(d=>Object.fromEntries(Object.entries(d).filter(([id])=>change.slots!.some(slot=>slot.id===id))))}
 function updateDraft(id:string,change:Partial<Draft>){invalidate();setDrafts(d=>({...d,[id]:{...(d[id]??blank()),...change,confirmed:change.confirmed===true,revision:(d[id]?.revision??0)+1}}))}
 async function demo(){
  if((Object.keys(drafts).length||batch.jobs.length||state.result||savedRevision||recipe.revision>1)&&!confirm('Replace the current workflow draft with the synthetic example? Saved configurations and the other Studio are not changed.'))return;
  reset();const next=createRecipe(projectId,emptySuite),[base,supplier]=next.slots;
  const baseFile=new File([demoBase],'synthetic-catalog.csv',{type:'text/csv'}),supplierFile=new File([demoSupplier],'synthetic-supplier.csv',{type:'text/csv'});
  const token=generation.current;setLoading(true);setRecipe(next);
  try{
   const b=await w().parse(baseFile,'',',',true);if(token!==generation.current)return;
   const t=await w().parse(supplierFile,'',',',true);if(token!==generation.current)return;
   setDrafts({[base.id]:{...blank(),file:baseFile,table:b,namespace:'synthetic-demo',mapping:{...emptyMapping,sku:'Variant SKU',gtin:'Variant Barcode',cost:'Cost per item'}},[supplier.id]:{...blank(),file:supplierFile,table:t,namespace:'synthetic-demo',mapping:{...emptyMapping,sku:'SKU',gtin:'GTIN',cost:'Cost',quantity:'Quantity'}}});
   setSampleActive(true);setMessage('Synthetic example loaded. Review and confirm both file mappings, then run workflow.');
  }catch(e){if(token===generation.current)setMessage(e instanceof Error?e.message:'Unable to load example')}
  finally{if(token===generation.current)setLoading(false)}
 }
 async function select(id:string,file?:File){
  if(!file)return;
  // Never mix synthetic evidence with a customer's real source file.
  if(sampleActive){setSampleActive(false);setDrafts({});queue.current?.stop();queue.current=null;setBatch(initialBatch);}
  updateDraft(id,{file,sheet:drafts[id]?.sheet??'',table:undefined,mapping:{...emptyMapping}});
  const token=generation.current;setLoading(true);
  try{const table=await w().parse(file,drafts[id]?.sheet??'',',',true);if(token===generation.current)setDrafts(d=>({...d,[id]:{...(d[id]??blank()),table}}))}
  catch(e){if(token===generation.current)setMessage(e instanceof Error?e.message:'Cannot read file')}
  finally{if(token===generation.current)setLoading(false)}
 }
 function policy(change:Partial<Extract<Step,{kind:'RUN_POLICIES'}>['config']>){updateRecipe({steps:recipe.steps.map(s=>s.kind==='RUN_POLICIES'?{...s,config:{...s.config,...change}}:s)})}
 function optional(kind:'SIMULATE'|'EXPORT_STAGING'|'TRANSFORM_COST',enabled:boolean){
  const steps=recipe.steps.filter(s=>s.kind!==kind);
  if(enabled){const step:Step=kind==='TRANSFORM_COST'?{id:crypto.randomUUID(),kind,config:{multiplier:'1/1',offset:'0'}}:{id:crypto.randomUUID(),kind,config:{}};const pos=kind==='TRANSFORM_COST'?steps.findIndex(s=>s.kind==='RUN_POLICIES'):kind==='SIMULATE'?steps.findIndex(s=>s.kind==='REVIEW'):steps.length;steps.splice(pos,0,step)}
  updateRecipe({steps});
 }
 function binding(id:string,d:Draft,table:Table):Binding{return {slotId:id,table,mapping:d.mapping,mappingRevision:d.revision,confirmed:d.confirmed,currency:d.currency,unit:d.unit,namespace:d.namespace}}
 function payload():WorkflowRequest{
  const bindings=recipe.slots.flatMap(s=>{const d=drafts[s.id];return d?.table?[binding(s.id,d,d.table)]:[]});
  return {recipe,bindings,suite,choices,exclusions,revision:state.revision,...(qualityConfig&&resolvedQuality(recipe,qualityConfig)?{quality:{...qualityConfig,warningDigest:qualityWarningDigest,references:boundReferences(qualityReference?.table,qualityReferenceBindings)}}:{})};
 }
 async function run(selected=reviewJob,ack?:string){
  if(batch.running)return;setSourceView(null);setApproval(null);setWarnings(false);setConfirmedReview(false);setExportedReport('');
  queue.current?.releaseDetail();
  const owner=runSession(),q=queue.current;const p=payload();if(ack&&p.quality){p.quality.warningDigest=ack;setQualityWarningDigest(ack)}await owner.run(p);
  const result=owner.current().result;
  if(selected&&result&&q===queue.current)try{q?.rebindForReview(selected,result)}catch(e){setMessage(e instanceof Error?e.message:'Unable to associate job review')}
 }
 async function reviewBatchJob(id:string){
  if(busy)return;setQualityWarningDigest(undefined);setSourceView(null);setReviewJob(id);setChoices({});setExclusions({});setApproval(null);setWarnings(false);setConfirmedReview(false);setExportedReport('');
  queue.current?.releaseDetail();const owner=runSession(),q=queue.current;
  const p=payload();if(p.quality)delete p.quality.warningDigest;await owner.run({...p,choices:{},exclusions:{}});
  const result=owner.current().result;
  if(result&&q===queue.current)try{q?.rebindForReview(id,result);setMessage('Individual batch job rebound and recomputed. Confirm fresh review when eligible.')}catch(e){setMessage(e instanceof Error?e.message:'Unable to open job')}
 }

 async function action<T>(operation:string,input:unknown,apply:(v:T)=>void){
  const token=++generation.current;setLoading(true);setMessage('');
  try{const v=await w().run<T>(operation,input);if(token===generation.current)apply(v)}
  catch(e){if(token===generation.current)setMessage(e instanceof Error?e.message:'Workflow action failed')}
  finally{if(token===generation.current)setLoading(false)}
 }
 function approve(){if(!state.result?.digest)return;void action<WorkflowApproval>('workflow-review',{request:payload(),digest:state.result.digest,warnings,confirmed:confirmedReview},v=>{
  if(reviewJob){try{queue.current?.confirmReviewed(reviewJob,v.digest)}catch(e){setMessage(e instanceof Error?e.message:'Fresh job review required');return}}
  setApproval(v);
 })}
 function report(asText=false){if(!state.result?.digest)return;void action<string>('workflow-report',{request:payload(),digest:state.result.digest,approval:approval??undefined,detail,detailConsent:detail},v=>download((approval?'reviewed':'diagnostic')+'-workflow-report.'+(asText?'txt':'json'),asText?reportText(v):v,asText?'text/plain':'application/json'))}
 function staging(){if(!approval)return;void action<Awaited<ReturnType<typeof exportWorkflow>>>('workflow-export',{request:payload(),approval,explicit:true},v=>{download('workflow-generic-staging-NOT-FOR-SHOPIFY.csv',v.content,'text/csv');setExportedReport(v.report);setMessage('Generic staging export created; not a Shopify import file.')})}

 function frozenJob(id=crypto.randomUUID()):BatchJob<FrozenJob>{
  const binding:Record<string,FrozenDraft>={};
  for(const s of recipe.slots){const d=drafts[s.id];if(d){const {table,...rest}=d;void table;binding[s.id]=structuredClone(rest)}}
  // Keep actual File identity so a shared input is counted once.
  for(const s of recipe.slots)if(drafts[s.id]?.file&&binding[s.id])binding[s.id].file=drafts[s.id].file;
  return {id,binding:{sources:binding,...(qualityReference?{reference:{file:qualityReference.file,sheet:qualityReferenceSheet,bindings:structuredClone(qualityReferenceBindings)}}:{})},files:[...Object.values(binding).flatMap(d=>d.file?[d.file]:[]),...(qualityReference?[qualityReference.file]:[])]};
 }
 function batchQueue(){
  if(queue.current)return queue.current;
  const q=new BatchQueue<FrozenJob>(recipe,async(job,r)=>{
   const bindings:Binding[]=[];
   for(const s of r.slots){const d=job.binding.sources[s.id];if(d?.file){const table=await w().parse(d.file,d.sheet,',',true);bindings.push(binding(s.id,d,table))}}
   const ref=job.binding.reference,table=ref?await w().parse(ref.file,ref.sheet,',',true):undefined;const payload:WorkflowRequest={recipe:r,bindings,suite,revision:1,choices:{},exclusions:{},...(qualityConfig&&resolvedQuality(r,qualityConfig)?{quality:{...qualityConfig,references:boundReferences(table,ref?.bindings??{})}}:{})};
   return w().run<WorkflowResult>('workflow-run',payload);
  },()=>w().cancel(),setBatch);
  queue.current=q;return q;
 }
 const sourceTable=sourceView?drafts[sourceView.source]?.table:undefined;
 const result=state.result?.result,health=useMemo(()=>result?runHealth(result,state.result?.sourceRecords):null,[result,state.result?.sourceRecords]),simulation=useMemo(()=>result&&recipe.steps.some(s=>s.kind==='SIMULATE')?simulate(result,choices):null,[result,recipe.steps,choices]),policyStep=recipe.steps.find(s=>s.kind==='RUN_POLICIES'),transform=recipe.steps.find(s=>s.kind==='TRANSFORM_COST');
 async function save(){
  const token=++generation.current;setConfigBusy(true);
  try{
   const next={...recipe,revision:savedRevision+1};
   if(recipe.steps.some(s=>s.kind==='QUALITY_CHECK')){if(!QUALITY_ENABLED||!qualityConfig||!resolvedQuality(recipe,qualityConfig))throw Error('Resolve quality configuration first');const records=await listQualityConfigs(projectId),same=records.filter(r=>r.schema.id===qualityConfig.schema.id),exact=same.find(r=>r.schema.revision===qualityConfig.schema.revision&&r.suite.id===qualityConfig.suite.id&&r.suite.revision===qualityConfig.suite.revision);if(!exact){if(token!==generation.current)return;await saveQualityConfig(qualityConfig,Math.max(0,...same.map(r=>r.storageRevision)),consent,qualityEpoch.current)}}
   if(token!==generation.current)return;
   await saveConfig({kind:'recipe',value:next},savedRevision,consent);if(token!==generation.current)return;setConfigBusy(false);invalidate();queue.current?.stop();queue.current=null;setBatch(initialBatch);setRecipe(next);setSavedRevision(next.revision);setMessage('Configuration saved on this device. No files or approvals saved.');
   const refreshToken=generation.current,records=await listConfig(projectId);if(refreshToken===generation.current)setLibrary(records);
  }catch(e){if(token===generation.current)setMessage(e instanceof Error?e.message:'Unable to save')}finally{if(token===generation.current)setConfigBusy(false)}
 }
 function load(r:Recipe,provided?:QualityConfiguration){if(r.schemaVersion===2&&!QUALITY_ENABLED){setMessage('Quality preview is disabled.');return}setQualityReference(null);setQualityReferenceBindings({});qualityEpoch.current=qualityStorageEpoch(projectId);setQualityConfig(provided??null);setQualitySlot('');setSampleActive(false);invalidate();queue.current?.stop();queue.current=null;setBatch(initialBatch);setDrafts({});setRecipe(r);setSavedRevision(r.revision);setMessage('Configuration loaded as draft; rebind and confirm every source.');if(QUALITY_ENABLED&&!provided&&r.steps.some(s=>s.kind==='QUALITY_CHECK')){const token=generation.current;void listQualityConfigs(projectId).then(records=>{if(token!==generation.current)return;const q=records.find(c=>resolvedQuality(r,c));if(q)setQualityConfig({schema:q.schema,suite:q.suite});else setMessage('Pinned quality configuration unavailable; import and pin a new revision.')}).catch(()=>{if(token===generation.current)setMessage('Cannot resolve local quality settings')})}}
 async function saveMapping(slotId:string,d:Draft){
  const token=++generation.current;setConfigBusy(true);
  try{
   if(!consent||!d.confirmed||!d.table)throw Error('Confirm the mapping and configuration consent first');
   const existing=await listConfig(projectId),prior=existing.filter(r=>r.kind==='mapping'&&r.value.supplierId===slotId).map(r=>r.value as MappingProfile).sort((a,b)=>b.revision-a.revision)[0];
   const p:MappingProfile={schemaVersion:1,id:prior?.id??crypto.randomUUID(),projectId,supplierId:slotId,revision:(prior?.revision??0)+1,label:'Supplier mapping',headerSignature:await headerSignature(d.table,slotId,d.currency,d.unit),fieldMap:d.mapping,namespace:d.namespace,currency:d.currency,unit:d.unit,sheetSelector:d.table.sheet??''};
   if(token!==generation.current)return;await saveConfig({kind:'mapping',value:p},prior?.revision??0,consent);const records=await listConfig(projectId);if(token===generation.current){setLibrary(records);setMessage('Mapping configuration saved.');}
  }catch(e){if(token===generation.current)setMessage(e instanceof Error?e.message:'Cannot save mapping')}finally{if(token===generation.current)setConfigBusy(false)}
 }
 async function restoreMapping(p:MappingProfile,slotId:string,d:Draft){
  if(!d.table)return;try{const match=await mappingDraft(p,{projectId,supplierId:slotId,currency:d.currency,unit:d.unit,namespace:d.namespace},d.table);
   if(match.status==='REMAP_REQUIRED'){setMessage('Mapping signature or declarations changed. Remap manually.');return}
   updateDraft(slotId,{mapping:match.mapping,confirmed:false});setMessage('Mapping prefilled; confirm the source declarations again.');
  }catch{setMessage('Cannot restore mapping')}
 }
 async function clearProject(){
  if(!confirm('Delete saved configurations for this workflow project and reset its open sessions? Downloaded files and existing Studio history remain.'))return;
  revokeQualityStorage(projectId);const c=new BroadcastChannel('catalog-lifecycle');c.postMessage('workflow-project-clear');c.close();
  reset();
  try{await clearProjectConfig(projectId);if(QUALITY_ENABLED)await clearProjectQualityConfigs(projectId);setMessage('Workflow project configuration deleted. Downloaded copies remain.')}
  catch(e){setMessage(e instanceof Error?e.message:'Project deletion incomplete; close other tabs and retry')}
 }
 function reorder(index:number,delta:number){
  const steps=[...recipe.steps],next=index+delta;if(next<0||next>=steps.length)return;
  [steps[index],steps[next]]=[steps[next],steps[index]];
  try{compileRecipe({...recipe,steps});updateRecipe({steps})}catch{setMessage('Required steps must stay in dependency order. Enable or disable optional steps instead.')}
 }
 async function loadQuality(f:File){if(!QUALITY_ENABLED)return;const token=++generation.current;setConfigBusy(true);try{if(f.size>1024*1024)throw Error('Quality configuration exceeds 1 MiB');const config=importQualityConfig(await f.text(),projectId);if(token!==generation.current)return;setQualityReference(null);setQualityReferenceBindings({});qualityEpoch.current=qualityStorageEpoch(projectId);setQualityConfig(config);const previous=recipe.steps.find(s=>s.kind==='QUALITY_CHECK');const slot=recipe.slots.find(s=>s.id===qualitySlot&&s.role==='SUPPLIER')?.id??(previous?.kind==='QUALITY_CHECK'?previous.config.slotId:recipe.slots.find(s=>s.role==='SUPPLIER')!.id);setQualitySlot(slot);const next=pinQuality(recipe,slot,config);updateRecipe({schemaVersion:2,steps:next.steps});setMessage('Pinned new quality configuration. Confirm all supplier mappings before running.')}catch(e){if(token===generation.current)setMessage(String(e))}finally{setConfigBusy(false)}}
 async function loadQualityReference(f:File){invalidate();setQualityReference(null);setQualityReferenceBindings({});const token=generation.current;setLoading(true);try{const table=await w().parse(f,qualityReferenceSheet,',',true);if(token===generation.current)setQualityReference({file:f,table})}catch(e){if(token===generation.current)setMessage(String(e))}finally{if(token===generation.current)setLoading(false)}}
 function changeQualitySlot(slot:string){setQualitySlot(slot);if(qualityConfig){const next=pinQuality(recipe,slot,qualityConfig);updateRecipe({schemaVersion:2,steps:next.steps})}}
 const qualityStep=recipe.steps.find(s=>s.kind==='QUALITY_CHECK');
 const qualityResult=state.result?.quality;
 const missingSlot=recipe.slots.find(s=>!drafts[s.id]?.table);
 const unconfirmed=recipe.slots.find(s=>!drafts[s.id]?.confirmed||!drafts[s.id]?.mapping.cost||(!drafts[s.id]?.mapping.sku&&!drafts[s.id]?.mapping.gtin)||!drafts[s.id]?.namespace.trim()||!drafts[s.id]?.unit.trim());
 const slotName=(slot:Recipe['slots'][number])=>slot.role==='BASELINE'?'the baseline (current catalog)':'Supplier '+recipe.slots.indexOf(slot);
 const baselineDraft=drafts[recipe.slots.find(s=>s.role==='BASELINE')!.id];
 const mismatched=recipe.slots.find(s=>{const d=drafts[s.id];return d&&baselineDraft&&(policyStep?.kind==='RUN_POLICIES'&&d.currency!==policyStep.config.currency||d.unit!==baselineDraft.unit||d.mapping.trusted&&d.namespace!==baselineDraft.namespace)});
 const nextStep=missingSlot?'Choose '+slotName(missingSlot)+' file, or load the workflow example.':unconfirmed?'Review and confirm the mapping, currency, unit and identity namespace for '+slotName(unconfirmed)+'.':mismatched?'Check '+slotName(mismatched)+': currency must match the recipe, units must match the baseline, and verified shared SKUs must use the same namespace.':result?'Review the results below. Resolve any blockers before downloading.':'All sources are selected and confirmed. Run workflow to validate the declarations and calculate changes.';
 return <section id="workflow-studio" className="panel stack workflow-studio" aria-labelledby="workflow-title">
  <div className="workspace-section-heading"><h2 id="workflow-title">Workflow Studio</h2><button type="button" className="secondary small" aria-pressed={allControls} onClick={()=>setAllControls(!allControls)}>{allControls?"Return to guided workflow":"Show all workflow controls"}</button></div><p>For recurring catalog updates: create a reusable set of checks (a recipe), bind files, run and review each result. Free, local and accountless. Nothing runs after closing this tab. Saved recipes contain settings, not files or approvals. <a href="#studio-start">Just need a one-time comparison?</a></p>
  <div className="sample-callout" hidden={!!result&&!allControls}><div><strong>First time? Try a workflow example.</strong><p>Practice with two catalog rows and one supplier offer. Mappings are prefilled; confirm both before running. Replaces the current workflow draft only.</p></div><button data-control-tone="sample" className="secondary" disabled={busy} onClick={()=>void demo()}>Load workflow example</button></div>
  {sampleActive&&<p className="notice">Synthetic example active. Selecting a real file clears all practice files and prior results.</p>}
  <details className="studio-disclosure workflow-advanced"><summary>Customize recipe (optional)</summary><fieldset disabled={busy} className="stack"><legend>1. Configure recipe</legend><p className="muted">The default recipe is ready for a single supplier. Add slots only if needed. Optional steps: simulate costs, transform proposed costs, or enable generic staging after review.</p>
   <label>Recipe name<input value={recipe.name} maxLength={120} onChange={e=>updateRecipe({name:e.target.value})}/></label>
   <div className="actions"><button onClick={()=>updateRecipe({slots:[...recipe.slots,{id:crypto.randomUUID(),role:'SUPPLIER'}]})} disabled={recipe.slots.length===6}>Add supplier slot</button><button className="secondary" disabled={recipe.slots.length<=2||qualityStep?.kind==='QUALITY_CHECK'&&qualityStep.config.slotId===recipe.slots.at(-1)?.id} onClick={()=>updateRecipe({slots:recipe.slots.slice(0,-1)})}>Remove last supplier</button></div>
   <SuiteEditor suite={suite} onChange={next=>{setSuite(next);updateRecipe({policySuiteRef:{id:next.id,revision:next.revision}})}}/>{(recipe.policySuiteRef.id!==suite.id||recipe.policySuiteRef.revision!==suite.revision)&&<button className="secondary" onClick={()=>updateRecipe({policySuiteRef:{id:suite.id,revision:suite.revision}})}>Resolve recipe to current policy suite (new draft)</button>}<ol>{recipe.steps.map((step,i)=><li key={step.id}><strong>{step.kind.replaceAll('_',' ')}</strong> <button className="secondary small" aria-label={'Move '+step.kind+' earlier'} disabled={i===0} onClick={()=>reorder(i,-1)}>↑</button> <button className="secondary small" aria-label={'Move '+step.kind+' later'} disabled={i===recipe.steps.length-1} onClick={()=>reorder(i,1)}>↓</button> {state.result?.steps.includes(step.kind)?'Completed':''}</li>)}</ol>
   {(['SIMULATE','TRANSFORM_COST','EXPORT_STAGING'] as const).map(k=><label className="check" key={k}><input type="checkbox" checked={recipe.steps.some(s=>s.kind===k)} onChange={e=>optional(k,e.target.checked)}/>{k.replaceAll('_',' ')}</label>)}
   {policyStep?.kind==='RUN_POLICIES'&&<><label>Recipe currency<select value={policyStep.config.currency} onChange={e=>policy({currency:e.target.value})}>{currencyOptions.map(c=><option key={c}>{c}</option>)}</select></label><p className="muted">1500 basis points = 15%. 100 basis points = 1%.</p><label>Maximum cost increase (basis points)<input type="number" min={0} max={100000} value={policyStep.config.thresholdBps} onChange={e=>policy({thresholdBps:Number(e.target.value)})}/></label></>}
   {transform?.kind==='TRANSFORM_COST'&&<><label>Cost multiplier (fraction)<input value={transform.config.multiplier} onChange={e=>updateRecipe({steps:recipe.steps.map(s=>s.kind==='TRANSFORM_COST'?{...s,config:{...s.config,multiplier:e.target.value}}:s)})}/></label><label>Offset (minor units)<input value={transform.config.offset} onChange={e=>updateRecipe({steps:recipe.steps.map(s=>s.kind==='TRANSFORM_COST'?{...s,config:{...s.config,offset:e.target.value}}:s)})}/></label></>}
   {QUALITY_ENABLED&&<fieldset className="stack"><legend>Optional supplier quality gate</legend><p>Import a local Quality Studio configuration. The pinned revision runs before reconciliation; a blocking or unavailable required check stops this run.</p><label>Quality supplier slot<select value={qualityStep?.kind==='QUALITY_CHECK'?qualityStep.config.slotId:qualitySlot||recipe.slots.find(s=>s.role==='SUPPLIER')?.id} onChange={e=>changeQualitySlot(e.target.value)}>{recipe.slots.filter(s=>s.role==='SUPPLIER').map(s=><option key={s.id} value={s.id}>{slotName(s)}</option>)}</select></label><label>Import quality configuration JSON<input type="file" accept=".json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void loadQuality(f)}}/></label>{qualityStep&&<><p>{qualityConfig&&resolvedQuality(recipe,qualityConfig)?qualityConfig.schema.name+' · schema revision '+qualityConfig.schema.revision+' · rule revision '+qualityConfig.suite.revision:'Pinned configuration unresolved; import a new configuration.'}</p><button className="secondary" onClick={()=>{setQualityConfig(null);setQualityReference(null);setQualityReferenceBindings({});updateRecipe({schemaVersion:1,steps:recipe.steps.filter(s=>s.kind!=='QUALITY_CHECK')})}}>Remove optional quality step</button></>}{qualityConfig?.suite.rules.some(r=>r.kind==='RELATION_EXISTS')&&<details><summary>Bind explicit local quality reference</summary><label>Reference worksheet (XLSX)<input value={qualityReferenceSheet} onChange={e=>{invalidate();setQualityReferenceSheet(e.target.value);setQualityReference(null);setQualityReferenceBindings({})}}/></label><label>Reference file CSV/XLSX<input type="file" accept=".csv,.xlsx" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void loadQualityReference(f)}}/></label>{qualityReference&&qualityConfig.suite.rules.filter(r=>r.kind==='RELATION_EXISTS').map(r=><fieldset className="stack" key={r.id}><legend>Reference rule {r.id}</legend>{r.fieldIds.map((id,i)=><label key={id}>Reference column for {qualityConfig.schema.fieldSpecs.find(f=>f.id===id)?.sourceColumnRef}<select value={qualityReferenceBindings[String(r.parameters.referenceId)]?.[i]??''} onChange={e=>{invalidate();const ref=String(r.parameters.referenceId),cols=[...(qualityReferenceBindings[ref]??Array(r.fieldIds.length).fill(''))];cols[i]=e.target.value;setQualityReferenceBindings({...qualityReferenceBindings,[ref]:cols})}}><option value="">Unbound</option>{qualityReference.table.headers.map(h=><option key={h}>{h}</option>)}</select></label>)}</fieldset>)}</details>}</fieldset>}
  </fieldset></details>
  <details className="studio-disclosure workflow-input-disclosure" open={allControls||!result}><summary>{result?"Change files and mappings":"1. Choose files and confirm mappings"}</summary><fieldset className="stack" disabled={busy}><legend>2. Bind and confirm files</legend><p className="muted">Baseline means your current catalog. Enter a worksheet name before choosing XLSX. Match SKU (product code) or GTIN (barcode) and cost. Use the same currency and unit; identity namespace is a label for the product identifier system.</p>{recipe.slots.map((s,i)=>{const d=drafts[s.id]??blank();return <section className="stack" key={s.id}><h3>{s.role==='BASELINE'?'Baseline':'Supplier '+i}</h3>
   <details className="studio-disclosure"><summary>Worksheet settings (XLSX only)</summary><label>Worksheet (XLSX)<input value={d.sheet} onChange={e=>updateDraft(s.id,{sheet:e.target.value,table:undefined,file:undefined})}/></label></details>
   <label>{s.role==='BASELINE'?'Baseline file':'Supplier '+i+' file'}<input type="file" accept=".csv,.xlsx" onChange={e=>void select(s.id,e.target.files?.[0])}/></label>
   {d.table&&<><p>{d.table.rows.length} rows parsed. Map fields explicitly. {d.file&&<>Loaded: {d.file.name}</>}</p><StudioSourcePreview table={d.table}/>{(['sku','gtin','cost','quantity'] as const).map(k=><label key={k}>{k.toUpperCase()}<select aria-label={k.toUpperCase()} value={d.mapping[k]} onChange={e=>updateDraft(s.id,{mapping:{...d.mapping,[k]:e.target.value}})}><option value="">Not mapped</option>{d.table!.headers.map(h=><option key={h}>{h}</option>)}</select></label>)}
   <label>Currency<select value={d.currency} onChange={e=>updateDraft(s.id,{currency:e.target.value})}>{currencyOptions.map(c=><option key={c}>{c}</option>)}</select></label><label>Unit<input value={d.unit} onChange={e=>updateDraft(s.id,{unit:e.target.value})}/></label><label>Identity namespace<input value={d.namespace} onChange={e=>updateDraft(s.id,{namespace:e.target.value})}/></label>
   <label className="check"><input type="checkbox" checked={d.mapping.trusted} onChange={e=>updateDraft(s.id,{mapping:{...d.mapping,trusted:e.target.checked}})}/> Verified shared SKU namespace</label><label className="check"><input type="checkbox" checked={d.confirmed} onChange={e=>updateDraft(s.id,{confirmed:e.target.checked})}/> Confirm mapping, identity, currency and unit</label>{s.role==='SUPPLIER'&&<><button className="secondary" disabled={!consent||!d.confirmed} onClick={()=>void saveMapping(s.id,d)}>Save mapping configuration</button>{library.filter(r=>r.kind==='mapping'&&r.value.supplierId===s.id).map(r=><div className="actions" key={r.key}><button className="secondary" onClick={()=>void restoreMapping(r.value as MappingProfile,s.id,d)}>Prefill mapping revision {r.value.revision}</button><button className="secondary" onClick={()=>void deleteConfig(projectId,'mapping',r.value.id).then(()=>listConfig(projectId)).then(setLibrary).catch(()=>setMessage('Unable to delete mapping'))}>Delete mapping</button></div>)}</>}</>}
  </section>})}</fieldset></details>
  <div className="actions journey-primary"><button hidden={!allControls&&!!result} disabled={busy||(!allControls&&!!(missingSlot||unconfirmed||mismatched))} onClick={()=>void run()}>Run workflow</button><button hidden={!processing&&!allControls} className="secondary" disabled={!processing} onClick={()=>{generation.current++;setSourceView(null);setReviewJob(null);setApproval(null);setExportedReport('');worker.current?.cancel();runSession().cancel();queue.current?.stop();setLoading(false)}}>Cancel active work</button></div>
  <p className="muted tool-help" aria-live="polite">Next step: {nextStep}</p><p role="status" aria-live="polite">{configBusy?'Updating local configuration':loading?'Processing locally':(exportedReport?'COMPLETED':approval?'REVIEWED':state.phase.replaceAll('_',' '))} {state.result?.message??state.message??''}</p>{message&&<p role="alert">{message}</p>}
  {OPERATIONS_ENABLED&&state.result?.digest&&state.result.revision===state.revision&&<button className="secondary" disabled={busy} type="button" onClick={()=>{try{if(!state.result)return;offerExistingReview({schemaVersion:1,kind:'workflow',sourceRevision:state.revision,completeness:'COMPLETE',request:payload(),expected:state.result})}catch(e){setMessage(String(e))}}}>Review these results in Operations Review</button>}{result&&<section className="stack"><h3>Review individual run {reviewJob?'· batch job '+(batch.jobs.find(j=>j.id===reviewJob)?.ordinal??''):''}</h3><p>{result.counts.ready} ready · {result.counts.blocked} blocked · {result.counts.conflict} conflicts</p><div className="table-wrap"><table><thead><tr><th>Identity</th><th>Before ({policyStep?.kind==='RUN_POLICIES'?policyStep.config.currency:'currency'})</th><th>After</th><th>Decision</th><th>Status</th></tr></thead><tbody>{result.reviews.slice(page*100,page*100+100).map(r=><tr key={r.key}><td>{r.sku}</td><td>{decimal(BigInt(r.before))}</td><td>{r.after===null?'—':decimal(BigInt(r.after))}</td><td><select disabled={busy} aria-label={'Offer for '+r.sku} value={choices[r.key]??r.selected??''} onChange={e=>{invalidate(false);setChoices(c=>({...c,[r.key]:e.target.value}))}}><option value="">No explicit selection</option><option value="keep">Keep baseline</option>{r.offers.map(o=><option value={o.id} key={o.id}>{o.source.slice(0,8)} row {o.row}: {decimal(BigInt(o.cost))}</option>)}</select></td><td>{r.status}</td></tr>)}</tbody></table></div><div className="actions"><button disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><button disabled={(page+1)*100>=result.reviews.length} onClick={()=>setPage(p=>p+1)}>Next</button></div>
  {result.issues.slice(0,100).map((issue,i)=><p key={i}>{issue.severity} {issue.code}: {issue.message}{issue.code==='UNMATCHED'&&<button disabled={busy} onClick={()=>{const reason=prompt('Why exclude this unmatched supplier row?');if(reason?.trim()){invalidate(false);setExclusions(x=>({...x,[JSON.stringify([issue.source,issue.row])]:reason}))}}}>Exclude with reason</button>}</p>)}</section>}
  {QUALITY_ENABLED&&qualityResult&&<section className="stack"><h3>Catalog Health · supplier quality</h3><p>{qualityResult.checks.eventCount} issue events · {qualityResult.checks.affectedRows} distinct source rows · {qualityResult.checks.coverage} coverage. Scope: pinned supplier input before reconciliation. Separate from commerce diagnostics below; counts may overlap.</p><div className="table-wrap" tabIndex={0} aria-label="Workflow quality results"><table><thead><tr><th scope="col">Rule</th><th scope="col">Severity</th><th scope="col">Status</th><th scope="col">Affected / eligible</th></tr></thead><tbody>{[...qualityResult.checks.checks].sort((a,b)=>['BLOCK','WARN','INFO'].indexOf(a.severity)-['BLOCK','WARN','INFO'].indexOf(b.severity)).map(c=><tr key={c.ruleId}><th scope="row">{c.ruleId}</th><td>{c.severity}</td><td>{c.status} {c.reason}</td><td>{c.numerator} / {c.denominator||'NA'}</td></tr>)}</tbody></table></div>{!result&&<button className="secondary" disabled={busy} onClick={()=>report()}>Download blocked quality workflow diagnostics</button>}{!qualityResult.checks.blocked&&qualityResult.checks.warnings&&!result&&<button disabled={busy} onClick={()=>void run(reviewJob,qualityResult.digest)}>Acknowledge current quality warnings and rerun</button>}</section>}
  {health&&<section className="stack"><h3>Catalog Health</h3><p>{health.events} events; {health.distinctRows} distinct affected source records. {health.denominator}</p><p>{health.coverage.evaluatedRows} of {health.coverage.totalRows} source records evaluated{health.coverage.truncated?' (coverage truncated)':''}.</p><div className="table-wrap"><table><thead><tr><th>Severity</th><th>Code / stage</th><th>Events</th><th>Records</th><th>Remedy / source</th></tr></thead><tbody>{health.groups.slice(0,100).map(g=><tr key={g.severity+g.code+g.stage}><td>{g.severity}</td><td>{g.code} · {g.stage}</td><td>{g.events}</td><td>{g.distinctRows}</td><td>{g.remedy} {g.example?<button className="secondary small" onClick={()=>setSourceView(g.example!)}>Inspect source row {g.example.row}</button>:'Source unavailable'}</td></tr>)}</tbody></table></div>{health.groups.length>100&&<p>Showing first 100 groups; full report is available below.</p>}</section>}
  {sourceView&&<section className="stack"><h3 ref={sourceHeading} tabIndex={-1}>Source record {sourceView.row}</h3>{sourceTable?.rows[sourceView.row-2]?<div className="table-wrap"><table><thead><tr>{sourceTable.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody><tr>{sourceTable.rows[sourceView.row-2].map((value,i)=><td key={i}>{value}</td>)}</tr></tbody></table></div>:<p>Source record unavailable.</p>}<button className="secondary" onClick={()=>setSourceView(null)}>Close source record</button></section>}
  {simulation&&<section className="stack"><h3>Hypothetical cost simulation</h3><p>{simulation.limitation}</p>{simulation.groups.map(g=><div key={g.currency}><p>{g.currency}: {g.comparable}/{g.eligible} comparable; {g.changed} changed, {g.unchanged} unchanged, {g.excluded} kept, {g.unresolved} unresolved.</p><p>Before: {g.before??'NA'} · After: {g.after??'NA'} · Delta: {g.delta??'NA'} minor units · {g.percentageBps===null?'NA':g.percentageBps+' basis points'}</p></div>)}</section>}
  {result&&<fieldset className="stack" disabled={busy}><legend>Fresh review and reports</legend><p>Review before approving: changes to files, settings or decisions invalidate the previous approval. Resolve all blockers first. Outputs are local only; generic staging is not a Shopify import file.</p><label className="check"><input type="checkbox" checked={warnings} onChange={e=>{setWarnings(e.target.checked);setApproval(null);setExportedReport('')}}/> Acknowledge all warnings and exclusions</label><label className="check"><input type="checkbox" disabled={!result.canExport} checked={confirmedReview} onChange={e=>{setConfirmedReview(e.target.checked);setApproval(null);setExportedReport('')}}/> I reviewed this exact result</label><button disabled={!result.canExport||!confirmedReview||result.issues.some(i=>i.severity==='WARN')&&!warnings} onClick={approve}>Confirm fresh review</button><label className="check"><input type="checkbox" checked={detail} onChange={e=>setDetail(e.target.checked)}/> Include detailed row and lineage data in my local report (may contain sensitive catalog data)</label><button className="secondary" onClick={()=>report()}>Download {approval?'reviewed':'diagnostic'} report JSON</button><button className="secondary" onClick={()=>report(true)}>Download plain-text report</button>{recipe.steps.some(s=>s.kind==='EXPORT_STAGING')&&<button disabled={!approval} onClick={staging}>Download generic staging CSV</button>}{exportedReport&&<button className="secondary" onClick={()=>download('exported-workflow-report.json',exportedReport)}>Download exported report JSON</button>}</fieldset>}
  <details className="studio-disclosure workflow-library"><summary>Saved recipes and settings (optional)</summary><fieldset className="stack" disabled={busy}><legend>3. Recipe library</legend><p className="muted">Optional: save your reusable settings after configuring the recipe. Next time, load a saved revision and select fresh files.</p><label className="check"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Save configuration on this device; field names and supplier labels may be visible to other users of this browser.</label><button disabled={!consent} onClick={()=>void save()}>Save recipe configuration</button><button className="secondary" onClick={()=>{const clone={...recipe,id:crypto.randomUUID(),revision:1,name:(recipe.name+' copy').slice(0,120)};load(clone);setSavedRevision(0)}}>Clone recipe as draft</button><button className="secondary" onClick={()=>void listConfig(projectId).then(setLibrary).catch(()=>setMessage('Unable to list configuration'))}>List saved revisions</button><button className="secondary" onClick={()=>void clearProject()}>Clear workflow project configuration</button>{library.filter(r=>r.kind==='recipe').map(r=><div className="actions" key={r.key}><button onClick={()=>load(r.value as Recipe)}>{r.value.name} revision {r.value.revision}</button><button className="secondary" onClick={()=>void deleteConfig(projectId,'recipe',r.value.id).then(()=>listConfig(projectId)).then(setLibrary)}>Delete recipe</button></div>)}<button className="secondary" onClick={()=>{try{download('catalog-recipe.json',(recipe.schemaVersion===2&&QUALITY_ENABLED&&qualityConfig?portableQualityRecipe(recipe,qualityConfig):portableRecipe(recipe)))}catch{setMessage('Fix recipe before exporting.')}}}>Download configuration JSON</button><label>Import recipe JSON<input type="file" accept=".json" onChange={async e=>{try{const f=e.target.files?.[0];if(!f)return;if(f.size>256*1024)throw Error('Recipe exceeds 256 KiB');const text=await f.text(),policy={id:'unresolved-'+crypto.randomUUID(),revision:1};if(QUALITY_ENABLED&&JSON.parse(text).kind==='CE_QUALITY_RECIPE'){const v=importQualityRecipe(text,projectId,policy);load(v.recipe,v.config)}else{const r=importRecipe(text,projectId,policy);if(r.schemaVersion!==1)throw Error('Unsupported recipe');load(r)}setSavedRevision(0);setMessage('Configuration loaded as draft; rebind and confirm every source, and resolve the policy suite.')}catch(e){setMessage(e instanceof Error?e.message:'Invalid recipe')}}}/></label></fieldset></details>
  <details className="studio-disclosure workflow-batch"><summary>Batch Center (optional)</summary><section className="stack"><h3>Batch Center</h3><p>Optional: queue different sets of files using the same recipe. Add the currently selected files, then select the next set and queue it. Start queue processes one job at a time; review each result individually. Closing the tab loses unsaved work.</p><div className="actions"><button disabled={busy} onClick={()=>{try{batchQueue().enqueue(frozenJob())}catch(e){setMessage(String(e))}}}>Queue current bindings</button><button disabled={busy||!batch.jobs.some(j=>j.state==='QUEUED')} onClick={()=>{invalidate();void batchQueue().start()}}>Start queue</button><button disabled={!batch.running} onClick={()=>queue.current?.stop()}>Stop queue</button></div><div className="table-wrap"><table><thead><tr><th>Job</th><th>Attempt</th><th>Status</th><th>Issues</th><th>Action</th></tr></thead><tbody>{batch.jobs.map(j=><tr key={j.id}><td>{j.ordinal}</td><td>{j.attempt}</td><td>{j.state}</td><td>{j.issues??'—'}</td><td className="batch-job-actions"><button disabled={busy||j.state==='QUEUED'} onClick={()=>{try{queue.current?.retry(j.id,frozenJob(j.id))}catch(e){setMessage(String(e))}}}>Rebind &amp; retry</button><button className="secondary" disabled={busy||j.state==='QUEUED'||j.state==='RUNNING'} aria-label="Review this job: Recompute current bindings for individual review" onClick={()=>void reviewBatchJob(j.id)}>Review this job</button></td></tr>)}</tbody></table></div>{batch.jobs.length>0&&<button className="secondary" onClick={()=>download('workflow-batch-summary.json',JSON.stringify({schemaVersion:1,kind:'CE_WORKFLOW_BATCH_SUMMARY',jobs:batch.jobs},null,2))}>Download batch status summary</button>}{batch.active&&<p role="status">Latest job: {batch.active.state}; {batch.active.result?.counts.ready??0} ready rows. Rebind into individual workflow for detailed review.</p>}</section></details>
 </section>
}
