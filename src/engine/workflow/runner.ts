import {evaluatePolicies} from '../intelligence/policy';
import type {References} from '../quality/report';
import {type qualityChecks,validateSchema,validateQualitySuite,type QualitySchema,type QualitySuite} from '../quality/schema';
import {digest,fail,type Table} from '../data';
import type {Mapping,StudioInput} from '../operations';
import {validateSuite,type Suite} from '../intelligence/suite';
import {workflowReconcile,WORKFLOW_ENGINE_VERSION,WORKFLOW_ADAPTER_VERSION,type StudioResult} from './adapter';
import {compileRecipe,type Recipe,type StepKind} from './recipe';
export type Binding={slotId:string;table:Table;mapping?:Mapping;mappingRevision?:number;confirmed:boolean;currency:string;unit:string;namespace:string};
export type WorkflowRequest={recipe:Recipe;bindings:Binding[];suite:Suite;revision:number;choices:Record<string,string>;exclusions:Record<string,string>;decisionReasons?:Record<string,string>;quality?:{schema:QualitySchema;suite:QualitySuite;warningDigest?:string;references?:References}};
export type WorkflowState='WAITING_MAPPING'|'WAITING_REVIEW'|'BLOCKED'|'FAILED';
export type WorkflowResult={state:WorkflowState;revision:number;steps:StepKind[];digest?:string;sourceRecords?:number;result?:StudioResult;message?:string;quality?:{digest:string;checks:ReturnType<typeof qualityChecks>}};
export async function executeWorkflow(request:WorkflowRequest):Promise<{run:WorkflowResult;input?:StudioInput}>{
 const recipe=compileRecipe(request.recipe),suite=validateSuite(request.suite);
 if(!Number.isSafeInteger(request.revision)||request.revision<1)fail('RUN','Invalid revision');
 if(suite.id!==recipe.policySuiteRef.id||suite.revision!==recipe.policySuiteRef.revision)fail('POLICY','Resolve the recipe policy revision');
 const steps:StepKind[]=['BIND_INPUTS'];
 const bindings=new Map(request.bindings.map(b=>[b.slotId,b]));
 if(bindings.size!==request.bindings.length||request.bindings.some(b=>!recipe.slots.some(s=>s.id===b.slotId)))fail('SLOTS','Unknown or repeated input slot');
 if(recipe.slots.some(s=>!bindings.has(s.id)))return {run:{state:'WAITING_MAPPING',revision:request.revision,steps,message:'Bind all input slots'}};
 const ordered=recipe.slots.map(s=>bindings.get(s.id)!);
 steps.push('VALIDATE_INPUTS');
 const config=recipe.steps.find(s=>s.kind==='RUN_POLICIES')!;
 if(config.kind!=='RUN_POLICIES')fail('POLICY','Missing policy step');
 const baselineSlot=recipe.slots.find(s=>s.role==='BASELINE')!,base=bindings.get(baselineSlot.id)!;
 if(ordered.some(b=>!b.confirmed||!b.mapping||!b.mapping.cost||(!b.mapping.sku&&!b.mapping.gtin)||[b.mapping.sku,b.mapping.gtin,b.mapping.cost,b.mapping.quantity].filter(Boolean).some(h=>!b.table.headers.includes(h))||!Number.isSafeInteger(b.mappingRevision)||b.mappingRevision!<1||b.currency!==config.config.currency||!b.unit.trim()||b.unit!==base.unit||!b.namespace.trim()||b.mapping.trusted&&b.namespace!==base.namespace))return {run:{state:'WAITING_MAPPING',revision:request.revision,steps,message:'Confirm mapping, currency, unit and identity namespace for every source'}};
 steps.push('MAP_FIELDS');
 const qualityStep=recipe.steps.find(s=>s.kind==='QUALITY_CHECK');
 let quality:WorkflowResult['quality'];
 if(qualityStep?.kind==='QUALITY_CHECK'){
  const binding=bindings.get(qualityStep.config.slotId),declared=request.quality;
  if(!binding||!declared)fail('QUALITY','Resolve pinned quality configuration before reconciliation');
  const schema=validateSchema(declared.schema),suite=validateQualitySuite(declared.suite,schema);
  if(schema.projectId!==recipe.projectId||schema.id!==qualityStep.config.schemaRef.id||schema.revision!==qualityStep.config.schemaRef.revision||suite.id!==qualityStep.config.suiteRef.id||suite.revision!==qualityStep.config.suiteRef.revision)fail('QUALITY','Resolve pinned quality revisions');
  const checks=evaluatePolicies({kind:'DATASET',table:binding.table,schema,suite,references:declared.references});
  const refDigests=new Map<Table,string>(),referenceEvidence=[];
  for(const rule of suite.rules.filter(r=>r.kind==='RELATION_EXISTS')){const id=String(rule.parameters.referenceId),r=declared.references&&Object.hasOwn(declared.references,id)?declared.references[id]:undefined;if(!r)continue;let hash=refDigests.get(r.table);if(!hash){hash=await digest(r.table);refDigests.set(r.table,hash)}referenceEvidence.push({id,hash,columns:r.columns})}
  const qualityDigest=await digest({recipe,schema,suite,references:referenceEvidence,bindings:ordered.map(b=>({slotId:b.slotId,hash:b.table.hash,mapping:b.mapping,mappingRevision:b.mappingRevision,currency:b.currency,unit:b.unit,namespace:b.namespace})),source:{hash:binding.table.hash,headers:binding.table.headers,rows:binding.table.rows,mapping:binding.mapping,mappingRevision:binding.mappingRevision}});
  quality={digest:qualityDigest,checks};steps.push('QUALITY_CHECK');
  if(checks.blocked||checks.warnings&&declared.warningDigest!==qualityDigest)return {run:{state:'BLOCKED',revision:request.revision,steps,quality,digest:qualityDigest,message:checks.blocked?'Blocking quality checks; reconcile not run':'Acknowledge current quality warnings before reconciliation'}};
 }

 const transform=recipe.steps.find(s=>s.kind==='TRANSFORM_COST');
 const source=(b:Binding)=>({id:b.slotId,table:b.table,mapping:b.mapping!});
 const input:StudioInput={baseline:source(base),suppliers:recipe.slots.filter(s=>s.role==='SUPPLIER').map(s=>source(bindings.get(s.id)!)),currency:config.config.currency,thresholdBps:config.config.thresholdBps,multiplier:transform?.kind==='TRANSFORM_COST'?transform.config.multiplier:'1/1',offset:transform?.kind==='TRANSFORM_COST'?transform.config.offset:'0',choices:request.choices,exclusions:request.exclusions,intelligence:{suite},...(config.config.absoluteDelta===undefined?{}:{absoluteDelta:config.config.absoluteDelta}),...(request.decisionReasons?{decisionReasons:request.decisionReasons}:{})};
 // Reconciliation, transformation, mandatory checks and suite all execute in the inherited engine in one pass.
 const result=await workflowReconcile(input);
 steps.push('RECONCILE');if(transform)steps.push('TRANSFORM_COST');steps.push('RUN_POLICIES');if(recipe.steps.some(s=>s.kind==='SIMULATE'))steps.push('SIMULATE');
 const runDigest=await digest({recipe,sourceRefs:ordered.map(b=>({slotId:b.slotId,hash:b.table.hash,mappingRevision:b.mappingRevision,currency:b.currency,unit:b.unit,namespace:b.namespace})),engineVersion:WORKFLOW_ENGINE_VERSION,adapterVersion:WORKFLOW_ADAPTER_VERSION,engineDigest:result.digest,...(quality?{qualityDigest:quality.digest}:{})});
 const hard=result.issues.some(i=>i.severity==='BLOCK'&&!['CONFLICT','UNMATCHED'].includes(i.code));
 return {run:{state:hard?'BLOCKED':'WAITING_REVIEW',steps,revision:request.revision,digest:runDigest,...(quality?{quality}:{}),sourceRecords:ordered.reduce((n,b)=>n+b.table.rows.length,0),result},input};
}

export async function runWorkflow(request:WorkflowRequest):Promise<WorkflowResult>{return (await executeWorkflow(request)).run}
