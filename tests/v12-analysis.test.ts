import {expect,it} from 'vitest';
import {readCSV} from '../src/engine/data';
import {runStudio} from '../src/engine/operations';
import {healthSummary,simulate} from '../src/engine/workflow/analysis';
import {readFileSync} from 'node:fs';
it('health groups events and distinct rows separately, ordered by severity',()=>{
 const h=healthSummary([{code:'B',severity:'WARN',stage:'MAP',source:'s',row:2},{code:'A',severity:'BLOCK',stage:'MAP',source:'s',row:2},{code:'A',severity:'BLOCK',stage:'MAP',source:'s',row:2},{code:'X',severity:'INFO',stage:'MAP'}],{evaluatedRows:2,totalRows:4,truncated:true});
 expect(h.events).toBe(4);expect(h.distinctRows).toBe(1);expect(h.groups.map(g=>g.severity)).toEqual(['BLOCK','WARN','INFO']);
 expect(h.groups[0]).toMatchObject({events:2,distinctRows:1});expect(h.groups[2]).toMatchObject({unavailable:1,distinctRows:0});expect(h.coverage.truncated).toBe(true);
});
it('exact fixture totals include only comparable rows and leave zero cost policy blocked',async()=>{
 const parse=async(name:string)=>readCSV(new TextEncoder().encode(readFileSync(new URL('./fixtures/workflow/'+name,import.meta.url),'utf8')).buffer,',',true);
 const mapping={sku:'sku',cost:'cost',quantity:'',gtin:'',trusted:true};
 const run=await runStudio({baseline:{id:'base',table:await parse('baseline.csv'),mapping},suppliers:[{id:'supplier',table:await parse('supplier-a.csv'),mapping}],currency:'USD',thresholdBps:1500,multiplier:'1/1',offset:'0',choices:{},exclusions:{}});
 expect(simulate(run).groups[0]).toMatchObject({eligible:4,comparable:3,changed:2,unchanged:1,unresolved:1,before:'5300',after:'5500',delta:'200',percentageBps:'377',increases:1,decreases:1});
 expect(run.canExport).toBe(false);
 const zero={...run,reviews:[{...run.reviews[3],after:'0',status:'unchanged' as const}]};
 expect(simulate(zero).groups[0].percentageBps).toBeNull();
 const conflict={...run,reviews:[{...run.reviews[0],status:'conflict' as const,selected:null,after:null}]};
 expect(simulate(conflict).groups[0]).toMatchObject({unresolved:1,comparable:0,before:null,after:null,delta:null,percentageBps:null});
});
