import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseCSV,readCSV} from '../src/engine/data';
import {profileTable,inspectCSV,confirmCSV} from '../src/engine/quality/profile';
const source=readFileSync('tests/fixtures/quality/supplier.csv','utf8');
const bytes=(s:string)=>new TextEncoder().encode(s).buffer as ArrayBuffer;
const table={...parseCSV(source),hash:'fixture'};
describe('QBP03–04 independent golden import and profile',()=>{
 it('preserves canonical parsing, exact cost and category evidence',async()=>{
  const b=bytes(source),t=await confirmCSV(b,',',0,true);
  expect(t).toEqual(await readCSV(b,',',true));
  const r=profileTable(t,['sku']);
  expect(r.columns[0].typeCounts.TEXT).toBe(5);
  expect(r.columns[1]).toMatchObject({missingCount:0,emptyCount:1,distinctCount:4});
  expect(r.columns[2].numeric).toMatchObject({min:'0.00',max:'23.00',sum:'79.00',mean:{numerator:'7900',denominator:5,scale:2}});
 });
 it('requires explicit preamble confirmation and does not repair headers or ragged rows',async()=>{
  const b=bytes('supplier export\nsku,category\n001,Home\n1,Home');
  expect(inspectCSV(b,',').candidates).toContain(1);
  await expect(confirmCSV(b,',',1,false)).rejects.toThrow('Confirm');
  expect((await confirmCSV(b,',',1,true)).rows.map(r=>r[0])).toEqual(['001','1']);
  await expect(confirmCSV(bytes('sku,sku\n1,2'),',',0,true)).rejects.toThrow('HEADER');
  await expect(confirmCSV(bytes('sku,name\n1'),',',0,true)).rejects.toThrow('RAGGED');
 });
 it('reports budget exhaustion and distinguishes blank/whitespace',()=>{
  const r=profileTable({...table,headers:['x'],rows:[[''],[' '],['a'],['b']]},[],1);
  expect(r.columns[0]).toMatchObject({emptyCount:1,whitespaceOnlyCount:1,distinctStatus:'UNAVAILABLE'});
  expect(r.columns[0].distinctCount).toBeUndefined();
 });
 it('constant and zero row stats are honest',()=>{
  expect(profileTable({...table,headers:['x'],rows:[['2'],['2']]},[]).columns[0].numeric?.bins).toEqual([2]);
  expect(profileTable({...table,rows:[]},[]).columns[0].numeric).toBeUndefined();
 });
});
