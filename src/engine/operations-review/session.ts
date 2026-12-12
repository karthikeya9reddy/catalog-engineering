/** O03 C02 local review coordinator. Holds bounded identity metadata, not raw rows.
 * No storage, network, global handles or commerce approval authority. */
import {digest,fail} from '../data';
export const SESSION_VERSION=1;
export type Role='SOURCE'|'BASELINE'|'CANDIDATE'|'SUPPLIER'|'DESTINATION'|'REFERENCE';
export type ArtifactBinding={artifactId:string;role:Role;artifactKind:'CSV'|'XLSX'|'DERIVED';sourceFingerprint:string;resultFingerprint?:string};
export type Scope={purpose:'inspect'|'quality'|'compare'|'readiness'|'workflow'|'migration';namespace:string;mappingRevision:number;policyRevision:number;profileRevision?:number;engineVersion:string;configFingerprint?:string;artifacts:ArtifactBinding[]};
export type BoundArtifact=ArtifactBinding&{scopeKey:string;sourceRevision:number;engineVersion:string;completeness:'BOUND'};
export type Outcome='PASS_CHECKED'|'FAIL'|'UNKNOWN'|'NOT_APPLICABLE';
export type Severity='BLOCK'|'WARN'|'INFO'|'UNKNOWN';
export type Evidence={evidenceId:string;checkId:string;checkVersion:string;artifactRefs:string[];scopeKey:string;sessionRevision:number;outcome:Outcome;severity:Severity;summary:string;applicability?:'PROVEN';detailRef?:string};
export type Decision={issueKey:string;evidenceDigest:string;kind:'ACKNOWLEDGED'|'NEEDS_ACTION';revision:number;reason?:string};
export type SessionState='EMPTY'|'INPUTS_SELECTED'|'CHECKING'|'REVIEWABLE'|'STALE'|'ERROR'|'CLOSED';
export type Job={token:string;sessionId:string;revision:number;scopeKey:string;engineVersion:string};
export type Snapshot={sessionId:string;revision:number;state:SessionState;scopeKey:string|null;scope:Scope|null;artifacts:BoundArtifact[];evidence:Evidence[];decisions:Decision[];job?:Job;message?:string};
const hashPattern=/^[a-f0-9]{64}$/;
const small=(x:unknown,max=128):x is string=>typeof x==='string'&&x.length>0&&x.length<=max;
const rev=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
const roles=new Set<Role>(['SOURCE','BASELINE','CANDIDATE','SUPPLIER','DESTINATION','REFERENCE']);
const purposes=new Set<Scope['purpose']>(['inspect','quality','compare','readiness','workflow','migration']);
const kinds=new Set<ArtifactBinding['artifactKind']>(['CSV','XLSX','DERIVED']);
export function validateScope(s:Scope){
 if(!s||!purposes.has(s.purpose)||!small(s.namespace)||!small(s.engineVersion)||(s.configFingerprint!==undefined&&!hashPattern.test(s.configFingerprint))||!rev(s.mappingRevision)||!rev(s.policyRevision)||s.profileRevision!==undefined&&!rev(s.profileRevision)||!Array.isArray(s.artifacts)||s.artifacts.length<1||s.artifacts.length>6)fail('REVIEW_SCOPE','Choose explicit purpose, namespace, revisions and input roles');
 const ids=new Set<string>();
 for(const a of s.artifacts){
  if(!a||!small(a.artifactId)||ids.has(a.artifactId)||!roles.has(a.role)||!kinds.has(a.artifactKind)||!hashPattern.test(a.sourceFingerprint)||a.resultFingerprint!==undefined&&!hashPattern.test(a.resultFingerprint)||a.artifactKind==='DERIVED'&&!a.resultFingerprint)
   fail('REVIEW_BINDING','Unknown or invalid artifact fingerprint; reselect and rerun');
  ids.add(a.artifactId);
 }
 if((s.purpose==='compare'||s.purpose==='migration')&&(!s.artifacts.some(a=>a.role==='BASELINE'||a.role==='SOURCE')||!s.artifacts.some(a=>a.role==='CANDIDATE'||a.role==='DESTINATION')))fail('REVIEW_SCOPE','Select both comparison roles explicitly');
 return s;
}
/** Digest includes role and material config, not filename, UI sort/filter or random session ID. */
export async function scopeFingerprint(s:Scope){
 validateScope(s);
 return digest({schemaVersion:SESSION_VERSION,purpose:s.purpose,namespace:s.namespace,mappingRevision:s.mappingRevision,policyRevision:s.policyRevision,profileRevision:s.profileRevision??null,engineVersion:s.engineVersion,configFingerprint:s.configFingerprint??null,artifacts:s.artifacts.map(a=>({artifactId:a.artifactId,role:a.role,kind:a.artifactKind,sourceFingerprint:a.sourceFingerprint,resultFingerprint:a.resultFingerprint??null}))});
}
const copy=<T>(value:T):T=>structuredClone(value);
function matches(a:Job|undefined,b:Job){return !!a&&a.token===b.token&&a.sessionId===b.sessionId&&a.revision===b.revision&&a.scopeKey===b.scopeKey&&a.engineVersion===b.engineVersion}
const outcomes=new Set<Outcome>(['PASS_CHECKED','FAIL','UNKNOWN','NOT_APPLICABLE']);
const severities=new Set<Severity>(['BLOCK','WARN','INFO','UNKNOWN']);
function validateEvidence(items:Evidence[],job:Job,artifactIds:Set<string>){
 if(!Array.isArray(items)||items.length===0||items.length>5000)fail('REVIEW_EVIDENCE','No complete bounded check evidence');
 const ids=new Set<string>();
 for(const e of items){
  if(!e||!small(e.evidenceId)||ids.has(e.evidenceId)||!small(e.checkId)||!small(e.checkVersion)||e.scopeKey!==job.scopeKey||e.sessionRevision!==job.revision||!outcomes.has(e.outcome)||!severities.has(e.severity)||!small(e.summary,1000)||!Array.isArray(e.artifactRefs)||!e.artifactRefs.length||new Set(e.artifactRefs).size!==e.artifactRefs.length||e.artifactRefs.some(id=>!artifactIds.has(id))||e.detailRef!==undefined&&!small(e.detailRef,128))
   fail('REVIEW_EVIDENCE','Evidence is incomplete, out of scope or stale');
  if(e.outcome==='NOT_APPLICABLE'&&e.applicability!=='PROVEN')fail('REVIEW_EVIDENCE','Applicability evidence required; use UNKNOWN');
  ids.add(e.evidenceId);
 }
}
export class ReviewSession{
 private value:Snapshot={sessionId:crypto.randomUUID(),revision:0,state:'EMPTY',scopeKey:null,scope:null,artifacts:[],evidence:[],decisions:[]};
 private epoch=0;
 constructor(private cancelOwned:()=>void=()=>{}){}
 current(){return copy(this.value)}
 private active(){if(this.value.state==='CLOSED')fail('REVIEW_SESSION','Start a new session')}
 async select(scope:Scope){
  this.active();this.cancelOwned();const epoch=++this.epoch,revision=this.value.revision+1;
  const wasReviewable=this.value.state==='REVIEWABLE'||this.value.state==='STALE';
  // Clear old results immediately, before awaiting a digest.
  this.value={sessionId:this.value.sessionId,revision,state:'EMPTY',scopeKey:null,scope:null,artifacts:[],evidence:[],decisions:[]};
  try{
   const owned=copy(scope),scopeKey=await scopeFingerprint(owned);
   if(epoch!==this.epoch)return false;
   this.value={...this.value,state:wasReviewable?'STALE':'INPUTS_SELECTED',scope:owned,scopeKey,artifacts:owned.artifacts.map(a=>({...a,scopeKey,sourceRevision:revision,engineVersion:owned.engineVersion,completeness:'BOUND'}))};
   return true;
  }catch{
   if(epoch===this.epoch)this.value={...this.value,state:'ERROR',message:'Input scope or fingerprint could not be verified; reselect inputs'};
   return false;
  }
 }
 start():Job{
  this.active();if(!this.value.scope||!this.value.scopeKey||!['INPUTS_SELECTED','STALE','ERROR','REVIEWABLE','CHECKING'].includes(this.value.state))fail('REVIEW_SESSION','Select valid inputs first');
  this.cancelOwned();this.epoch++;
  // New runs discard earlier evidence/decisions even on unchanged scope.
  const job:Job={token:crypto.randomUUID(),sessionId:this.value.sessionId,revision:this.value.revision,scopeKey:this.value.scopeKey,engineVersion:this.value.scope.engineVersion};
  this.value={...this.value,state:'CHECKING',job,evidence:[],decisions:[],message:undefined};
  return copy(job);
 }
 complete(job:Job,evidence:Evidence[],complete:boolean){
  if(this.value.state!=='CHECKING'||!matches(this.value.job,job))return false;
  try{
   if(complete!==true)fail('REVIEW_EVIDENCE','Partial result cannot be committed');
   const owned=copy(evidence);validateEvidence(owned,job,new Set(this.value.artifacts.map(a=>a.artifactId)));
   this.value={...this.value,state:'REVIEWABLE',job:undefined,evidence:owned,decisions:[]};return true;
  }catch{
   this.value={...this.value,state:'ERROR',job:undefined,evidence:[],decisions:[],message:'No complete current evidence; rerun the check'};return false;
  }
 }
 error(job:Job){if(!matches(this.value.job,job))return false;this.value={...this.value,state:'ERROR',job:undefined,evidence:[],decisions:[],message:'Check failed; retry with current inputs'};return true}
 cancel(){
  if(this.value.state==='CLOSED')return;
  this.epoch++;this.cancelOwned();
  this.value={...this.value,state:this.value.scope?'INPUTS_SELECTED':'EMPTY',job:undefined,evidence:[],decisions:[],message:'Canceled; run checks again'};
 }
 invalidate(){
  this.active();this.epoch++;this.cancelOwned();
  const stale=this.value.state==='REVIEWABLE'||this.value.state==='STALE';
  this.value={sessionId:this.value.sessionId,revision:this.value.revision+1,state:stale?'STALE':'EMPTY',scope:null,scopeKey:null,artifacts:[],evidence:[],decisions:[],message:stale?'Scope changed; rerun all selected checks':undefined};
 }
 close(){this.epoch++;this.cancelOwned();this.value={sessionId:this.value.sessionId,revision:this.value.revision+1,state:'CLOSED',scope:null,scopeKey:null,artifacts:[],evidence:[],decisions:[]}}
}
