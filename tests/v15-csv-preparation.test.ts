import {describe,expect,it} from 'vitest';
import {readCSV,parseCSV} from '../src/engine/data';
import {confirmCsvPreparation,previewCsvPreparation,type CsvPreparation} from '../src/engine/operations-review/csv-preparation';
const parse=(s:string)=>readCSV(new TextEncoder().encode(s).buffer);
const a='SKU,Title,Price\n00001,"First, item",20.00\n00002,"Line one\nLine two",15.00';
const b='Price,SKU,Title\n21.00,00001,Second supplier\n8.00,123456789012345678901,Long SKU';
const g='Handle,SKU,Title\na,00001,A1\na,00002,A2\nb,00003,B1\nc,00004,C1\nc,00005,C2';
const result=async(q:CsvPreparation)=>{const p=await previewCsvPreparation(q);return (await confirmCsvPreparation(q,p.digest,true)).files};
describe('T17 / C06 merge',()=>{
 it('OBP18-AC01/02/05 aligns exact headers, preserves repeated identifiers, multiline and long text',async()=>{
  const x=await parse(a),y=await parse(b);const q:CsvPreparation={kind:'merge',tables:[x,y]};const before=JSON.stringify(q);
  const p=await previewCsvPreparation(q);expect(p.sourceRecords).toEqual([2,2]);expect(p.parts[0].records).toBe(4);expect(p).not.toHaveProperty('files');
  const files=await result(q);expect(files).toHaveLength(1);expect(parseCSV(files[0].content)).toEqual({headers:['SKU','Title','Price'],rows:[['00001','First, item','20.00'],['00002','Line one\nLine two','15.00'],['00001','Second supplier','21.00'],['123456789012345678901','Long SKU','8.00']]});expect(JSON.stringify(q)).toBe(before);
 });
 it('OBP18-AC03/04 rejects different, blank or duplicate schemas',async()=>{
  await expect(previewCsvPreparation({kind:'merge',tables:[await parse(a),await parse('SKU,Title,Other\nA,B,C')]})).rejects.toThrow('HEADER_MISMATCH');
  await expect(parse('SKU,SKU\nA,B')).rejects.toThrow('HEADER');
  await expect(parse('SKU,\nA,B')).rejects.toThrow('HEADER');
 });
 it('OBP18-AC06 blocks formula-like content in any file',async()=>{
  await expect(previewCsvPreparation({kind:'merge',tables:[await parse(a),await parse('SKU,Title,Price\nA,=1+1,1')]})).rejects.toThrow('FORMULA');
 });
});
describe('T18 / C06 split',()=>{
 it('OBP19-AC01/02 row mode counts logical rows and preserves order',async()=>{
  const t=await parse(g),q:CsvPreparation={kind:'split',table:t,maxRows:2,groupColumn:null};
  const files=await result(q);expect(files.map(f=>f.records)).toEqual([2,2,1]);expect(files.flatMap(f=>parseCSV(f.content).rows)).toEqual(t.rows);
  const multiline=await parse(a);expect((await result({kind:'split',table:multiline,maxRows:1,groupColumn:null})).flatMap(f=>parseCSV(f.content).rows)).toEqual(multiline.rows);
 });
 it('OBP19-AC03/04 packs contiguous groups without splitting or overfilling',async()=>{
  const t=await parse(g),q:CsvPreparation={kind:'split',table:t,maxRows:2,groupColumn:'Handle'};
  expect((await result(q)).map(x=>x.records)).toEqual([2,1,2]);
  await expect(previewCsvPreparation({...q,maxRows:1})).rejects.toThrow('GROUP_LIMIT');
 });
 it('OBP19-AC05/06 rejects blank/noncontiguous groups and formula-like values',async()=>{
  for(const text of ['Handle,SKU\na,A\nb,B\na,C','Handle,SKU\n,A'])await expect(previewCsvPreparation({kind:'split',table:await parse(text),maxRows:3,groupColumn:'Handle'})).rejects.toThrow('GROUP');
  await expect(previewCsvPreparation({kind:'split',table:await parse('SKU,Title\nA,=1+1'),maxRows:1,groupColumn:null})).rejects.toThrow('FORMULA');
 });
 it('OBP19-AC07 bounds parts before any download',async()=>{
  const t=await parse('SKU\n'+Array.from({length:101},(_,i)=>'A'+i).join('\n'));
  await expect(previewCsvPreparation({kind:'split',table:t,maxRows:1,groupColumn:null})).rejects.toThrow('Too many parts');
 });
});
describe('T19 / C06 explicit mapping',()=>{
 it('OBP20-AC01/02/05 renames and reorders exactly without altering values',async()=>{
  const t=await parse(a),q:CsvPreparation={kind:'map',table:t,targetHeaders:['Unit cost','Product code','Description'],sourceByTarget:[2,0,1]};
  const [f]=await result(q);expect(parseCSV(f.content)).toEqual({headers:q.targetHeaders,rows:[['20.00','00001','First, item'],['15.00','00002','Line one\nLine two']]});
 });
 it('OBP20-AC03/04/06 rejects collisions, unmapped source, missing target and unsafe headers',async()=>{
  const t=await parse(a);
  for(const q of [
   {targetHeaders:['X','X','Y'],sourceByTarget:[0,1,2]},
   {targetHeaders:['X','Y','Z'],sourceByTarget:[0,0,2]},
   {targetHeaders:['X','Y'],sourceByTarget:[0,1]},
   {targetHeaders:['X','Y','Z'],sourceByTarget:[0,1,-1]}
  ])await expect(previewCsvPreparation({kind:'map',table:t,...q})).rejects.toThrow();
  await expect(previewCsvPreparation({kind:'map',table:t,targetHeaders:['=bad','B','C'],sourceByTarget:[0,1,2]})).rejects.toThrow('FORMULA');
 });
 it('OBP18-AC07/20-AC07 stale or unconfirmed preview produces no output',async()=>{
  const t=await parse(a),q:CsvPreparation={kind:'map',table:t,targetHeaders:['A','B','C'],sourceByTarget:[0,1,2]},p=await previewCsvPreparation(q);
  await expect(confirmCsvPreparation(q,p.digest,false)).rejects.toThrow('CONFIRM');
  await expect(confirmCsvPreparation({...q,sourceByTarget:[1,0,2]},p.digest,true)).rejects.toThrow('STALE');
 });
});
