import {evaluateReadiness,verifyReadinessSource,type ReadinessRequest} from './readiness/evaluate';
import {READINESS_ENABLED} from './readiness/profiles';
import {rehearse,verifiedProjection,type MigrationRequest} from './readiness/migration';
import {reviewShopifyPreflight,prepareShopifyPreflight,prepareShopifyImport,type ShopifyPreflightRequest,type ShopifyImportRequest} from './shopify-release-preflight';
import {invokeQuality,type QualityRequest} from './quality/adapter';
import {QUALITY_ENABLED} from './quality/profile';
import {reviewWorkflow,exportWorkflow,workflowReport,type ReviewRequest,type ExportRequest,type ReportRequest} from './workflow/report';
import {runWorkflow,type WorkflowRequest} from './workflow/runner';
import {readCSV,fail,digest} from './data';
import {readXLSX} from './xlsx';
import {runStudio,staging,runTool,type StudioInput,type ToolInput} from './operations';
import {studioSuggestions,confirmCrosswalk,type TextMapping,type ConfirmRequest} from './intelligence/matching';
import {conflictRows,batchPreview,applyBatch} from './intelligence/conflicts';
import {describe,compareSchema,validateDescriptor,type Descriptor} from './intelligence/drift';
import {inspectVariants} from './intelligence/variants';
import {runIntelligenceTool,type IntelligenceInput} from './intelligence/tools';
import type {Table} from './data';
type Parse={buffer:ArrayBuffer;format:string;sheet:string;delimiter:string;studio:boolean};
type Req={requestId:string;runId:string;revision:number}&({operation:'readiness';payload:ReadinessRequest}|{operation:'readiness-source-reference';payload:{table:Table;digest:string}}|{operation:'readiness-rehearse';payload:MigrationRequest}|{operation:'readiness-projection';payload:Parameters<typeof verifiedProjection>}|{operation:'shopify-preflight-review';payload:ShopifyPreflightRequest}|{operation:'shopify-import-export';payload:ShopifyImportRequest}|{operation:'shopify-preflight-verify';payload:Parameters<typeof prepareShopifyPreflight>[0]}|{operation:'quality';payload:QualityRequest}|{operation:'parse';payload:Parse}|{operation:'studio';payload:StudioInput}|{operation:'tool';payload:ToolInput}|{operation:'export';payload:Parameters<typeof staging>[0]}|{operation:'suggest';payload:{input:StudioInput;mappings:Record<string,TextMapping>}}|{operation:'confirm-crosswalk';payload:ConfirmRequest}|{operation:'conflict-report';payload:{input:StudioInput;filter:Parameters<typeof conflictRows>[1]}}|{operation:'batch-preview';payload:{input:StudioInput;kind:'keep'|'exclude'}}|{operation:'batch-apply';payload:{input:StudioInput;preview:ReturnType<typeof batchPreview>;reason:string;confirmed:boolean}}|{operation:'schema-describe';payload:{table:Table;supplierId:string;currency:string;unit:string}}|{operation:'schema-compare';payload:{previous:unknown;current:Descriptor;mapped:string[]}}|{operation:'variant-diagnostics';payload:{table:Table}}|{operation:'intelligence-tool';payload:IntelligenceInput}|{operation:'workflow-run';payload:WorkflowRequest}|{operation:'workflow-review';payload:ReviewRequest}|{operation:'workflow-export';payload:ExportRequest}|{operation:'workflow-report';payload:ReportRequest});
self.onmessage=async(e:MessageEvent<Req>)=>{const q=e.data;const base={requestId:q.requestId,runId:q.runId,revision:q.revision};try{let value;switch(q.operation){
 case 'readiness':if(!READINESS_ENABLED)fail('OPERATION','Readiness preview is disabled');value=await evaluateReadiness(q.payload);break;
 case 'readiness-source-reference':if(!READINESS_ENABLED)fail('OPERATION','Readiness preview is disabled');value=await verifyReadinessSource(q.payload.table,q.payload.digest);break;
 case 'readiness-rehearse':if(!READINESS_ENABLED)fail('OPERATION','Readiness preview is disabled');value={...rehearse(q.payload),runDigest:await digest({schemaVersion:1,request:q.payload})};break;
 case 'readiness-projection':if(!READINESS_ENABLED)fail('OPERATION','Readiness preview is disabled');value=await verifiedProjection(...q.payload);break;
 case 'shopify-preflight-review':if(process.env.NEXT_PUBLIC_CE_SHOPIFY_PREFLIGHT!=='true'&&process.env.NEXT_PUBLIC_CE_SHOPIFY_ADAPTER!=='true')fail('OPERATION','Shopify preflight preview is disabled');value=await reviewShopifyPreflight(q.payload);break;
 case 'shopify-import-export':value=await prepareShopifyImport(q.payload);break;
 case 'shopify-preflight-verify':if(process.env.NEXT_PUBLIC_CE_SHOPIFY_PREFLIGHT!=='true')fail('OPERATION','Shopify preflight preview is disabled');value=(await prepareShopifyPreflight(q.payload)).manifest;break;
 case 'quality':if(!QUALITY_ENABLED)fail('OPERATION','Quality preview is disabled');value=await invokeQuality(q.payload);break;
 case 'parse':{const p=q.payload;value=p.format==='xlsx'?await readXLSX(p.buffer,p.sheet,p.studio):await readCSV(p.buffer,p.delimiter,p.studio);break}
 case 'workflow-review':if(!QUALITY_ENABLED&&q.payload.request.recipe.schemaVersion===2)fail('OPERATION','Quality preview is disabled');value=await reviewWorkflow(q.payload);break;
 case 'workflow-export':if(!QUALITY_ENABLED&&q.payload.request.recipe.schemaVersion===2)fail('OPERATION','Quality preview is disabled');value=await exportWorkflow(q.payload);break;
 case 'workflow-report':if(!QUALITY_ENABLED&&q.payload.request.recipe.schemaVersion===2)fail('OPERATION','Quality preview is disabled');value=await workflowReport(q.payload);break;
 case 'workflow-run':if(!QUALITY_ENABLED&&q.payload.recipe.schemaVersion===2)fail('OPERATION','Quality preview is disabled');value=await runWorkflow(q.payload);break;
 case 'studio':value=await runStudio(q.payload);break;
 case 'tool':value=runTool(q.payload);break;
 case 'export':value=await staging(q.payload);break;
 case 'suggest':value=await studioSuggestions(q.payload.input,q.payload.mappings);break;
 case 'confirm-crosswalk':value=await confirmCrosswalk(q.payload);break;
 case 'conflict-report':value=conflictRows(await runStudio(q.payload.input),q.payload.filter);break;
 case 'batch-preview':{const r=await runStudio(q.payload.input),kind=q.payload.kind;value=batchPreview(r,kind,kind==='keep'?r.reviews.filter(r=>r.status==='conflict').map(r=>r.key):r.issues.filter(i=>i.code==='UNMATCHED').map(i=>JSON.stringify([i.source,i.row])));break}
 case 'batch-apply':value=applyBatch(await runStudio(q.payload.input),q.payload.input,q.payload.preview,q.payload.reason,q.payload.confirmed);break;
 case 'schema-describe':value=describe(q.payload.table,q.payload.supplierId,1,q.payload.currency,q.payload.unit);break;
 case 'schema-compare':value=compareSchema(validateDescriptor(q.payload.previous),validateDescriptor(q.payload.current),q.payload.mapped);break;
 case 'intelligence-tool':value=runIntelligenceTool(q.payload);break;
 case 'variant-diagnostics':value=inspectVariants(q.payload.table);break;
 default:fail('OPERATION','Unknown operation')
 }self.postMessage({...base,type:'result',value})}catch(error){self.postMessage({...base,type:'error',code:'PROCESSING',safeMessage:error instanceof Error?(typeof q.operation==='string'&&q.operation.startsWith('workflow-')?error.message.slice(0,400):error.message):'Processing failed'})}};
