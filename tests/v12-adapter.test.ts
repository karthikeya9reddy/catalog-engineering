import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {readCSV} from '../src/engine/data';
import {runStudio,type StudioInput} from '../src/engine/operations';
import {invokeWorkflowAdapter,workflowParse,workflowReconcile,type AdapterRequest} from '../src/engine/workflow/adapter';
const bytes=(name:string)=>new TextEncoder().encode(readFileSync(new URL('./fixtures/workflow/'+name,import.meta.url),'utf8')).buffer;
const parse=(name:string)=>workflowParse({buffer:bytes(name),format:'csv',sheet:'',delimiter:','});
describe('W01 inherited engine boundary',()=>{
 it('matches parser and reconciliation results, including exact costs and policy blocks',async()=>{
  const baseline=await parse('baseline.csv'),supplier=await parse('supplier-a.csv');
  expect(baseline).toEqual(await readCSV(bytes('baseline.csv'),',',true));
  const mapping={sku:'sku',cost:'cost',gtin:'',quantity:'',trusted:true};
  const input:StudioInput={baseline:{id:'base',table:baseline,mapping},suppliers:[{id:'supplier',table:supplier,mapping}],currency:'USD',thresholdBps:100000,multiplier:'1/1',offset:'0',choices:{},exclusions:{}};
  const expected=await runStudio(input),actual=await workflowReconcile(input);
  expect(actual).toEqual(expected);
  expect(actual.reviews.map(r=>r.after)).toEqual(['2300','1500','1700','200']);
  expect(actual.issues.some(i=>i.code==='MAX_INCREASE'&&i.row===5)).toBe(true);
  expect(actual.canExport).toBe(false);
 });
 it('rejects unknown adapter commands and retains inherited size cap',async()=>{
  await expect(invokeWorkflowAdapter({kind:'eval'} as unknown as AdapterRequest)).rejects.toThrow('Unknown workflow engine command');
  await expect(workflowParse({format:'csv',buffer:new ArrayBuffer(20*1024*1024+1),sheet:'',delimiter:','})).rejects.toThrow('FILE_LIMIT');
 });
});

it('rejects malformed CSV, malformed XLSX and oversized workbook through the actual adapter',async()=>{
 const badCSV=new TextEncoder().encode('sku,cost\n"unterminated,20.00').buffer;
 await expect(workflowParse({format:'csv',buffer:badCSV,sheet:'',delimiter:','})).rejects.toThrow();
 await expect(workflowParse({format:'xlsx',buffer:Uint8Array.from([1,2,3]).buffer,sheet:'Sheet1',delimiter:','})).rejects.toThrow();
 await expect(workflowParse({format:'xlsx',buffer:new ArrayBuffer(20*1024*1024+1),sheet:'Sheet1',delimiter:','})).rejects.toThrow();
});
