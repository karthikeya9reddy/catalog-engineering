import {it,expect} from 'vitest';
import {runStudio,type StudioInput} from '../src/engine/operations';
import {createRecipe} from '../src/engine/workflow/recipe';
import {runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
it('compares five warmed runs of shared engine and workflow on identical local fixture',async()=>{
 const suite={schemaVersion:1 as const,id:'suite',revision:1,name:'Default',rules:[]},recipe=createRecipe('benchmark',suite);
 const mapping={sku:'SKU',cost:'Cost',gtin:'',quantity:'',trusted:true},n=5000;
 const tables=[{headers:['SKU','Cost'],rows:Array.from({length:n},(_,i)=>['SKU'+i,'20.00']),hash:'base'},{headers:['SKU','Cost'],rows:Array.from({length:n},(_,i)=>['SKU'+i,i%2?'20.00':'23.00']),hash:'supplier'}];
 const sources=recipe.slots.map((s,i)=>({id:s.id,table:tables[i],mapping}));
 const input:StudioInput={baseline:sources[0],suppliers:[sources[1]],currency:'USD',thresholdBps:1500,multiplier:'1/1',offset:'0',choices:{},exclusions:{},intelligence:{suite}};
 const request:WorkflowRequest={recipe,bindings:sources.map(s=>({slotId:s.id,table:s.table,mapping,confirmed:true,mappingRevision:1,currency:'USD',unit:'each',namespace:'sku'})),suite,revision:1,choices:{},exclusions:{}};
 await runStudio(input);await runWorkflow(request);
 const a:number[]=[],b:number[]=[];
 for(let i=0;i<5;i++){
  const old=async()=>{const t=performance.now();const value=await runStudio(input);a.push(performance.now()-t);return value};
  const next=async()=>{const t=performance.now();const value=await runWorkflow(request);b.push(performance.now()-t);return value};
  const pair=i%2===0?[await old(),await next()] as const:[await next(),await old()] as const;
  const base=i%2===0?pair[0]:pair[1],workflow=i%2===0?pair[1]:pair[0];
  if(!('digest' in base)||!('result' in workflow))throw Error('Unexpected benchmark results');
  expect(workflow.result?.digest).toBe(base.digest);expect(workflow.result?.counts.ready).toBe(n/2);
 }
 const median=(v:number[])=>[...v].sort((x,y)=>x-y)[2];
 // Measurement, not a flaky wall-clock unit assertion; release gate evaluates the recorded ratio.
 console.info('WORKFLOW_BENCHMARK '+JSON.stringify({rows:n*2,baseline:a,workflow:b,baselineMedian:median(a),workflowMedian:median(b),ratio:median(b)/median(a)}));
},120000);
