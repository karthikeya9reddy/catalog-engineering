import {canonical,currency,fail} from '../data';
import {transform} from '../operations';
import {WORKFLOW_ENGINE_VERSION} from './adapter';
export const stepKinds=['BIND_INPUTS','VALIDATE_INPUTS','MAP_FIELDS','QUALITY_CHECK','RECONCILE','TRANSFORM_COST','RUN_POLICIES','SIMULATE','REVIEW','REPORT','EXPORT_STAGING'] as const;
export type StepKind=typeof stepKinds[number];
type Empty=Record<string,never>;
export type Step={id:string}&(
 {kind:Exclude<StepKind,'TRANSFORM_COST'|'RUN_POLICIES'|'QUALITY_CHECK'>;config:Empty}|
 {kind:'QUALITY_CHECK';config:{slotId:string;schemaRef:{id:string;revision:number};suiteRef:{id:string;revision:number}}}|
 {kind:'TRANSFORM_COST';config:{multiplier:string;offset:string}}|
 {kind:'RUN_POLICIES';config:{currency:string;thresholdBps:number;absoluteDelta?:string}}
 );
export type Recipe={schemaVersion:1|2;id:string;projectId:string;revision:number;name:string;description?:string;slots:{id:string;role:'BASELINE'|'SUPPLIER';supplierProfileId?:string}[];steps:Step[];policySuiteRef:{id:string;revision:number};engineCompatibility:{minSchemaVersion:number;maxSchemaVersion:number}};
export const MAX_IMPORT_BYTES=256*1024;
function invalid(detail:string):never{return fail('RECIPE',detail)}
export function assertSafeJson(value:unknown){
 let nodes=0;
 const visit=(x:unknown,depth:number)=>{
  if(++nodes>50000||depth>24)invalid('Configuration exceeds complexity limit');
  if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return;
  if(!x||typeof x!=='object')invalid('Non-JSON value');
  if(!Array.isArray(x)&&Object.getPrototypeOf(x)!==Object.prototype&&Object.getPrototypeOf(x)!==null)invalid('Invalid object prototype');
  for(const k of Object.keys(x)){
   if(['__proto__','constructor','prototype'].includes(k))invalid('Forbidden JSON property');
   const d=Object.getOwnPropertyDescriptor(x,k);
   if(!d||!('value' in d))invalid('Invalid JSON property');
   visit(d!.value,depth+1);
  }
 };
 visit(value,0);
 if(new TextEncoder().encode(canonical(value)).byteLength>MAX_IMPORT_BYTES)invalid('Configuration exceeds 256 KiB');
}
export function parseConfig(text:string):unknown{
 if(new TextEncoder().encode(text).byteLength>MAX_IMPORT_BYTES)invalid('Configuration exceeds 256 KiB');
 let v:unknown;try{v=JSON.parse(text)}catch{invalid('Malformed JSON')}
 assertSafeJson(v);return v;
}
export const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export function fields(v:unknown,required:string[],optional:string[]=[]):asserts v is Record<string,unknown>{
 if(!object(v)||required.some(k=>!Object.hasOwn(v,k))||Object.keys(v).some(k=>!required.includes(k)&&!optional.includes(k)))invalid('Missing or unsupported fields');
}
export const str=(v:unknown,max=120):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export const revision=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1;
const freeze=<T>(value:T):T=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value)}return value};
export function compileRecipe(value:unknown):Readonly<Recipe>{
 assertSafeJson(value);
 fields(value,['schemaVersion','id','projectId','revision','name','slots','steps','policySuiteRef','engineCompatibility'],['description']);
 if(value.schemaVersion!==1&&value.schemaVersion!==2||!str(value.id)||!str(value.projectId)||!str(value.name)||!revision(value.revision)||value.description!==undefined&&(typeof value.description!=='string'||value.description.length>1000))invalid('Unsupported recipe or metadata');
 const {slots,steps,policySuiteRef,engineCompatibility}=value;
 fields(policySuiteRef,['id','revision']);if(!str(policySuiteRef.id)||!revision(policySuiteRef.revision))invalid('Resolve a valid policy suite revision');
 fields(engineCompatibility,['minSchemaVersion','maxSchemaVersion']);if(!revision(engineCompatibility.minSchemaVersion)||!revision(engineCompatibility.maxSchemaVersion)||engineCompatibility.minSchemaVersion>WORKFLOW_ENGINE_VERSION||engineCompatibility.maxSchemaVersion<WORKFLOW_ENGINE_VERSION)invalid('Incompatible engine version');
 if(!Array.isArray(slots)||slots.length<2||slots.length>6)invalid('Use one baseline and 1–5 supplier slots');
 const ids=new Set<string>();let baseline=0;
 for(const s of slots as unknown[]){
  fields(s,['id','role'],['supplierProfileId']);
  if(!str(s.id)||ids.has(s.id)||s.role!=='BASELINE'&&s.role!=='SUPPLIER'||s.supplierProfileId!==undefined&&(!str(s.supplierProfileId)||s.role!=='SUPPLIER'))invalid('Invalid or duplicate slot');
  ids.add(s.id as string);if(s.role==='BASELINE')baseline++;
 }
 if(baseline!==1)invalid('Exactly one baseline slot required');
 if(!Array.isArray(steps)||steps.length>24)invalid('Maximum 24 steps');
 let previous=-1;const seen=new Set<StepKind>(),stepIds=new Set<string>();
 for(const [index,s] of (steps as unknown[]).entries()){
  fields(s,['id','kind','config']);const kind=s.kind as StepKind,order=stepKinds.indexOf(kind);
  if(!str(s.id)||stepIds.has(s.id)||order<=previous||order<0)invalid('Step '+(index+1)+': unknown, duplicate or out of order');
  stepIds.add(s.id as string);seen.add(kind);previous=order;
  if(kind==='QUALITY_CHECK'){
   if(value.schemaVersion!==2)invalid('QUALITY_CHECK requires recipe schemaVersion 2');
   fields(s.config,['slotId','schemaRef','suiteRef']);
   const slotId=s.config.slotId;if(!str(slotId)||!(slots as {id:string;role:string}[]).some(slot=>slot.id===slotId&&slot.role==='SUPPLIER'))invalid('Quality checks require an explicit supplier slot');
   for(const ref of [s.config.schemaRef,s.config.suiteRef]){fields(ref,['id','revision']);if(!str(ref.id)||!revision(ref.revision))invalid('Missing quality reference')}
  }else if(kind==='TRANSFORM_COST'){
   fields(s.config,['multiplier','offset']);
   if(typeof s.config.multiplier!=='string'||typeof s.config.offset!=='string'||!/^\d{1,9}\/\d{1,9}$/.test(s.config.multiplier)||!/^[-+]?\d{1,13}$/.test(s.config.offset))invalid('Invalid transform configuration');
   transform(0n,s.config.multiplier as string,'0');
  }else if(kind==='RUN_POLICIES'){
   fields(s.config,['currency','thresholdBps'],['absoluteDelta']);
   if(typeof s.config.currency!=='string'||typeof s.config.thresholdBps!=='number'||!Number.isInteger(s.config.thresholdBps)||s.config.thresholdBps<0||s.config.thresholdBps>100000||s.config.absoluteDelta!==undefined&&(typeof s.config.absoluteDelta!=='string'||!/^\d{1,13}$/.test(s.config.absoluteDelta)))invalid('Invalid policy configuration');
   currency(s.config.currency as string);
  }else fields(s.config,[]);
 }
 for(const k of ['BIND_INPUTS','VALIDATE_INPUTS','MAP_FIELDS','RECONCILE','RUN_POLICIES','REVIEW','REPORT'] as const)if(!seen.has(k))invalid('Missing required step: '+k);
 return freeze(JSON.parse(canonical(value)) as Recipe);
}
export function createRecipe(projectId:string,suite:{id:string;revision:number},supplierCount=1):Recipe{
 if(!Number.isInteger(supplierCount)||supplierCount<1||supplierCount>5)invalid('Use 1–5 suppliers');
 const id=()=>crypto.randomUUID();
 return {schemaVersion:1,id:id(),projectId,revision:1,name:'Supplier catalog workflow',slots:[{id:id(),role:'BASELINE'},...Array.from({length:supplierCount},()=>({id:id(),role:'SUPPLIER' as const}))],steps:stepKinds.filter(k=>k!=='TRANSFORM_COST'&&k!=='EXPORT_STAGING'&&k!=='QUALITY_CHECK').map((kind):Step=>{if(kind==='RUN_POLICIES')return {id:id(),kind,config:{currency:'USD',thresholdBps:1500}};return {id:id(),kind,config:{}}}),policySuiteRef:{id:suite.id,revision:suite.revision},engineCompatibility:{minSchemaVersion:1,maxSchemaVersion:1}};
}
