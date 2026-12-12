/** O01: read-only operations boundary. Not a session, evidence verdict or export authorization. */
import {fail,readCSV,type Table} from '../data';
import {readXLSX} from '../xlsx';
import {runTool,type ToolInput,runStudio,type StudioInput} from '../operations';
import {runIntelligenceTool,type IntelligenceInput} from '../intelligence/tools';
import {runWorkflow,type WorkflowRequest} from '../workflow/runner';
import {workflowParse,WORKFLOW_ENGINE_VERSION} from '../workflow/adapter';
import {invokeQuality,type QualityRequest} from '../quality/adapter';
import {QUALITY_ENABLED} from '../quality/profile';
import {evaluateReadiness,type ReadinessRequest,validateTable} from '../readiness/evaluate';
import {READINESS_ENABLED,evidenceVersion} from '../readiness/profiles';
import {rehearse,type MigrationRequest} from '../readiness/migration';

export const OPERATIONS_ADAPTER_VERSION=1;
type ParseInput={buffer:ArrayBuffer;format:'csv'|'xlsx';sheet:string;delimiter:string;scope:'public'|'studio'};
type DiagnosticToolInput=Omit<ToolInput,'id'>&{id:Exclude<ToolInput['id'],'csv-cleaner'|'xlsx-to-csv'>};
type QualityCheck=Extract<QualityRequest,{kind:'checks'}>;
export type OperationsRequest=
 |{kind:'public-diagnostic';input:DiagnosticToolInput}
 |{kind:'intelligence-diagnostic';input:IntelligenceInput}
 |{kind:'reconciliation';input:StudioInput}
 |{kind:'workflow';input:WorkflowRequest}
 |{kind:'quality-checks';input:QualityCheck}
 |{kind:'readiness';input:ReadinessRequest}
 |{kind:'migration';input:MigrationRequest};
export type OperationsAvailability={workflow:boolean;quality:boolean;readiness:boolean};
const enabled:OperationsAvailability={
 workflow:process.env.NEXT_PUBLIC_CE_WORKFLOW==='true',quality:QUALITY_ENABLED,readiness:READINESS_ENABLED
};
export async function operationsParse(p:ParseInput):Promise<Table>{
 if(p.scope!=='public'&&p.scope!=='studio')fail('OPERATIONS_SCOPE','Choose an explicit input scope');
 if(p.format!=='csv'&&p.format!=='xlsx')fail('FORMAT','Choose CSV or XLSX');
 if(p.scope==='studio')return workflowParse(p);
 return p.format==='csv'?readCSV(p.buffer,p.delimiter):readXLSX(p.buffer,p.sheet);
}
const diagnosticIds=new Set<string>(['csv-inspector','shopify-csv-validator','duplicate-sku-finder','barcode-validator','catalog-comparison','supplier-price-comparator','missing-data-detector','variant-checker']);
const unavailable=(family:string)=>({status:'UNAVAILABLE' as const,family,adapterVersion:OPERATIONS_ADAPTER_VERSION,reason:'This engine is unavailable in the current build; choose an existing tool or rerun when available.'});
const observed=<T>(family:string,engineVersion:string,result:T)=>({status:'OBSERVED' as const,family,adapterVersion:OPERATIONS_ADAPTER_VERSION,engineVersion,result});
/** OBSERVED only means the engine returned. No interpretation as complete/current/PASS.
 * Cap public diagnostic requests using existing table validation and public limits.
 * The caller must own revision/job and binding verification before using any result. */
function publicTable(t:Table){
 validateTable(t);
 if(t.rows.length>25000||(t.byteLength??0)>10*1024*1024)fail('OPERATIONS_LIMIT','Public tool input exceeds the inherited file or row limit');
}
export async function invokeOperations(request:OperationsRequest,availability:OperationsAvailability=enabled){
 if(!request||typeof request!=='object'||!Object.hasOwn(request,'kind')||!Object.hasOwn(request,'input')||Object.keys(request).length!==2)
  return fail('OPERATIONS_REQUEST','Unsupported diagnostic request; return to the original tool');
 switch(request.kind){
  case 'public-diagnostic':{
   if(!request.input||!diagnosticIds.has(request.input.id))return fail('OPERATIONS_REQUEST','This output is not a supported diagnostic; use its original tool');
   publicTable(request.input.table);if(request.input.other)publicTable(request.input.other);
   return observed('public-tool','v1',runTool(request.input));
  }
  case 'intelligence-diagnostic':{
   publicTable(request.input.table);if(request.input.other)publicTable(request.input.other);
   return observed('intelligence','v1.1',runIntelligenceTool(request.input));
  }
  case 'reconciliation':return observed('reconciliation','v1',await runStudio(request.input));
  case 'workflow':
   if(!availability.workflow||request.input.recipe.schemaVersion===2&&!availability.quality)return unavailable('workflow');
   return observed('workflow',String(WORKFLOW_ENGINE_VERSION),await runWorkflow(request.input));
  case 'quality-checks':
   if(!availability.quality)return unavailable('quality');
   if(request.input.kind!=='checks')return fail('OPERATIONS_REQUEST','Only diagnostic quality checks are supported');
   return observed('quality','v1.3',await invokeQuality(request.input));
  case 'readiness':
   if(!availability.readiness)return unavailable('readiness');
   return observed('readiness',evidenceVersion,await evaluateReadiness(request.input));
  case 'migration':
   if(!availability.readiness)return unavailable('migration');
   return observed('migration',evidenceVersion,rehearse(request.input));
  default:return fail('OPERATIONS_REQUEST','Unsupported diagnostic request; use the original workspace');
 }
}
