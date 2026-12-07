import {canonical,fail} from '../data';
import {executeWorkflow,type WorkflowRequest,type WorkflowResult} from './runner';
import {workflowExport,WORKFLOW_ENGINE_VERSION,WORKFLOW_ADAPTER_VERSION} from './adapter';
import {runHealth,simulate} from './analysis';
export type WorkflowApproval={kind:'CE_WORKFLOW_APPROVAL';digest:string;engineDigest:string;revision:number;warnings:boolean;adapterVersion:1};
export type ReviewRequest={request:WorkflowRequest;digest:string;warnings:boolean;confirmed:boolean};
export type ExportRequest={request:WorkflowRequest;approval:WorkflowApproval;explicit:boolean};
export type ReportRequest={request:WorkflowRequest;digest:string;approval?:WorkflowApproval;detail:boolean;detailConsent:boolean};
function assertCurrent(run:WorkflowResult,digest:string){
 if(!run.result||!run.digest||digest!==run.digest)fail('GATE','Current workflow result required');
 return run.result;
}
function checkReview(run:WorkflowResult,digest:string,warnings:boolean){
 const result=assertCurrent(run,digest);
 if(run.state!=='WAITING_REVIEW'||!result.canExport||result.issues.some(i=>i.severity==='BLOCK')||result.issues.some(i=>i.severity==='WARN')&&!warnings)fail('GATE','Resolve blockers and acknowledge warnings before fresh review');
 return result;
}
export async function reviewWorkflow(p:ReviewRequest):Promise<WorkflowApproval>{
 if(p.confirmed!==true||typeof p.warnings!=='boolean')fail('GATE','Explicit review required');
 const {run}=await executeWorkflow(p.request),result=checkReview(run,p.digest,p.warnings);
 return {kind:'CE_WORKFLOW_APPROVAL',digest:run.digest!,engineDigest:result.digest,revision:p.request.revision,warnings:p.warnings,adapterVersion:WORKFLOW_ADAPTER_VERSION};
}
function verifyApproval(run:WorkflowResult,request:WorkflowRequest,approval:WorkflowApproval){
 if(!approval||approval.kind!=='CE_WORKFLOW_APPROVAL'||approval.adapterVersion!==WORKFLOW_ADAPTER_VERSION||approval.revision!==request.revision||typeof approval.warnings!=='boolean')fail('GATE','Fresh workflow review required');
 const result=checkReview(run,approval.digest,approval.warnings);
 if(result.digest!==approval.engineDigest)fail('GATE','Stale engine approval');
 return result;
}
export async function exportWorkflow(p:ExportRequest){
 if(p.explicit!==true||!p.request.recipe.steps.some(s=>s.kind==='EXPORT_STAGING'))fail('GATE','Explicit staging step and request required');
 const {run,input}=await executeWorkflow(p.request);
 const result=verifyApproval(run,p.request,p.approval);
 if(!input)fail('GATE','Rebind inputs');
 // Existing Guard re-executes its own mandatory checks and digest comparison.
 const staging=await workflowExport({input,approval:{digest:result.digest,warnings:p.approval.warnings}});
 return {...staging,workflowDigest:run.digest,report:makeReport(p.request,run,result,p.approval,false,'EXPORTED',staging.manifest)};
}
export async function workflowReport(p:ReportRequest){
 if(p.detail&&!p.detailConsent)fail('REPORT','Explicit detail consent required');
 const {run}=await executeWorkflow(p.request);
 if(run.quality&&!run.result){if(p.approval||p.digest!==run.quality.digest)fail('GATE','Current quality diagnostics required');return canonical({schemaVersion:1,kind:'CE_WORKFLOW_REPORT',status:'DIAGNOSTIC',runDigest:run.quality.digest,recipeRevision:p.request.recipe.revision,steps:run.steps,quality:{...run.quality.checks,checks:run.quality.checks.checks.map(({rows,...rest})=>p.detail?{...rest,rows}:rest)},limitations:['Quality checks stopped before reconciliation; not reviewed or exportable']})}
 const result=assertCurrent(run,p.digest);
 const reviewed=p.approval?verifyApproval(run,p.request,p.approval):null;
 return makeReport(p.request,run,result,reviewed?p.approval:undefined,p.detail,reviewed?'REVIEWED':'DIAGNOSTIC');
}
function makeReport(request:WorkflowRequest,run:WorkflowResult,result:NonNullable<WorkflowResult['result']>,approval:WorkflowApproval|undefined,detail:boolean,status:'DIAGNOSTIC'|'REVIEWED'|'EXPORTED',manifest?:unknown){
 const health=runHealth(result,run.sourceRecords);
 const summary={schemaVersion:1,kind:'CE_WORKFLOW_REPORT',status,runDigest:run.digest,recipeRevision:request.recipe.revision,engineVersion:WORKFLOW_ENGINE_VERSION,coverage:{baselineVariants:result.reviews.length,sourceRecords:run.sourceRecords,diagnostics:health.coverage},inputSummaries:request.recipe.slots.map(s=>({role:s.role,records:request.bindings.find(b=>b.slotId===s.id)?.table.rows.length??null})),steps:[...run.steps,...(approval?['REVIEW']:[]),'REPORT',...(manifest?['EXPORT_STAGING']:[])],diagnostics:health.groups.map(g=>({code:g.code,severity:g.severity,stage:g.stage,events:g.events,distinctRows:g.distinctRows,unavailable:g.unavailable})),...(run.quality?{quality:{...run.quality.checks,checks:run.quality.checks.checks.map(({rows,...rest})=>detail?{...rest,rows}:rest)}}:{}),policyResults:(result.intelligence?.policies??[]).map(({ruleId,kind,severity,status,count})=>({ruleId,kind,severity,status,count})),excludedCount:result.issues.filter(i=>i.code==='EXCLUDED').length,lineageRefs:{recordCount:result.intelligence?.lineage.records.length??0},simulation:simulate(result,request.choices),...(approval?{reviewRef:{digest:approval.digest,warningAcknowledged:approval.warnings,revision:approval.revision}}:{}),...(manifest?{manifest}:{}),...(detail?{detail:{reviews:result.reviews,issues:result.issues,lineage:result.intelligence?.lineage.records??[]}}:{})};
 return canonical(summary);
}
