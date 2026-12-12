/** C02/C03: pure evidence adapters/selectors around actual existing results.
 * A status is not a guard approval. Only the current session worker may bind results. */
import {canonical,digest,fail} from '../data';
import type {QualityCheck} from '../quality/schema';
import type {ReadinessResult} from '../readiness/evaluate';
import type {Job,Evidence,Outcome,Severity,Decision} from './session';
export type Reference={artifactId:string;record:number};
export type Issue={key:string;checkId:string;scopeKey:string;revision:number;severity:Severity;outcome:Outcome;message:string;reference:Reference|null;sourceRefs:string[];detailLimited:boolean;remedy:'quality'|'readiness'|'original'};
export type CheckSet={evidence:Evidence[];issues:Issue[]};
type Context={job:Job;artifactId:string;version:string};
const checkEvidence=(c:Context,checkId:string,outcome:Outcome,severity:Severity,summary:string,detailRef?:string):Evidence=>({evidenceId:JSON.stringify([c.artifactId,checkId]),checkId,checkVersion:c.version,artifactRefs:[c.artifactId],scopeKey:c.job.scopeKey,sessionRevision:c.job.revision,outcome,severity,summary,...(detailRef?{detailRef}:{})});
function issue(c:Context,checkId:string,outcome:Outcome,severity:Severity,message:string,record:number|null,sourceRef:string,detailLimited:boolean,remedy:Issue['remedy']):Issue{
 const reference=record!==null?{artifactId:c.artifactId,record}:null;
 return {key:canonical([checkId,c.job.scopeKey,c.artifactId,record,outcome,severity]),checkId,scopeKey:c.job.scopeKey,revision:c.job.revision,severity,outcome,message,reference,sourceRefs:[sourceRef],detailLimited,remedy};
}
function severity(value:unknown):Severity{return value==='BLOCK'||value==='WARN'||value==='INFO'?value:'UNKNOWN'}
function knownRecords(rows:number[],offset:number){
 return [...new Set(rows.filter(r=>Number.isSafeInteger(r)&&r>=1).map(r=>r+offset))].sort((a,b)=>a-b);
}
const recordIssues=(c:Context,id:string,outcome:Outcome,sev:Severity,summary:string,rows:number[],truncated:boolean,remedy:Issue['remedy'])=>{
 const refs=knownRecords(rows,0);
 const items=refs.map(r=>issue(c,id,outcome,sev,summary,r,JSON.stringify([id,r]),truncated,remedy));
 if(!refs.length||truncated)items.push(issue(c,id,outcome,sev,summary,null,JSON.stringify([id,'aggregate']),truncated,remedy));
 return items;
};
export function adaptQualityChecks(c:Context,checks:readonly QualityCheck[]):CheckSet{
 const evidence:Evidence[]=[],issues:Issue[]=[];
 for(const check of checks){
  const sev=severity(check.severity),outcome:Outcome=check.status==='FAIL'?'FAIL':check.status==='PASS'&&check.denominator>0?'PASS_CHECKED':'UNKNOWN';
  const id='quality:'+check.ruleId,summary=outcome==='UNKNOWN'?'Check applicability or complete coverage unavailable':outcome==='FAIL'?'Existing quality check reported a failure':'Existing quality check passed for its evaluated scope';
  evidence.push(checkEvidence(c,id,outcome,sev,summary,id));
  if(outcome!=='PASS_CHECKED')issues.push(...recordIssues(c,id,outcome,sev,summary,check.rows,check.rowPreviewTruncated===true,'quality'));
 }
 return {evidence,issues};
}
export function adaptReadiness(c:Context,result:ReadinessResult):CheckSet{
 if(result.revision!==c.job.revision)fail('STALE','Readiness result revision changed; rerun');
 const evidence:Evidence[]=[],issues:Issue[]=[];
 for(const profile of result.results)for(const check of profile.checks){
  const id='readiness:'+JSON.stringify([profile.id,check.ruleId,check.field]),sev:Severity='BLOCK';
  // Existing readiness statuses may be incomplete or unproven N/A; do not infer a pass.
  const outcome:Outcome=check.status==='FAIL'?'FAIL':check.status==='PASS_CHECKED'&&check.checked>0&&check.unknown===0?'PASS_CHECKED':'UNKNOWN';
  const summary=outcome==='PASS_CHECKED'?'Existing readiness check passed for selected scope':outcome==='FAIL'?'Existing readiness check failed':'Readiness check unavailable or incomplete';
  evidence.push(checkEvidence({...c,version:result.ruleEvidenceVersion},id,outcome,sev,summary,id));
  if(outcome!=='PASS_CHECKED')issues.push(...recordIssues(c,id,outcome,sev,summary,check.rows,check.failed>check.rows.length,'readiness'));
 }
 return {evidence,issues};
}
/** Exact same normalized issue can merge provenance. Conflicting evidence with the same
 * base key is retained as a distinct issue, not silently replaced. */
