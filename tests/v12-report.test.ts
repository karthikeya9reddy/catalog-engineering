import {expect,it} from 'vitest';
import {compileRecipe,createRecipe} from '../src/engine/workflow/recipe';
import {executeWorkflow,runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
import {reviewWorkflow,exportWorkflow,workflowReport} from '../src/engine/workflow/report';
import {readCSV} from '../src/engine/data';
import {staging} from '../src/engine/operations';
import {portableRecipe} from '../src/engine/workflow/library';
import {reportText} from '../src/engine/workflow/report-text';
import type {Suite} from '../src/engine/intelligence/suite';
const suite:Suite={schemaVersion:1,id:'suite',revision:1,name:'Default',rules:[{id:'currency-check',kind:'CURRENCY_EQUALS',scope:{kind:'run'},severity:'BLOCK',parameters:{currency:'USD'}}]};
async function request():Promise<WorkflowRequest>{
 const recipe=createRecipe('p',suite);recipe.steps.push({id:'staging',kind:'EXPORT_STAGING',config:{}});
 const fixtures=['sku,cost\nPRIVATE-SENTINEL,20.00','sku,cost\nPRIVATE-SENTINEL,23.00\nUNMATCHED-SENTINEL,1.00'];
 const bindings=await Promise.all(recipe.slots.map(async(s,i)=>({slotId:s.id,table:await readCSV(new TextEncoder().encode(fixtures[i]).buffer,',',true),mapping:{sku:'sku',cost:'cost',gtin:'',quantity:'',trusted:true},mappingRevision:1,confirmed:true,currency:'USD',unit:'each',namespace:'merchant'})));
 return {recipe,bindings,suite,revision:1,choices:{},exclusions:{}};
}
it('blocked report is diagnostic and summary omits raw row values; detail requires consent',async()=>{
 const q=await request(),run=await runWorkflow(q);
 const p={request:q,digest:run.digest!,detail:false,detailConsent:false};
 const report=await workflowReport(p);
 expect(JSON.parse(report)).toMatchObject({kind:'CE_WORKFLOW_REPORT',status:'DIAGNOSTIC'});
 expect(report).not.toContain('PRIVATE-SENTINEL');expect(report).not.toContain('UNMATCHED-SENTINEL');
 await expect(workflowReport({...p,detail:true})).rejects.toThrow('consent');
 expect(await workflowReport({...p,detail:true,detailConsent:true})).toContain('PRIVATE-SENTINEL');
 await expect(reviewWorkflow({request:q,digest:run.digest!,confirmed:true,warnings:true})).rejects.toThrow('Resolve blockers');
});
it('requires warning acknowledgment, explicit request and fresh workflow and engine digest',async()=>{
 const q=await request();q.exclusions[JSON.stringify([q.recipe.slots[1].id,3])]='Explicitly excluded unknown product';
 const run=await runWorkflow(q);
 await expect(reviewWorkflow({request:q,digest:run.digest!,confirmed:true,warnings:false})).rejects.toThrow('acknowledge');
 const approval=await reviewWorkflow({request:q,digest:run.digest!,confirmed:true,warnings:true});
 const report=JSON.parse(await workflowReport({request:q,digest:run.digest!,approval,detail:false,detailConsent:false}));
 expect(report.status).toBe('REVIEWED');expect(report.reviewRef.digest).toBe(run.digest);
 expect(report.policyResults).toEqual(expect.arrayContaining([expect.objectContaining({ruleId:'currency-check',status:'PASS',severity:'BLOCK'})]));expect(report.excludedCount).toBe(1);expect(report.coverage.sourceRecords).toBe(3);expect(report.lineageRefs.recordCount).toBeGreaterThan(0);expect(report.diagnostics).toEqual(expect.arrayContaining([expect.objectContaining({code:'EXCLUDED',severity:'WARN'})]));
 const detail=JSON.parse(await workflowReport({request:q,digest:run.digest!,approval,detail:true,detailConsent:true}));expect(detail.detail.lineage.length).toBe(report.lineageRefs.recordCount);
 const portable=portableRecipe(q.recipe);for(const secret of [run.digest!,approval.engineDigest,'PRIVATE-SENTINEL','UNMATCHED-SENTINEL',q.bindings[0].table.hash,'Explicitly excluded unknown product'])expect(portable).not.toContain(secret);
 await expect(exportWorkflow({request:q,approval,explicit:false})).rejects.toThrow('Explicit');
 const exported=await exportWorkflow({request:q,approval,explicit:true});
 expect(exported.manifest.kind).toBe('STAGING_NOT_FOR_SHOPIFY');
 const {input}=await executeWorkflow(q);const direct=await staging({input:input!,approval:{digest:approval.engineDigest,warnings:true}});expect(exported.content).toBe(direct.content);expect(exported.manifest).toEqual(direct.manifest);expect(exported.content).toContain('23.00');
 await expect(exportWorkflow({request:{...q,revision:2},approval,explicit:true})).rejects.toThrow('Fresh');
 await expect(exportWorkflow({request:{...q,recipe:{...q.recipe,revision:2}},approval,explicit:true})).rejects.toThrow('Current');
 await expect(exportWorkflow({request:q,approval:report,explicit:true})).rejects.toThrow('Fresh');
});

it('blocks forbidden SHOPIFY_COST and retains plain-text output for sensitive markup',async()=>{
 const q=await request();
 const hostile=structuredClone(q.recipe);hostile.steps.push({id:'bad',kind:'SHOPIFY_COST',config:{}} as never);
 expect(()=>compileRecipe(hostile)).toThrow();
 q.exclusions[JSON.stringify([q.recipe.slots[1].id,3])]='<script>alert(1)</script>';
 const run=await runWorkflow(q);
 const json=await workflowReport({request:q,digest:run.digest!,detail:true,detailConsent:true});
 const text=reportText(json);
 expect(text).toContain('DIAGNOSTIC');expect(text).toContain('Explicitly requested sensitive detail');expect(text).toContain('<script>alert(1)</script>');expect(text).toContain('Not a Shopify import file.');
 expect(reportText(await workflowReport({request:q,digest:run.digest!,detail:false,detailConsent:false}))).not.toContain('<script>');
});

it('scenario changes require rerun and fresh review; stock and sale price remain untouched',async()=>{
 const q=await request();q.exclusions[JSON.stringify([q.recipe.slots[1].id,3])]='Exclude unknown';
 const run=await runWorkflow(q),approval=await reviewWorkflow({request:q,digest:run.digest!,warnings:true,confirmed:true});
 const source=structuredClone(q.bindings);
 const changed=structuredClone(q);changed.recipe.revision++;changed.revision++;changed.recipe.steps.splice(4,0,{id:'scenario',kind:'TRANSFORM_COST',config:{multiplier:'2/1',offset:'0'}});
 const scenario=await runWorkflow(changed);expect(scenario.digest).not.toBe(run.digest);expect(scenario.result?.canExport).toBe(false);
 await expect(exportWorkflow({request:changed,approval,explicit:true})).rejects.toThrow('Fresh');
 for(const field of ['stock','price']){const hostile=structuredClone(changed);const step=hostile.recipe.steps.find(s=>s.kind==='TRANSFORM_COST')!;Object.assign(step.config,{field});await expect(runWorkflow(hostile)).rejects.toThrow('unsupported fields')}
 expect(q.bindings).toEqual(source);
});

it('formula-like identities fail the inherited CSV staging gate through workflow',async()=>{
 const q=await request();
 for(let i=0;i<2;i++)q.bindings[i].table=await readCSV(new TextEncoder().encode('sku,cost\n=FORMULA,'+(i?'23.00':'20.00')).buffer,',',true);
 const result=await runWorkflow(q);expect(result.result?.canExport).toBe(false);
 await expect(reviewWorkflow({request:q,digest:result.digest!,confirmed:true,warnings:true})).rejects.toThrow('Resolve blockers');
});
