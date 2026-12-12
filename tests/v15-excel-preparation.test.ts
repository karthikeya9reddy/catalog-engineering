import {describe,it,expect} from 'vitest';
import {readCSV} from '../src/engine/data';
import {readXLSX,listXLSXSheets} from '../src/engine/xlsx';
import {previewExcel,confirmExcel} from '../src/engine/operations-review/excel-preparation';
import {unzipSync,strFromU8} from 'fflate';
const csv=(s:string)=>readCSV(new TextEncoder().encode(s).buffer,',',false);
describe('T20 independent workbook verification',()=>{
 it('preserves long and leading-zero identifiers, Unicode, multiline text, dates, decimal strings, whitespace and empties',async()=>{
  const t=await csv('id,description,date,price,empty\r\n000012345678901234567890,"  café 🌱\nnew & < line  ",2026-01-01,0012.340,\r\n');
  const p=await previewExcel(t),out=await confirmExcel(t,p.digest,true),b=out.files[0].content;
  const read=await readXLSX(b,'Catalog');
  expect(read.headers).toEqual(t.headers);expect(read.rows).toEqual(t.rows);expect(read.numeric).toEqual([[]]);expect(await listXLSXSheets(b)).toEqual(['Catalog']);
  const entries=unzipSync(new Uint8Array(b));expect(Object.keys(entries).sort()).toEqual(['[Content_Types].xml','_rels/.rels','xl/_rels/workbook.xml.rels','xl/workbook.xml','xl/worksheets/sheet1.xml'].sort());
  const xml=strFromU8(entries['xl/worksheets/sheet1.xml']);expect(xml).not.toMatch(/<(?:f|hyperlinks?|externalLink)(?:[ >])/);expect(xml.match(/t="inlineStr"/g)?.length).toBe(10);
 });
 it('blocks inherited dangerous formula-like values and ambiguous encoded text',async()=>{
  await expect(previewExcel(await csv('id\n=1+1\n'))).rejects.toThrow(/formula/i);
  await expect(previewExcel(await csv('id\n_x000A_\n'))).rejects.toThrow(/escape/i);
 });
 it('rejects oversize cells rather than truncating and refuses stale or unconfirmed output',async()=>{
  await expect(previewExcel(await csv('id\n'+ 'x'.repeat(32768)+'\n'))).rejects.toThrow(/32,767/);
  const t=await csv('id\n001\n'),p=await previewExcel(t);
  await expect(confirmExcel(t,p.digest,false)).rejects.toThrow(/confirm/i);
  await expect(confirmExcel(await csv('id\n002\n'),p.digest,true)).rejects.toThrow(/changed/i);
 });
});