export function deduplicateIssues(input:readonly Issue[]){
 if(input.length>10000)fail('ISSUE_LIMIT','Issue preview exceeds local bound; narrow the scope');
 const index=new Map<string,Issue>();
 for(const item of input){
  const {sourceRefs,...rest}=item,signature=canonical(rest),key=canonical([item.key,signature]);
  const existing=index.get(key);
  if(existing)existing.sourceRefs=[...new Set([...existing.sourceRefs,...sourceRefs])].sort();
  else index.set(key,{...structuredClone(rest),key,sourceRefs:[...new Set(sourceRefs)].sort()});
 }
 const order:Record<Severity,number>={BLOCK:0,UNKNOWN:1,WARN:2,INFO:3};
 return [...index.values()].sort((a,b)=>order[a.severity]-order[b.severity]||(a.key<b.key?-1:a.key>b.key?1:0));
}
export function issueCounts(items:readonly Issue[]){
 const known=new Set(items.flatMap(i=>i.reference?[canonical(i.reference)]:[]));
 return {issues:items.length,uniqueKnownRecords:known.size,unknownReferenceIssues:items.filter(i=>!i.reference).length,limitedDetail:items.some(i=>i.detailLimited),blocking:items.filter(i=>i.severity==='BLOCK'||i.severity==='UNKNOWN'||i.outcome==='UNKNOWN').length};
}
export type QueueFilter={severity?:Severity;checkId?:string;query?:string;reference?:'KNOWN'|'UNKNOWN';decision?:Decision['kind']|'UNREVIEWED'};
export function filterIssues(items:readonly Issue[],decisions:readonly Decision[],filter:QueueFilter={}){
 const byKey=new Map(decisions.map(d=>[d.issueKey,d]));
 const query=(filter.query??'').slice(0,160).trim().toLowerCase();
 return items.filter(i=>(!filter.severity||filter.severity===i.severity)&&(!filter.checkId||filter.checkId===i.checkId)&&(!filter.reference||(filter.reference==='KNOWN')===!!i.reference)&&(!filter.decision||filter.decision===(byKey.get(i.key)?.kind??'UNREVIEWED'))&&(!query||[i.checkId,i.message,i.reference?.record??''].join(' ').toLowerCase().includes(query)));
}
export async function makeDecision(item:Issue,revision:number,kind:Decision['kind'],reason?:string):Promise<Decision>{
 if(item.revision!==revision||!['ACKNOWLEDGED','NEEDS_ACTION'].includes(kind)||reason!==undefined&&(typeof reason!=='string'||reason.length>400))fail('STALE','Decision must reference current evidence and a supported review action');
 return {issueKey:item.key,evidenceDigest:await digest(item),kind,revision,...(reason?{reason}:{})};
}
export async function acknowledgeSelection(items:readonly Issue[],keys:readonly string[],revision:number,confirmed:boolean){
 if(confirmed!==true||!keys.length||keys.length>100||new Set(keys).size!==keys.length)fail('ISSUE_SELECTION','Confirm a bounded explicit selection');
 const selected=keys.map(key=>items.find(i=>i.key===key));
 if(selected.some(i=>!i||i.revision!==revision||i.severity==='BLOCK'||i.severity==='UNKNOWN'||i.outcome==='UNKNOWN'))fail('ISSUE_SELECTION','Bulk acknowledgement requires current nonblocking evidence');
 return Promise.all(selected.map(i=>makeDecision(i!,revision,'ACKNOWLEDGED')));
}
export function detailFor(items:readonly Issue[],key:string,job:Pick<Job,'revision'|'scopeKey'>){
 const item=items.find(i=>i.key===key&&i.revision===job.revision&&i.scopeKey===job.scopeKey);
 if(!item)fail('STALE','Evidence pointer is stale or unavailable; return to the current summary');
 return item.reference?{kind:'record' as const,reference:structuredClone(item.reference),message:item.message}:{kind:'aggregate' as const,message:item.message,limitation:'Exact row reference unavailable; do not infer an affected product'};
}
