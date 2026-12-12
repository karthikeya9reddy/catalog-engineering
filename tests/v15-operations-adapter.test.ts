import {describe,expect,it} from 'vitest';
import {readCSV,money} from '../src/engine/data';
import {runStudio,runTool,type StudioInput,type ToolInput} from '../src/engine/operations';
import {operationsParse,invokeOperations,type OperationsRequest} from '../src/engine/operations-review/adapter';
const bytes=(s:string)=>new TextEncoder().encode(s).buffer;
const availability={workflow:false,quality:false,readiness:false};
describe('OBP02 read-only engine boundary',()=>{
 it('OBP02-AC01 preserves parsed text, exact identifiers, monetary semantics and existing policy results',async()=>{
  const baseline=await operationsParse({format:'csv',buffer:bytes('sku,cost\n001,20.00\n1,15.00'),sheet:'',delimiter:',',scope:'studio'});
  expect(baseline).toEqual(await readCSV(bytes('sku,cost\n001,20.00\n1,15.00'),',',true));
  expect(baseline.rows).toEqual([['001','20.00'],['1','15.00']]);
  expect(money('20.00')).toBe(2000n);
  const supplier=await readCSV(bytes('sku,cost\n001,23.00\n1,15.00'),',',true);
  const mapping={sku:'sku',cost:'cost',gtin:'',quantity:'',trusted:true};
  const input:StudioInput={baseline:{id:'baseline',table:baseline,mapping},suppliers:[{id:'supplier',table:supplier,mapping}],currency:'USD',thresholdBps:1000,multiplier:'1/1',offset:'0',choices:{},exclusions:{}};
  const existing=await runStudio(input),actual=await invokeOperations({kind:'reconciliation',input},availability);
  expect(actual).toMatchObject({status:'OBSERVED',result:existing});
  expect(existing.reviews.map(r=>r.after)).toEqual(['2300','1500']);
  expect(existing.canExport).toBe(false);
  expect(existing.issues.some(i=>i.code==='MAX_INCREASE')).toBe(true);
 });
 it('OBP02-AC02 unavailable engines do not produce fabricated evidence',async()=>{
  for(const kind of ['workflow','quality-checks','readiness','migration']) {
   const result=await invokeOperations({kind,input:null} as unknown as OperationsRequest,availability);
   expect(result).toMatchObject({status:'UNAVAILABLE'});
   expect(result).not.toHaveProperty('result');
  }
 });
 it('OBP02-AC03 rejects unsupported or malformed diagnostics and preserves public caps',async()=>{
  await expect(invokeOperations({kind:'unsupported',input:{}} as unknown as OperationsRequest)).rejects.toThrow('Unsupported diagnostic request');
  await expect(invokeOperations({kind:'public-diagnostic',input:{id:'csv-cleaner'}} as unknown as OperationsRequest)).rejects.toThrow('not a supported diagnostic');
  await expect(operationsParse({format:'csv',buffer:bytes('sku,cost\n"bad'),sheet:'',delimiter:',',scope:'public'})).rejects.toThrow('CSV_QUOTE');
  await expect(operationsParse({format:'csv',buffer:new ArrayBuffer(10*1024*1024+1),sheet:'',delimiter:',',scope:'public'})).rejects.toThrow('FILE_LIMIT');
 });
 it('OBP02-AC04 no guard, staging or import command is exposed',async()=>{
  for(const kind of ['export-staging','shopify-import-export','approve','release'])await expect(invokeOperations({kind,input:{}} as unknown as OperationsRequest)).rejects.toThrow('Unsupported diagnostic request');
  await expect(invokeOperations({kind:'quality-checks',input:{kind:'candidate'}} as unknown as OperationsRequest,{...availability,quality:true})).rejects.toThrow('Only diagnostic quality checks');
 });
 it('OBP02-AC05 uses original diagnostic result unchanged and never mutates the table',async()=>{
  const table=await readCSV(bytes('SKU,Title\n00001,One\n00001,Two'));
  const input={id:'duplicate-sku-finder' as const,table,key:'SKU',otherKey:'',columns:[],price:'',otherPrice:'',currency:'USD'} satisfies ToolInput;
  const before=JSON.stringify(table);
  const result=await invokeOperations({kind:'public-diagnostic',input},availability);
  expect(result).toMatchObject({status:'OBSERVED',result:runTool(input)});
  expect(JSON.stringify(table)).toBe(before);
 });
});
