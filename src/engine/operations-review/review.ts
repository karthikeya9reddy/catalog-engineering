/** O06 — derived local checklist and summary-only packet. No approval token. */
import {digest,fail} from '../data';
import type {Snapshot,Decision} from './session';
import {issueCounts,type Issue} from './evidence';
export type ReviewPurpose='inspect'|'compare'|'quality'|'readiness'|'workflow'|'migration';
const required:Record<ReviewPurpose,readonly string[]>={inspect:['structure','identity','required'],compare:['structure','identity','comparability','reconciliation','coverage'],quality:['scope','engine-result','coverage'],readiness:['scope','engine-result','coverage'],workflow:['scope','engine-result','coverage'],migration:['scope','engine-result','coverage']};
export const requiredChecks=(purpose:ReviewPurpose)=>[...required[purpose]];
export type ScopeReview={revision:number;scopeKey:string;evidenceDigest:string;confirmed:true};
export async function evidenceBinding(s:Snapshot){return digest({revision:s.revision,scopeKey:s.scopeKey,evidence:s.evidence})}
export async function confirmScope(s:Snapshot,confirmed:boolean):Promise<ScopeReview>{
 if(!confirmed||s.state!=='REVIEWABLE'||!s.scopeKey)fail('REVIEW','Run current checks and explicitly review included and excluded scope');
 return {revision:s.revision,scopeKey:s.scopeKey,evidenceDigest:await evidenceBinding(s),confirmed:true};
}
export async function reviewChecklist(s:Snapshot,purpose:ReviewPurpose,confirmation?:ScopeReview){
 const current=s.state==='REVIEWABLE'&&s.scope?.purpose===purpose&&!!s.scopeKey;
 const evidence=current?s.evidence.filter(e=>e.scopeKey===s.scopeKey&&e.sessionRevision===s.revision):[];
 const predicates=requiredChecks(purpose).map(id=>{
  const rows=evidence.filter(e=>e.checkId===id);
  const status=rows.length!==1?'UNKNOWN':rows[0].outcome;
  return {id,status,passed:status==='PASS_CHECKED'||status==='NOT_APPLICABLE'&&rows[0]?.applicability==='PROVEN'};
 });
 const blocking=predicates.some(p=>!p.passed)||evidence.some(e=>e.severity==='BLOCK'&&(e.outcome==='FAIL'||e.outcome==='UNKNOWN'));
 const scopeReviewed=current&&confirmation?.confirmed===true&&confirmation.revision===s.revision&&confirmation.scopeKey===s.scopeKey&&confirmation.evidenceDigest===await evidenceBinding(s);
 const status=s.state==='STALE'?'STALE':s.state==='EMPTY'||s.state==='CLOSED'?'NOT_STARTED':!current?'IN_PROGRESS':blocking?'BLOCKED':!scopeReviewed?'IN_PROGRESS':'SELECTED_REVIEW_COMPLETE';
 return {status,predicates,scopeReviewed,optionalUnknown:evidence.filter(e=>e.outcome==='UNKNOWN'&&!requiredChecks(purpose).includes(e.checkId)).length,limitation:'Local selected review only. No export authorization or platform compatibility guarantee.'} as const;
}
const MAX=1024*1024;
/** The preview and the exported optional detail use exactly the same bounded allowlist. */
export function packetDetails(issues:readonly Issue[]){return issues.slice(0,100).map(i=>({severity:i.severity,outcome:i.outcome,record:i.reference?.record??null}))}
export async function diagnosticPacket(s:Snapshot,purpose:ReviewPurpose,issues:readonly Issue[],decisions:readonly Decision[],confirmation?:ScopeReview,detail?:{previewed:boolean;confirmed:boolean}){
 const result=await reviewChecklist(s,purpose,confirmation),current=s.state==='REVIEWABLE'&&s.scope?.purpose===purpose&&!!s.scopeKey;
 const own=current?issues.filter(i=>i.scopeKey===s.scopeKey&&i.revision===s.revision):[];
 const count=issueCounts(own),checks=current?s.evidence.filter(e=>e.scopeKey===s.scopeKey&&e.sessionRevision===s.revision).map(e=>({version:e.checkVersion,outcome:e.outcome,severity:e.severity})):[];
 const included=current&&detail?.previewed===true&&detail.confirmed===true;
 if(detail&&!included)fail('REPORT','Explicit current permitted-detail preview and confirmation required');
 const actions=new Map(decisions.filter(d=>d.revision===s.revision).map(d=>[d.issueKey,d]));
 let acknowledged=0,needsAction=0;
 for(const issue of own){const decision=actions.get(issue.key);if(!decision||decision.evidenceDigest!==await digest(issue))continue;if(decision.kind==='ACKNOWLEDGED')acknowledged++;else if(decision.kind==='NEEDS_ACTION')needsAction++}
 const packet={schemaVersion:1,kind:'CE_OPERATIONS_DIAGNOSTIC_NOT_FOR_IMPORT',generatedAt:new Date().toISOString(),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,appVersion:'1.5',engineVersion:current?s.scope?.engineVersion:null,purpose,status:result.status,limitations:[result.limitation,'Snapshot may be edited and is not authenticated. Stale/missing evidence never passes.'],checks,coverage:{evaluatedChecks:checks.filter(c=>c.outcome==='PASS_CHECKED'||c.outcome==='FAIL').length,unknownChecks:checks.filter(c=>c.outcome==='UNKNOWN').length,excludedRecords:'NOT_REPORTED',units:'checks and known record references; counts may overlap'},issueSummary:count,reviewActions:{acknowledged,needsAction},dataInclusion:{rawRows:false,filenames:false,identifiers:false,digests:false,notes:false,monetaryTotals:false,recordReferences:included},...(included?{detail:packetDetails(own)}:{})};
 const data=JSON.stringify(packet,null,2);if(new TextEncoder().encode(data).byteLength>MAX)fail('REPORT_LIMIT','Diagnostic packet exceeds bounded size; use summary');
 return {filename:'CE_OPERATIONS_DIAGNOSTIC_NOT_FOR_IMPORT.json',data};
}
