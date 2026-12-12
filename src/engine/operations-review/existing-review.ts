/** Explicit review of a current, completed existing Studio result. No guard authority. */
import {canonical,digest,fail,limits,type Table} from '../data';
import {evaluatePolicies} from '../intelligence/policy';
import type {QualityRequest} from '../quality/adapter';
import type {qualityChecks} from '../quality/schema';
import {QUALITY_ENABLED} from '../quality/profile';
import {evaluateReadiness,validateTable,type ReadinessRequest,type ReadinessResult} from '../readiness/evaluate';
import {READINESS_ENABLED,evidenceVersion} from '../readiness/profiles';
import {rehearse,type MigrationRequest,type MigrationResult} from '../readiness/migration';
import {runWorkflow,type WorkflowRequest,type WorkflowResult} from '../workflow/runner';
import {WORKFLOW_ENGINE_VERSION} from '../workflow/adapter';
import {scopeFingerprint,type Scope,type Job,type Evidence,type Role,type Outcome,type ArtifactBinding} from './session';
import {adaptQualityChecks,adaptReadiness,deduplicateIssues,type Issue,type CheckSet} from './evidence';
import {reconciliationImpact} from './impact';
import type {ReviewResult} from './integrated';
type QualityInput=Extract<QualityRequest,{kind:'checks'}>;
type QualityResult=ReturnType<typeof qualityChecks>;
type HandoffBase={schemaVersion:1;sourceRevision:number;completeness:'COMPLETE'};
export type ExistingReview=(HandoffBase&{kind:'quality';request:QualityInput;expected:QualityResult;sourceRole:'SOURCE'|'CANDIDATE'})|(HandoffBase&{kind:'readiness';request:ReadinessRequest;expected:ReadinessResult})|(HandoffBase&{kind:'workflow';request:WorkflowRequest;expected:WorkflowResult})|(HandoffBase&{kind:'migration';request:MigrationRequest;expected:MigrationResult});
type Entry={id:string;table:Table;role:Role;derived?:boolean;slotId?:string};
type Availability={quality:boolean;readiness:boolean;workflow:boolean};
const enabled:Availability={quality:QUALITY_ENABLED,readiness:READINESS_ENABLED,workflow:process.env.NEXT_PUBLIC_CE_WORKFLOW==='true'};
function entries(h:ExistingReview,availability:Availability){
 if(!h||h.schemaVersion!==1||h.completeness!=='COMPLETE'||!Number.isSafeInteger(h.sourceRevision)||h.sourceRevision<0||!['quality','readiness','workflow','migration'].includes(h.kind)||!availability[h.kind==='migration'?'readiness':h.kind])fail('HANDOFF','Unsupported or unavailable existing result; rerun the original workspace');
 const result:Entry[]=[];
 if(h.kind==='quality'){
  if(h.request.kind!=='checks'||!['SOURCE','CANDIDATE'].includes(h.sourceRole)||!h.expected.checks.length)fail('HANDOFF','A completed current quality check is required');
  result.push({id:'quality-source',table:h.request.table,role:h.sourceRole,derived:h.sourceRole==='CANDIDATE'});
  Object.values(h.request.references??{}).forEach(r=>{if(!result.some(e=>e.role==='REFERENCE'&&e.table===r.table))result.push({id:'reference-'+result.length,table:r.table,role:'REFERENCE'})});
 }else if(h.kind==='readiness'){
  if(h.request.confirmed!==true||h.request.revision!==h.sourceRevision||h.expected.revision!==h.sourceRevision||h.expected.ruleEvidenceVersion!==evidenceVersion||!h.expected.results.length)fail('HANDOFF','Current completed channel checks required');
  result.push({id:'readiness-source',table:h.request.table,role:'SOURCE'});
 }else if(h.kind==='migration'){
  if(h.request.confirmedSharedSku!==true||!h.expected.runDigest||!h.expected.sourceRows||!h.expected.destinationRows)fail('HANDOFF','Current completed two-snapshot rehearsal required');
  result.push({id:'migration-source',table:h.request.source,role:'SOURCE'},{id:'migration-destination',table:h.request.destination,role:'DESTINATION'});
 }else{
  if(h.request.revision!==h.sourceRevision||h.expected.revision!==h.sourceRevision||!h.expected.digest||!['WAITING_REVIEW','BLOCKED'].includes(h.expected.state)||h.request.recipe.schemaVersion===2&&!availability.quality)fail('HANDOFF','Current completed workflow checks required');
  for(const slot of h.request.recipe.slots){const b=h.request.bindings.find(b=>b.slotId===slot.id);if(!b||!b.confirmed)fail('HANDOFF','Every workflow input must be currently bound');result.push({id:'workflow-'+result.length,table:b.table,role:slot.role,slotId:slot.id})}
  Object.values(h.request.quality?.references??{}).forEach(r=>{if(!result.some(e=>e.role==='REFERENCE'&&e.table===r.table))result.push({id:'reference-'+result.length,table:r.table,role:'REFERENCE'})});
 }
 if(!result.length||result.length>6)fail('HANDOFF_LIMIT','Review supports up to six explicitly bound artifacts; narrow scope in original workspace');
 let cells=0,rows=0,bytes=0,decoded=0;
 for(const e of result){const t=e.table;validateTable(t);if(!/^[a-f0-9]{64}$/.test(t.hash)||!Number.isSafeInteger(t.byteLength)||t.byteLength!<0||t.byteLength!>20*1024*1024)fail('HANDOFF','Original source fingerprint or byte limit unavailable');cells+=(t.rows.length+1)*t.headers.length;rows+=t.rows.length;bytes+=t.byteLength!;decoded+=t.uncompressedBytes??0}
 if(cells>limits.cells||rows>100000||bytes>60*1024*1024||decoded>200*1024*1024)fail('HANDOFF_LIMIT','Combined review exceeds inherited limits');
 return result;
}
function version(h:ExistingReview){return h.kind==='quality'?'quality-1.3':h.kind==='readiness'?'readiness-'+evidenceVersion:h.kind==='migration'?'migration-'+evidenceVersion:'workflow-'+String(WORKFLOW_ENGINE_VERSION)}
export async function bindExistingReview(h:ExistingReview,revision:number,availability:Availability=enabled):Promise<Scope>{
 const tables=entries(h,availability);
 return {purpose:h.kind,namespace:'existing-explicit-workspace-scope',mappingRevision:revision,policyRevision:revision,engineVersion:version(h),configFingerprint:await digest(h),artifacts:await Promise.all(tables.map(async(e):Promise<ArtifactBinding>=>({artifactId:e.id,role:e.role,artifactKind:e.derived?'DERIVED':e.table.sheet?'XLSX':'CSV',sourceFingerprint:e.table.hash,resultFingerprint:await digest(e.table)})))};
}
export async function runExistingReview(h:ExistingReview,job:Job,confirmed:boolean,availability:Availability=enabled):Promise<ReviewResult>{
 if(confirmed!==true)fail('REVIEW_SCOPE','Explicitly confirm the existing workspace scope');
 const scope=await bindExistingReview(h,job.revision,availability),tables=entries(h,availability);
 if(job.engineVersion!==scope.engineVersion||job.scopeKey!==await scopeFingerprint(scope))fail('STALE','Existing result or scope changed; rerun');
 const refs=scope.artifacts.map(a=>a.artifactId),evidence:Evidence[]=[],issues:Issue[]=[];
 const aggregate=(id:string,outcome:Outcome,summary:string)=>{
  evidence.push({evidenceId:id,checkId:id,checkVersion:scope.engineVersion,artifactRefs:refs,scopeKey:job.scopeKey,sessionRevision:job.revision,outcome,severity:'BLOCK',summary,detailRef:id});
  if(outcome!=='PASS_CHECKED')issues.push({key:canonical([id,job.scopeKey]),checkId:id,scopeKey:job.scopeKey,revision:job.revision,severity:'BLOCK',outcome,message:summary,reference:null,sourceRefs:[id],detailLimited:false,remedy:h.kind==='quality'?'quality':h.kind==='readiness'||h.kind==='migration'?'readiness':'original'});
 };
 const append=(set:CheckSet)=>{evidence.push(...set.evidence);issues.push(...set.issues)};
 const verify=async(actual:unknown)=>{if(await digest(actual)!==await digest(h.expected))fail('STALE','Original result does not match a fresh inherited-engine run. Return and rerun the original workspace')};
 aggregate('scope','PASS_CHECKED','Selected original workspace scope and artifact bindings explicitly confirmed.');
 let impact:ReviewResult['impact']=null;
 let migration:ReviewResult['migration'];
 if(h.kind==='quality'){
  const q=h.request,actual=evaluatePolicies({kind:'DATASET',table:q.table,schema:q.schema,suite:q.suite,references:q.references});
  await verify(actual);
  const adapted=adaptQualityChecks({job,artifactId:refs[0],version:'schema-'+q.schema.revision+'/suite-'+q.suite.revision},actual.checks);
  // Related tables belong to the scope; exact record pointers refer to source data records after its confirmed header.
  append(adapted);
  aggregate('engine-result',actual.blocked?'FAIL':'PASS_CHECKED',actual.blocked?'Inherited quality rules report a blocker.':'Current configured quality checks reproduced.');
  aggregate('coverage',q.table.rows.length&&adapted.evidence.length&&!adapted.evidence.some(e=>e.severity==='BLOCK'&&e.outcome==='UNKNOWN')?'PASS_CHECKED':'UNKNOWN','Selected quality rules only; unavailable evidence is listed separately. Quality row references count data records after the confirmed header.');
 }else if(h.kind==='readiness'){
  const actual=await evaluateReadiness(h.request);await verify(actual);
  const adapted=adaptReadiness({job,artifactId:refs[0],version:evidenceVersion},{...actual,revision:job.revision});append(adapted);
  aggregate('engine-result',adapted.evidence.some(e=>e.outcome==='FAIL')?'FAIL':'PASS_CHECKED','Current selected local readiness results reproduced; external channel conditions remain unverified.');
  aggregate('coverage',actual.rows&&adapted.evidence.length&&!adapted.evidence.some(e=>e.outcome==='UNKNOWN')?'PASS_CHECKED':'UNKNOWN','Selected mapped local rules only; not external compatibility or import approval.');
 }else if(h.kind==='migration'){
  // Match the original worker's request digest AND fresh inherited result.
  const actual={...rehearse(h.request),runDigest:await digest({schemaVersion:1,request:h.request})};await verify(actual);
  migration={counts:actual.counts,sourceRows:actual.sourceRows,destinationRows:actual.destinationRows,previewTruncated:actual.previewTruncated,limitation:actual.limitation};
  const counts=actual.counts;
  const incomplete=counts.MATCHED_INCOMPLETE+counts.SOURCE_ONLY+counts.DESTINATION_ONLY;
  aggregate('engine-result',counts.AMBIGUOUS+counts.INVALID?'FAIL':'PASS_CHECKED','Current inherited snapshot comparison reproduced. Counts are groups, not inferred store operations.');
  aggregate('coverage',incomplete+counts.AMBIGUOUS+counts.INVALID===0?'PASS_CHECKED':'UNKNOWN','Selected exact identities and fields only; unmatched, incomplete, invalid and ambiguous groups are not treated as resolved.');
  for(const [index,row] of actual.rows.entries()){
   if(row.status==='MATCHED_IDENTICAL')continue;
   const sev=row.status==='MATCHED_DIFFERENT'?'WARN':'BLOCK';
   const outcome=row.status==='MATCHED_DIFFERENT'||row.status==='AMBIGUOUS'||row.status==='INVALID'?'FAIL':'UNKNOWN';
   const pointers=[...row.sourceRows.map(record=>({artifactId:refs[0],record})),...row.destinationRows.map(record=>({artifactId:refs[1],record}))].slice(0,4);
   const add=(reference:Issue['reference'])=>issues.push({key:canonical(['migration',job.scopeKey,row.status,index,reference]),checkId:'migration:'+row.status,scopeKey:job.scopeKey,revision:job.revision,severity:sev,outcome,message:'Inherited snapshot group: '+row.status.replaceAll('_',' ')+'. No creation or deletion inferred.',reference,sourceRefs:['migration:'+row.status],detailLimited:actual.previewTruncated||row.sourceRows.length+row.destinationRows.length>4,remedy:'readiness'});
   for(const pointer of pointers)add(pointer);
   if(!pointers.length||row.sourceRows.length+row.destinationRows.length>4)add(null);
  }
  if(actual.previewTruncated)issues.push({key:canonical(['migration',job.scopeKey,'limited']),checkId:'migration:DETAIL_LIMIT',scopeKey:job.scopeKey,revision:job.revision,severity:'INFO',outcome:'UNKNOWN',message:'Full aggregate group counts retained; detailed references limited by original rehearsal.',reference:null,sourceRefs:['migration:DETAIL_LIMIT'],detailLimited:true,remedy:'readiness'});
 }else{
  const actual=await runWorkflow(h.request);await verify(actual);
  if(actual.quality){const step=h.request.recipe.steps.find(s=>s.kind==='QUALITY_CHECK');const artifact=step?.kind==='QUALITY_CHECK'?tables.find(e=>e.slotId===step.config.slotId):undefined;if(!artifact)fail('HANDOFF','Missing bound quality scope');append(adaptQualityChecks({job,artifactId:artifact.id,version:'workflow-quality-'+scope.engineVersion},actual.quality.checks.checks))}
  if(actual.result){
   const r=actual.result,baseline=h.request.recipe.slots.find(s=>s.role==='BASELINE')!,unit=h.request.bindings.find(b=>b.slotId===baseline.id)?.unit??'';
   impact=reconciliationImpact(r,baseline.id,unit,unit);
   for(const [i,d] of r.issues.slice(0,1000).entries()){
    const ref=tables.find(e=>e.slotId===d.source),reference=ref&&Number.isSafeInteger(d.row)&&d.row>0?{artifactId:ref.id,record:d.row}:null;
    issues.push({key:canonical(['workflow',job.scopeKey,d.code,reference,i]),checkId:'workflow:'+d.code,scopeKey:job.scopeKey,revision:job.revision,severity:d.severity,outcome:'FAIL',message:'Inherited workflow diagnostic. Review original workflow details and mapping.',reference,sourceRefs:['workflow:'+d.code],detailLimited:r.issues.length>1000,remedy:'original'});
   }
   if(r.issues.length>1000)aggregate('workflow-detail-limit','UNKNOWN','Additional workflow diagnostic records exist; review original workflow.');
   aggregate('engine-result',actual.state==='BLOCKED'||r.issues.some(i=>i.severity==='BLOCK')?'FAIL':'PASS_CHECKED','Current inherited workflow result reproduced; existing export gate is separate.');
   const c=impact.baseline.counts;
   aggregate('coverage',c.unknown+c.unmatched+c.ambiguous+impact.baseline.monetaryUnknown+impact.supplierDiagnostics.unmatched+impact.supplierDiagnostics.invalid===0?'PASS_CHECKED':'UNKNOWN','Matched-row cost scope only, exclusions and unmatched records separately reported.');
  }else{aggregate('engine-result','FAIL','Workflow stopped before reconciliation. Review original quality or policy blockers.');aggregate('coverage','UNKNOWN','Reconciliation evidence unavailable.')}
 }
 return {evidence,issues:deduplicateIssues(issues),impact,...(migration?{migration}:{}),coverage:{inputRecords:tables.map(t=>t.table.rows.length),scope:'selected existing workspace only'},complete:true};
}
