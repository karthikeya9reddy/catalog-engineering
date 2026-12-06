import {expect,it} from 'vitest';
import {createRecipe} from '../src/engine/workflow/recipe';
import {runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
import {reviewWorkflow,exportWorkflow,workflowReport} from '../src/engine/workflow/report';
import {readCSV} from '../src/engine/data';
const suite={schemaVersion:1 as const,id:'suite',revision:1,name:'Default',rules:[]};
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
 await expect(exportWorkflow({request:q,approval,explicit:false})).rejects.toThrow('Explicit');
 const exported=await exportWorkflow({request:q,approval,explicit:true});
 expect(exported.manifest.kind).toBe('STAGING_NOT_FOR_SHOPIFY');expect(exported.content).toContain('23.00');
 await expect(exportWorkflow({request:{...q,revision:2},approval,explicit:true})).rejects.toThrow('Fresh');
 await expect(exportWorkflow({request:{...q,recipe:{...q.recipe,revision:2}},approval,explicit:true})).rejects.toThrow('Current');
 await expect(exportWorkflow({request:q,approval:report,explicit:true})).rejects.toThrow('Fresh');
});
