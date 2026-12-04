import {appendFileSync} from 'node:fs';
import {it} from 'vitest';
import {runStudio,type StudioInput} from '../src/engine/operations';
it('matched deterministic performance fixture',async()=>{
 const mapping={sku:'SKU',gtin:'',cost:'Cost',quantity:'',trusted:true};
 for(const n of [500,5000,25000,50000]){
 const base=Array.from({length:n},(_,i)=>['SKU'+i,'20.00']),offers=Array.from({length:n},(_,i)=>['SKU'+i,i%2?'20.00':'23.00']);
 const input:StudioInput={baseline:{id:'base',table:{headers:['SKU','Cost'],rows:base,hash:'baseline-'+n},mapping},suppliers:[{id:'s',table:{headers:['SKU','Cost'],rows:offers,hash:'offer-'+n},mapping}],currency:'USD',thresholdBps:1500,multiplier:'1/1',offset:'0',choices:{},exclusions:{}};
 await runStudio(input);const timings:number[]=[];for(let i=0;i<5;i++){const start=performance.now();const r=await runStudio(input);timings.push(performance.now()-start);if(r.counts.ready!==n/2)throw Error('unexpected fixture result')}
 if(process.env.BENCHMARK_OUTPUT)appendFileSync(process.env.BENCHMARK_OUTPUT,JSON.stringify({totalRows:n*2,medianMs:timings.sort((a,b)=>a-b)[2],runs:timings})+'\n');
 }
},120000);
