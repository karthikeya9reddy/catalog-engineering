import {canonical,fail} from '../data';
import {compileRecipe,parseConfig,fields,type Recipe,type Step} from './recipe';
import {importQualityConfig,portableQualityConfig,validateSchema,validateQualitySuite} from '../quality/schema';
import type {QualityConfiguration} from '../quality/config';
const error=(s:string):never=>fail('QUALITY_RECIPE',s);
export function pinQuality(recipe:Recipe,slotId:string,config:QualityConfiguration):Recipe{
 const schema=validateSchema(config.schema),suite=validateQualitySuite(config.suite,schema);
 if(schema.projectId!==recipe.projectId)error('Configuration project mismatch');
 const steps:Step[]=recipe.steps.filter(s=>s.kind!=='QUALITY_CHECK');
 steps.splice(steps.findIndex(s=>s.kind==='RECONCILE'),0,{id:crypto.randomUUID(),kind:'QUALITY_CHECK',config:{slotId,schemaRef:{id:schema.id,revision:schema.revision},suiteRef:{id:suite.id,revision:suite.revision}}});
 return compileRecipe({...recipe,schemaVersion:2,revision:recipe.revision+1,steps});
}
export function resolvedQuality(recipe:Recipe,config:QualityConfiguration|null){
 const step=recipe.steps.find(s=>s.kind==='QUALITY_CHECK');return step?.kind==='QUALITY_CHECK'&&!!config&&config.schema.projectId===recipe.projectId&&step.config.schemaRef.id===config.schema.id&&step.config.schemaRef.revision===config.schema.revision&&step.config.suiteRef.id===config.suite.id&&step.config.suiteRef.revision===config.suite.revision;
}
export function portableQualityRecipe(recipe:Recipe,config:QualityConfiguration){
 const r=compileRecipe(recipe),step=r.steps.find(s=>s.kind==='QUALITY_CHECK');
 if(step?.kind!=='QUALITY_CHECK'||!resolvedQuality(r,config))return error('Resolve pinned configuration before export');
 const slot=r.slots.findIndex(s=>s.id===step.config.slotId);
 const document={schemaVersion:2,kind:'CE_QUALITY_RECIPE',recipe:{name:r.name,slots:r.slots.map(s=>({role:s.role})),steps:r.steps.map(s=>s.kind==='QUALITY_CHECK'?{kind:s.kind,config:{supplierSlotIndex:slot}}:{kind:s.kind,config:s.config}),compatibility:r.engineCompatibility},configuration:JSON.parse(portableQualityConfig(config.schema,config.suite))};
 const text=canonical(document);parseConfig(text);return text;
}
export function importQualityRecipe(text:string,projectId:string,policySuiteRef:{id:string;revision:number}){
 const v=parseConfig(text);fields(v,['schemaVersion','kind','recipe','configuration']);
 if(v.schemaVersion!==2||v.kind!=='CE_QUALITY_RECIPE')return error('Unsupported quality recipe');
 const r=v.recipe;fields(r,['name','slots','steps','compatibility']);
 if(!Array.isArray(r.slots)||!Array.isArray(r.steps))return error('Invalid recipe');
 const config=importQualityConfig(canonical(v.configuration),projectId);
 const slots=r.slots.map(s=>{fields(s,['role']);return {id:crypto.randomUUID(),role:s.role}});
 const steps=r.steps.map(s=>{fields(s,['kind','config']);if(s.kind!=='QUALITY_CHECK')return {id:crypto.randomUUID(),kind:s.kind,config:s.config};fields(s.config,['supplierSlotIndex']);const index=s.config.supplierSlotIndex;if(typeof index!=='number'||!Number.isInteger(index)||slots[index]?.role!=='SUPPLIER')return error('Explicit supplier slot required');return {id:crypto.randomUUID(),kind:s.kind,config:{slotId:slots[index].id,schemaRef:{id:config.schema.id,revision:config.schema.revision},suiteRef:{id:config.suite.id,revision:config.suite.revision}}} as Step});
 const recipe=compileRecipe({schemaVersion:2,id:crypto.randomUUID(),projectId,revision:1,name:r.name,slots,steps,policySuiteRef:{id:policySuiteRef.id,revision:policySuiteRef.revision},engineCompatibility:r.compatibility});
 if(!resolvedQuality(recipe,config))return error('Quality step required');
 return {recipe,config};
}
