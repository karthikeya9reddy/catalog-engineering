import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {compileRecipe,createRecipe,parseConfig,type Recipe} from '../src/engine/workflow/recipe';
import {runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
import {workflowParse} from '../src/engine/workflow/adapter';
const suite={schemaVersion:1 as const,id:'suite',revision:1,name:'Default',rules:[]};
const recipe=()=>createRecipe('project',suite);
const fixture=(name:string)=>readFileSync(new URL('./fixtures/workflow/'+name,import.meta.url),'utf8');
async function request():Promise<WorkflowRequest>{
 const r=recipe();
 const bindings=await Promise.all(r.slots.map(async s=>({slotId:s.id,table:await workflowParse({format:'csv',buffer:new TextEncoder().encode(fixture(s.role==='BASELINE'?'baseline.csv':'supplier-a.csv')).buffer,delimiter:',',sheet:''}),mapping:{sku:'sku',gtin:'',cost:'cost',quantity:'',trusted:true},mappingRevision:1,confirmed:true,currency:'USD',unit:'each',namespace:'merchant-sku'})));
 return {recipe:r,bindings,suite,revision:1,choices:{},exclusions:{}};
}
describe('W02 recipe compiler',()=>{
 it('compiles required plan and freezes a separate copy',()=>{
  const r=recipe(),compiled=compileRecipe(r);
  expect(compiled).toEqual(r);expect(Object.isFrozen(compiled.steps[0].config)).toBe(true);
  r.name='Changed';expect(compiled.name).not.toBe(r.name);
 });
 it.each(['REVIEW','RUN_POLICIES','REPORT'])('rejects missing %s',kind=>{
  const r=recipe();r.steps=r.steps.filter(s=>s.kind!==kind);expect(()=>compileRecipe(r)).toThrow('Missing required step');
 });
 it('rejects duplicate, out of order, unknown, extra and incompatible steps',()=>{
  const original=recipe(),r=()=>structuredClone(original);
  const duplicate=r();duplicate.steps.splice(4,0,{...duplicate.steps[3],id:'duplicate'});
  const reorder=r();reorder.steps.reverse();
  const unknown=r();(unknown.steps[2] as unknown as {kind:string}).kind='EXECUTE_SCRIPT';
  const early=r();early.steps.splice(3,0,{id:'export',kind:'EXPORT_STAGING',config:{}});
  for(const v of [duplicate,reorder,unknown,early,{...r(),url:'https://bad.invalid'}, {...r(),engineCompatibility:{minSchemaVersion:2,maxSchemaVersion:3}}])expect(()=>compileRecipe(v)).toThrow();
 });
 it('rejects oversize, six suppliers, prototype pollution and unknown import versions',()=>{
  const r=recipe();expect(()=>compileRecipe({...r,steps:Array(25).fill(r.steps[0])})).toThrow('Maximum 24');
  expect(()=>createRecipe('project',suite,6)).toThrow();
  expect(()=>parseConfig(fixture('reject-prototype.json'))).toThrow('Forbidden');
  expect(()=>compileRecipe(parseConfig(fixture('reject-unknown-recipe.json')))).toThrow();
  expect(()=>parseConfig(' '.repeat(256*1024+1))).toThrow('256 KiB');
  expect(()=>parseConfig('['.repeat(25)+ '0'+']'.repeat(25))).toThrow('complexity');
 });
});
describe('W02 deterministic workflow',()=>{
 it('reuses exact engine, binds revision and shows mandatory blocks',async()=>{
  const q=await request(),first=await runWorkflow(q),second=await runWorkflow({...q,revision:2});
  expect(first.state).toBe('BLOCKED');expect(first.digest).toBe(second.digest);
  expect(first.result?.reviews.map(r=>r.after)).toEqual(['2300','1500','1700','200']);
  expect(first.result?.canExport).toBe(false);
  const changed=await runWorkflow({...q,recipe:{...q.recipe,revision:2}});
  expect(changed.digest).not.toBe(first.digest);
 });
 it('waits on incomplete or mismatched declarations; does not guess',async()=>{
  const q=await request();q.bindings[1].mapping=undefined;
  expect(await runWorkflow(q)).toMatchObject({state:'WAITING_MAPPING',steps:['BIND_INPUTS','VALIDATE_INPUTS']});
  q.bindings[1].mapping=q.bindings[0].mapping;q.bindings[1].currency='EUR';
  const mixed=await runWorkflow(q);expect(mixed.state).toBe('WAITING_MAPPING');expect(mixed.result).toBeUndefined();
  q.bindings[1].currency='USD';q.bindings[1].unit='case';expect((await runWorkflow(q)).state).toBe('WAITING_MAPPING');
 });
 it('does not pick conflicting offers or treat an unknown item as deletion',async()=>{
  const q=await request();const r=createRecipe('project',suite,2);
  q.recipe=r;q.bindings[0].slotId=r.slots[0].id;q.bindings[1].slotId=r.slots[1].id;
  q.bindings.push({...q.bindings[1],slotId:r.slots[2].id,table:await workflowParse({format:'csv',buffer:new TextEncoder().encode(fixture('supplier-b.csv')).buffer,delimiter:',',sheet:''})});
  const run=await runWorkflow(q);
  expect(run.result?.reviews[0]).toMatchObject({status:'conflict',selected:null,after:null});
  expect(run.result?.issues.some(i=>i.code==='UNMATCHED')).toBe(true);
  expect(run.result?.canExport).toBe(false);
 });
 it('rejects stale policy reference, unknown slot and invalid revision',async()=>{
  const q=await request();
  await expect(runWorkflow({...q,recipe:{...q.recipe,policySuiteRef:{id:'suite',revision:2}} as Recipe})).rejects.toThrow('policy revision');
  await expect(runWorkflow({...q,bindings:[...q.bindings,{...q.bindings[0],slotId:'unknown'}]})).rejects.toThrow('input slot');
  await expect(runWorkflow({...q,revision:0})).rejects.toThrow('Invalid revision');
 });
});

describe('workflow session revision ownership',()=>{
 it('discards delayed results after edit or cancellation and reports safe failure',async()=>{
  const {WorkflowSession}=await import('../src/components/workflow-session');
  const q=await request();
  let complete:(v:unknown)=>void=()=>{};
  const driver={cancel:()=>{},run:()=>new Promise(resolve=>{complete=resolve})} as unknown as ConstructorParameters<typeof WorkflowSession>[1];
  const session=new WorkflowSession(()=>{},driver);
  const first=session.run(q);session.edit();complete({state:'WAITING_REVIEW',revision:1,steps:[]});await first;
  expect(session.current().phase).toBe('DRAFT');expect(session.current().result).toBeUndefined();
  const second=session.run(q);session.cancel();complete({state:'WAITING_REVIEW',revision:3,steps:[]});await second;
  expect(session.current().phase).toBe('CANCELLED');
  const failed=new WorkflowSession(()=>{},{cancel:()=>{},run:async()=>{throw Error('Raw internal failure')}});await failed.run(q);
  expect(failed.current()).toMatchObject({phase:'FAILED',message:'Workflow could not finish. Review inputs and settings before retrying.'});
 });
});

it('rejects nested prototype keys, external execution fields and protected-field transformations',()=>{
 const r=recipe();
 for(const key of ['constructor','prototype','__proto__']){
  const hostile=JSON.parse(JSON.stringify(r));Object.defineProperty(hostile.steps[0].config,key,{enumerable:true,value:{unsafe:true}});
  expect(()=>compileRecipe(hostile)).toThrow('Forbidden JSON property');
 }
 const v=recipe();v.steps.splice(4,0,{kind:'TRANSFORM_COST',id:'protected',config:{multiplier:'1/1',offset:'0',field:'stock'} as never});
 expect(()=>compileRecipe(v)).toThrow('unsupported fields');
 const x=recipe();(x.steps[0].config as Record<string,string>).url='https://example.invalid';
 expect(()=>compileRecipe(x)).toThrow('unsupported fields');
});
