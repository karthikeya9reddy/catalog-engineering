/** Integrated bounded inspect / proposed-cost review on inherited engines. */
import {canonical,digest,currency,fail,limits,type Table} from '../data';
import {runTool,runStudio,type ToolInput} from '../operations';
import {validateTable} from '../readiness/evaluate';
import {scopeFingerprint,type Scope,type Job,type Evidence,type Outcome} from './session';
import {deduplicateIssues,type Issue} from './evidence';
import {reconciliationImpact} from './impact';
import type {MigrationResult} from '../readiness/migration';
export const REVIEW_ENGINE_VERSION='operations-review-1';
type Inspect={purpose:'inspect';source:Table;identity:string;required:string[];confirmed:boolean};
type Compare={purpose:'compare';source:Table;candidate:Table;identity:string;candidateIdentity:string;cost:string;candidateCost:string;currency:string;candidateCurrency:string;unit:string;candidateUnit:string;thresholdBps:number;confirmed:boolean};
export type ReviewInput=Inspect|Compare;
function inputTable(t:Table){
 validateTable(t);
 if(!/^[a-f0-9]{64}$/.test(t.hash)||!Number.isSafeInteger(t.byteLength)||t.byteLength!<0||t.byteLength!>limits.bytes||t.rows.length>limits.rows)fail('REVIEW_INPUT','Select original bounded files again');
}
export async function bindReview(input:ReviewInput,revision:number):Promise<Scope>{
 inputTable(input.source);
 if(input.confirmed!==true)fail('REVIEW_SCOPE','Confirm the exact identity and scope first');
 if(!input.source.headers.includes(input.identity))fail('COLUMN','Select the exact source identity column');
 const {source,...rest}=input;
 let settings:unknown=rest;
 const artifacts:Scope['artifacts']=[{artifactId:'source',role:input.purpose==='compare'?'BASELINE':'SOURCE',artifactKind:source.sheet?'XLSX':'CSV',sourceFingerprint:source.hash,resultFingerprint:await digest(source)}];
 if(input.purpose==='compare'){
  const {candidate,...config}=rest as Omit<Compare,'source'>;settings=config;
  inputTable(candidate);
  if(!candidate.headers.includes(input.candidateIdentity)||!source.headers.includes(input.cost)||!candidate.headers.includes(input.candidateCost)||input.identity===input.cost||input.candidateIdentity===input.candidateCost)fail('COLUMN','Select distinct verified identity and cost columns');
  if((source.rows.length+1)*source.headers.length+(candidate.rows.length+1)*candidate.headers.length>limits.cells)fail('TABLE_LIMIT','Combined review cell limit exceeded');
  if(!input.unit||!input.candidateUnit||!input.unit.trim()||!input.candidateUnit.trim()||input.unit.length>40||input.candidateUnit.length>40||!Number.isSafeInteger(input.thresholdBps)||input.thresholdBps<0||input.thresholdBps>100000)fail('REVIEW_SCOPE','Declare units and an exact policy threshold');
  currency(input.currency);currency(input.candidateCurrency);
  artifacts.push({artifactId:'candidate',role:'CANDIDATE',artifactKind:candidate.sheet?'XLSX':'CSV',sourceFingerprint:candidate.hash,resultFingerprint:await digest(candidate)});
 }else if(input.purpose==='inspect'){
  if(!Array.isArray(input.required)||!input.required.length||new Set(input.required).size!==input.required.length||input.required.some(c=>!source.headers.includes(c)))fail('COLUMN','Select required fields explicitly');
 }else fail('REVIEW_SCOPE','Unsupported review purpose');
 return {purpose:input.purpose,namespace:'explicit-exact-identifier',mappingRevision:revision,policyRevision:revision,engineVersion:REVIEW_ENGINE_VERSION,configFingerprint:await digest(settings),artifacts};
}
export async function runReview(input:ReviewInput,job:Job){
 const scope=await bindReview(input,job.revision);
 if(job.engineVersion!==REVIEW_ENGINE_VERSION||job.scopeKey!==await scopeFingerprint(scope))fail('STALE','Review scope or input changed; rerun');
 const evidence:Evidence[]=[],issues:Issue[]=[];
 const add=(id:string,outcome:Outcome,summary:string,refs:string[],records:{artifactId:string;record:number}[]=[],limited=false)=>{
  evidence.push({evidenceId:id,checkId:id,checkVersion:REVIEW_ENGINE_VERSION,artifactRefs:refs,scopeKey:job.scopeKey,sessionRevision:job.revision,outcome,severity:'BLOCK',summary,detailRef:id});
  if(outcome!=='PASS_CHECKED'){
   for(const ref of records.slice(0,1000))issues.push({key:canonical([id,job.scopeKey,ref]),checkId:id,scopeKey:job.scopeKey,revision:job.revision,severity:'BLOCK',outcome,message:summary,reference:ref,sourceRefs:[id],detailLimited:limited||records.length>1000,remedy:'original'});
   if(!records.length||limited||records.length>1000)issues.push({key:canonical([id,job.scopeKey,'aggregate']),checkId:id,scopeKey:job.scopeKey,revision:job.revision,severity:'BLOCK',outcome,message:summary,reference:null,sourceRefs:[id],detailLimited:limited||records.length>1000,remedy:'original'});
  }
 };
 const refs=scope.artifacts.map(a=>a.artifactId);
 const opts={otherKey:'',columns:[],price:'',otherPrice:'',currency:'USD'};
 const diagnostic=(t:Table,key:string,id:ToolInput['id'],columns:string[]=[])=>runTool({...opts,id,table:t,key,columns});
 const tables=input.purpose==='compare'?[input.source,input.candidate]:[input.source];
 // Structural validity is inherited from the strict parser, never semantic approval.
 const nonempty=tables.every(t=>t.rows.length>0);
 add('structure',nonempty?'PASS_CHECKED':'UNKNOWN',nonempty?'Strict parser accepted the selected nonempty tables.':'No records in a selected table.',refs);
 const identityIssues:{artifactId:string;record:number}[]=[];let identityUnknown=false;
 for(let i=0;i<tables.length;i++){
  try{const d=diagnostic(tables[i],i===0?input.identity:(input as Compare).candidateIdentity,'duplicate-sku-finder');for(const row of d.rows)for(const n of row.rows as number[])if(identityIssues.length<1001)identityIssues.push({artifactId:refs[i],record:n})}
  catch{identityUnknown=true}
 }
 const identity=identityUnknown?'UNKNOWN':identityIssues.length?'FAIL':'PASS_CHECKED';
 add('identity',identity,identity==='PASS_CHECKED'?'No repeated or blank mapped identifiers detected.':'Mapped identifiers are ambiguous, blank or cannot be verified.',refs,identityIssues,identityIssues.length>1000);
 let impact:ReturnType<typeof reconciliationImpact>|null=null;
 if(input.purpose==='inspect'){
  try{const d=diagnostic(input.source,input.identity,'missing-data-detector',input.required);
   add('required',!nonempty?'UNKNOWN':d.rows.length?'FAIL':'PASS_CHECKED',d.rows.length?'Required mapped fields contain missing values.':'Selected required fields checked; no blank values reported.',refs,d.rows.slice(0,1001).map(r=>({artifactId:'source',record:Number(r.row)})),d.rows.length>1000);
  }catch{add('required','UNKNOWN','Required-field diagnostic unavailable; narrow scope and rerun.',refs)}
 }else{
  const comparable=input.currency===input.candidateCurrency&&input.unit===input.candidateUnit;
  add('comparability',comparable?'PASS_CHECKED':'UNKNOWN',comparable?'User confirmed the same currency and unit. No currency conversion.':'Currencies or units differ; cost comparison unavailable.',refs);
  if(identity!=='PASS_CHECKED'||!comparable||!nonempty){
   add('reconciliation','UNKNOWN','Resolve identity, structure or comparable-unit evidence before running reconciliation.',refs);
   add('coverage','UNKNOWN','Comparable record coverage not established.',refs);
  }else{
   try{
    const r=await runStudio({baseline:{id:'source',table:input.source,mapping:{sku:input.identity,cost:input.cost,gtin:'',quantity:'',trusted:true}},suppliers:[{id:'candidate',table:input.candidate,mapping:{sku:input.candidateIdentity,cost:input.candidateCost,gtin:'',quantity:'',trusted:true}}],currency:input.currency,thresholdBps:input.thresholdBps,multiplier:'1/1',offset:'0',choices:{},exclusions:{}});
    impact=reconciliationImpact(r,'source',input.unit,input.candidateUnit);
    const blockers=r.issues.filter(i=>i.severity==='BLOCK');
    add('reconciliation',blockers.length?'FAIL':'PASS_CHECKED',blockers.length?'Inherited reconciliation reported blocking diagnostics.':'Inherited reconciliation returned no blocking diagnostics for selected inputs.',refs,blockers.slice(0,1001).map(i=>({artifactId:i.source,record:i.row})),blockers.length>1000);
    const coverage=impact.baseline.counts.unmatched+impact.baseline.counts.unknown+impact.baseline.counts.ambiguous+impact.baseline.monetaryUnknown+impact.supplierDiagnostics.unmatched+impact.supplierDiagnostics.invalid;
    add('coverage',coverage?'UNKNOWN':'PASS_CHECKED',coverage?'Some selected records are unmatched, ambiguous or not comparable.':'All selected baseline records have comparable offers; no unmatched supplier diagnostic.',refs);
   }catch{add('reconciliation','UNKNOWN','Inherited reconciliation could not complete; verify source costs and mapping.',refs);add('coverage','UNKNOWN','Comparable record coverage not established.',refs)}
  }
 }
 return {evidence,issues:deduplicateIssues(issues),impact,coverage:{inputRecords:tables.map(t=>t.rows.length),scope:'selected files only'},complete:true as const};
}
export type ReviewResult=Awaited<ReturnType<typeof runReview>>&{migration?:Pick<MigrationResult,'counts'|'sourceRows'|'destinationRows'|'previewTruncated'|'limitation'>};
