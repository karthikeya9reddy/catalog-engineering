import {describe,it,expect} from 'vitest';
import {examples,sampleFile} from '../src/components/tool-examples';
import {readCSV} from '../src/engine/data';
import {readXLSX} from '../src/engine/xlsx';
import {runTool,type ToolId} from '../src/engine/operations';
const expected:Record<ToolId,RegExp>={
 'csv-inspector':/2 records/,
 'shopify-csv-validator':/NOT import-ready/,
 'duplicate-sku-finder':/1 duplicate/,
 'barcode-validator':/1 invalid/,
 'csv-cleaner':/2 changed/,
 'xlsx-to-csv':/1 text records converted/,
 'catalog-comparison':/3 differences/,
 'supplier-price-comparator':/2 common items compared/,
 'missing-data-detector':/1 missing/,
 'variant-checker':/2 distinct variant tuples/
};
describe('synthetic tool examples',()=>{
 for(const id of Object.keys(examples) as ToolId[])it(id,async()=>{
  const x=examples[id],first=await sampleFile(id).arrayBuffer();
  const table=id==='xlsx-to-csv'?await readXLSX(first,'Sheet1'):await readCSV(first);
  const other=x.second?await readCSV(await sampleFile(id,true).arrayBuffer()):undefined;
  const result=runTool({id,table,other,key:x.key??'',otherKey:x.otherKey??'',price:x.price??'',otherPrice:x.otherPrice??'',columns:x.columns??[],currency:'USD'});
  expect(result.summary).toMatch(expected[id]);
 });
});
