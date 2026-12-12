import {describe,it,expect} from 'vitest';
import {readCSV,digest} from '../src/engine/data';
import {rehearse,type MigrationRequest} from '../src/engine/readiness/migration';
import {qualityChecks,type QualitySchema,type QualitySuite} from '../src/engine/quality/schema';
import {evaluateReadiness} from '../src/engine/readiness/evaluate';
import {profile,type Selection} from '../src/engine/readiness/profiles';
import {createRecipe} from '../src/engine/workflow/recipe';
import {runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
import {bindExistingReview,runExistingReview,type ExistingReview} from '../src/engine/operations-review/existing-review';
import {ReviewSession} from '../src/engine/operations-review/session';
import {reviewChecklist,confirmScope,diagnosticPacket} from '../src/engine/operations-review/review';
const available={quality:true,readiness:true,workflow:true};
const parse=(s:string)=>readCSV(new TextEncoder().encode(s).buffer);
const start=async(h:ExistingReview)=>{const s=new ReviewSession();expect(await s.select(await bindExistingReview(h,1,available))).toBe(true);return {s,job:s.start()}};
const run=async(h:ExistingReview)=>{const {s,job}=await start(h);const r=await runExistingReview(h,job,true,available);expect(s.complete(job,r.evidence,r.complete)).toBe(true);return {s,r,job}};
describe('existing engine review handoffs',()=>{
 it('uses actual quality checks and never promotes a blocked result',async()=>{
  const table=await parse('SKU,Title\n001,One\n002,\n');
  const schema:QualitySchema={schemaVersion:1,id:'schema',projectId:'local',revision:1,name:'Sample',fieldSpecs:[{id:'sku',role:'IDENTITY',sourceColumnRef:'SKU',label:'SKU',type:'TEXT',required:true,allowBlank:false},{id:'title',role:'PROTECTED',sourceColumnRef:'Title',label:'Title',type:'TEXT',required:true,allowBlank:false}],uniqueKeys:[['sku']],extraFields:'ALLOW'};
  const suite:QualitySuite={schemaVersion:1,id:'suite',revision:1,name:'Sample',rules:[]};
  const h:ExistingReview={schemaVersion:1,kind:'quality',sourceRevision:3,completeness:'COMPLETE',sourceRole:'SOURCE',request:{kind:'checks',table,schema,suite},expected:qualityChecks(table,schema,suite)};
  const {s,r,job}=await run(h);expect(r.evidence.find(e=>e.checkId==='quality:schema-title')?.outcome).toBe('FAIL');expect((await reviewChecklist(s.current(),'quality',await confirmScope(s.current(),true))).status).toBe('BLOCKED');
  await expect(runExistingReview({...h,sourceRevision:4},job,true,available)).rejects.toThrow('STALE');
  await expect(bindExistingReview(h,1,{...available,quality:false})).rejects.toThrow('HANDOFF');
  const tampered:ExistingReview={...h,expected:{...h.expected,blocked:false}};const fresh=await start(tampered);await expect(runExistingReview(tampered,fresh.job,true,available)).rejects.toThrow('STALE');
 });
 it('retains current readiness rule outcomes and rejects mismatched originating revision',async()=>{
  const table=await parse('id,title,description,link,image_link,availability,price\n001,Sample,Example,https://example.invalid/a,https://example.invalid/b,in_stock,20.00 USD\n');
  const selection:Selection={id:'google',version:'1.0',context:{purpose:'online',country:'US',currency:'USD',language:'en'},mapping:Object.fromEntries(profile('google').fields.map(f=>[f.id,table.headers.includes(f.id)?table.headers.indexOf(f.id):null]))};
  const request={table,selections:[selection],excluded:[],revision:5,confirmed:true};
  const h:ExistingReview={schemaVersion:1,kind:'readiness',sourceRevision:5,completeness:'COMPLETE',request,expected:await evaluateReadiness(request)};
  const {r}=await run(h);expect(r.evidence.some(e=>e.checkId.startsWith('readiness:'))).toBe(true);
  await expect(bindExistingReview({...h,sourceRevision:6},1,available)).rejects.toThrow('HANDOFF');
 });
 it('reuses workflow engine, exact amount and guard independence',async()=>{
  const suite={schemaVersion:1 as const,id:'suite',revision:1,name:'Default',rules:[]},recipe=createRecipe('project',suite);
  const bindings=await Promise.all(recipe.slots.map(async slot=>({slotId:slot.id,table:await parse(slot.role==='BASELINE'?'sku,cost\n001,20.00\n002,15.00':'sku,cost\n001,23.00\n002,15.00'),mapping:{sku:'sku',gtin:'',cost:'cost',quantity:'',trusted:true},mappingRevision:1,confirmed:true,currency:'USD',unit:'each',namespace:'merchant-sku'})));
  const request:WorkflowRequest={recipe,bindings,suite,revision:1,choices:{},exclusions:{}};
  const h:ExistingReview={kind:'workflow',schemaVersion:1,sourceRevision:1,completeness:'COMPLETE',request,expected:await runWorkflow(request)};
  const {s,r}=await run(h);expect(r.impact?.baseline.groups[0]).toMatchObject({baseline:'35.00',candidate:'38.00',delta:'3.00'});
  const p=await diagnosticPacket(s.current(),'workflow',r.issues,[]);expect(p.data).not.toContain(bindings[0].table.hash);expect(p.data).not.toMatch(/"approval"|"canExport"/);
  await expect(bindExistingReview({...h,expected:{...h.expected,state:'WAITING_MAPPING'}},1,available)).rejects.toThrow('HANDOFF');
 });
});

it('reproduces exact migration coverage, excludes unmatched and never infers store operations',async()=>{
 const request:MigrationRequest={source:await parse('SKU,Title\n001,One\n002,Two\n003,Three\n004,Four\n004,Duplicate'),destination:await parse('SKU,Title\n001,One\n002,Changed\n005,Five\n004,Four'),sourceKey:0,destinationKey:0,confirmedSharedSku:true,fields:[{kind:'text',source:1,destination:1}]};
 const actual=rehearse(request),expected={...actual,runDigest:await digest({schemaVersion:1,request})};
 const h:ExistingReview={schemaVersion:1,kind:'migration',sourceRevision:7,completeness:'COMPLETE',request,expected};
 const {r,s,job}=await run(h);
 expect(r.migration?.counts).toEqual({SOURCE_ONLY:1,DESTINATION_ONLY:1,MATCHED_IDENTICAL:1,MATCHED_DIFFERENT:1,MATCHED_INCOMPLETE:0,AMBIGUOUS:1,INVALID:0});
 expect(r.migration?.limitation).toContain('no creation, deletion or live-store claims');
 expect(r.impact).toBeNull();expect(r.issues.some(i=>i.reference?.artifactId==='migration-destination')).toBe(true);
 expect((await reviewChecklist(s.current(),'migration',await confirmScope(s.current(),true))).status).toBe('BLOCKED');
 await expect(runExistingReview({...h,sourceRevision:8},job,true,available)).rejects.toThrow('STALE');
 const forged:ExistingReview={...h,expected:{...expected,counts:{...expected.counts,SOURCE_ONLY:0}}};const bad=await start(forged);await expect(runExistingReview(forged,bad.job,true,available)).rejects.toThrow('STALE');
 await expect(bindExistingReview(h,1,{...available,readiness:false})).rejects.toThrow('HANDOFF');
});
