import {describe,it,expect} from 'vitest';
import {readXLSX} from '../src/engine/xlsx';
import {createLiquid,stepLiquid,liquidPath} from '../src/components/motion/liquid-geometry';
// Stored ZIP builder for independent malicious worksheet fixtures. CRC is
// computed from each UTF-8 payload; the central and local names normally agree.
function zip(entries:Record<string,string>,mismatch=false):ArrayBuffer{
 const locals:Buffer[]=[],central:Buffer[]=[];let offset=0;
 const crc=(b:Buffer)=>{let c=0xffffffff;for(const byte of b){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 for(const [name,value] of Object.entries(entries)){
  const n=Buffer.from(name),d=Buffer.from(value),l=Buffer.alloc(30),c=Buffer.alloc(46),sum=crc(d);
  l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(20,4);l.writeUInt32LE(sum,14);l.writeUInt32LE(d.length,18);l.writeUInt32LE(d.length,22);l.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt32LE(sum,16);c.writeUInt32LE(d.length,20);c.writeUInt32LE(d.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  const localName=Buffer.from(n);if(mismatch&&name==='xl/workbook.xml')localName[0]=121;
  locals.push(l,localName,d);central.push(c,n);offset+=l.length+n.length+d.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(Object.keys(entries).length,8);end.writeUInt16LE(Object.keys(entries).length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
 return Uint8Array.from(Buffer.concat([...locals,directory,end])).buffer;
}
const cell=(ref:string,value:string)=>'<c r="'+ref+'" t="inlineStr"><is><t>'+value+'</t></is></c>';
const book=(rows:string,mismatch=false)=>zip({
 'xl/workbook.xml':'<workbook xmlns:r="urn:r"><sheets><sheet name="Sheet1" r:id="r1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
 'xl/worksheets/sheet1.xml':'<worksheet><sheetData>'+rows+'</sheetData></worksheet>'
},mismatch);
const column=(n:number)=>{let s='';for(let x=n+1;x>0;x=Math.floor((x-1)/26))s=String.fromCharCode(65+(x-1)%26)+s;return s};
describe('XLSX malformed structure and dense memory boundaries',()=>{
 it('rejects empty header and a disagreeing local ZIP name',async()=>{
  await expect(readXLSX(book('<row r="1"/>'),'Sheet1')).rejects.toThrow('HEADER');
  await expect(readXLSX(book('<row r="1">'+cell('A1','SKU')+'</row>',true),'Sheet1')).rejects.toThrow('ZIP');
 });
 it('counts implicit empty cells against the resource budget',async()=>{
  const header=Array.from({length:100},(_,i)=>cell(column(i)+'1','h'+i)).join('');
  const rows=Array.from({length:20000},(_,i)=>'<row r="'+(i+2)+'"/>').join('');
  await expect(readXLSX(book('<row r="1">'+header+'</row>'+rows),'Sheet1')).rejects.toThrow('TABLE_LIMIT');
 });
 it('rejects silently corrupted stored workbook contents',async()=>{
  const b=book('<row r="1">'+cell('A1','SKU')+'</row><row r="2">'+cell('A2','001')+'</row>');
  const bytes=new Uint8Array(b),text=new TextDecoder().decode(bytes),at=text.indexOf('001');
  // Find the ASCII payload without relying on UTF-8 offsets in the ZIP headers.
  expect(at).toBeGreaterThan(0);
  const offset=bytes.findIndex((v,i)=>v===48&&bytes[i+1]===48&&bytes[i+2]===49);
  expect(offset).toBeGreaterThan(0);bytes[offset+2]=50;
  await expect(readXLSX(b,'Sheet1')).rejects.toThrow('CRC');
 });
 it('bounds repeated shared strings before materializing expanded output',async()=>{
  const repeated=Array.from({length:801},(_,i)=>'<row r="'+(i+2)+'"><c r="A'+(i+2)+'" t="s"><v>0</v></c></row>').join('');
  const b=zip({
   'xl/workbook.xml':'<workbook xmlns:r="urn:r"><sheets><sheet name="Sheet1" r:id="r1"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
   'xl/sharedStrings.xml':'<sst><si><t>'+'x'.repeat(65536)+'</t></si></sst>',
   'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row r="1">'+cell('A1','Name')+'</row>'+repeated+'</sheetData></worksheet>'
  });
  await expect(readXLSX(b,'Sheet1')).rejects.toThrow('TEXT_LIMIT');
 });
 it('preserves valid XML CDATA cell text rather than silently dropping it',async()=>{
  const t=await readXLSX(book('<row r="1">'+cell('A1','SKU')+'</row><row r="2">'+cell('A2','<![CDATA[001 & special]]>')+'</row>'),'Sheet1');
  expect(t.rows).toEqual([['001 & special']]);
 });
 it.each([
  '<row r="2">'+cell('A3','001')+'</row>',
  '<row r="1">'+cell('A1','001')+'</row>',
  '<row r="0">'+cell('A0','001')+'</row>',
  '<row r="2">'+cell('A2','001')+'</row><row r="2">'+cell('A2','002')+'</row>',
  cell('A2','001'),
 ])('rejects ambiguous worksheet row coordinates %s',async malformed=>{
  await expect(readXLSX(book('<row r="1">'+cell('A1','SKU')+'</row>'+malformed),'Sheet1')).rejects.toThrow(/ROW|CELL/);
 });
 it('accepts a valid sparse row and preserves only actual rich text',async()=>{
  const t=await readXLSX(book('<row r="1">'+cell('A1','SKU')+'</row><row r="5"><c r="A5" t="inlineStr"><is><r><t>00</t></r><rPh sb="0" eb="2"><t>phonetic</t></rPh><r><t>1</t></r></is></c></row>'),'Sheet1');
  expect(t.rows).toEqual([['001']]);
 });
 it('keeps shared rich text distinct from phonetic annotations',async()=>{
  const b=zip({
   'xl/workbook.xml':'<workbook xmlns:r="urn:r"><sheets><sheet name="Sheet1" r:id="r1"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
   'xl/sharedStrings.xml':'<sst><si><r><t>00</t></r><rPh sb="0" eb="2"><t>phonetic</t></rPh><r><t>1</t></r></si></sst>',
   'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row>'+cell('A1','SKU')+'</row><row><c r="A2" t="s"><v>0</v></c></row></sheetData></worksheet>'
  });
  expect((await readXLSX(b,'Sheet1')).rows).toEqual([['001']]);
 });
 it('rejects duplicate named worksheets and duplicate relationship IDs',async()=>{
  const files={
   'xl/workbook.xml':'<workbook xmlns:r="urn:r"><sheets><sheet name="Sheet1" r:id="r1"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
   'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row r="1">'+cell('A1','SKU')+'</row></sheetData></worksheet>'
  };
  await expect(readXLSX(zip({...files,'xl/workbook.xml':files['xl/workbook.xml'].replace('</sheets>','<sheet name="Sheet1" r:id="r2"/></sheets>')}),'Sheet1')).rejects.toThrow('SHEET');
  await expect(readXLSX(zip({...files,'xl/_rels/workbook.xml.rels':files['xl/_rels/workbook.xml.rels'].replace('</Relationships>','<Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>')}),'Sheet1')).rejects.toThrow('SHEET');
 });
 it('preserves valid sparse data and text identifiers',async()=>{
  const t=await readXLSX(book('<row r="1">'+cell('A1','SKU')+cell('B1','Name')+'</row><row r="2">'+cell('A2','001')+'</row>'),'Sheet1');
  expect(t.rows).toEqual([['001','']]);
 });
});
describe('liquid physics latency and refresh-rate stability',()=>{
 it.each([30,60,120,144])('responds quickly and remains finite at %dHz',(hz)=>{
  const s=createLiquid(400,300);
  for(let i=0;i<Math.ceil(hz*.45);i++)stepLiquid(s,400,300,300,1/hz);
  expect(s.radius.value).toBeGreaterThan(270);expect(s.radius.value).toBeLessThan(315);
  for(let i=0;i<Math.ceil(hz*.85);i++)stepLiquid(s,700,450,0,1/hz);
  expect(s.radius.value).toBeLessThan(1);expect(liquidPath(s)).not.toMatch(/NaN|Infinity/);
 });
});

import {invokeQuality} from '../src/engine/quality/adapter';
it('QBP03 explicit multi-sheet worksheet selection and header confirmation',async()=>{
 const buffer=zip({
  'xl/workbook.xml':'<workbook xmlns:r="urn:r"><sheets><sheet name="North" r:id="r1"/><sheet name="South" r:id="r2"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Target="worksheets/sheet2.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row r="1">'+cell('A1','SKU')+'</row><row r="2">'+cell('A2','001')+'</row></sheetData></worksheet>',
  'xl/worksheets/sheet2.xml':'<worksheet><sheetData><row r="1">'+cell('A1','Preamble')+'</row><row r="4">'+cell('A4','SKU')+'</row><row r="8">'+cell('A8','1')+'</row></sheetData></worksheet>'
 });
 const input={buffer,format:'xlsx' as const,sheet:'',delimiter:','};
 expect(await invokeQuality({kind:'inspect',input})).toEqual({sheets:['North','South'],preview:null});
 await expect(invokeQuality({kind:'confirm',input,headerIndex:0,confirmed:true})).rejects.toThrow('SHEET');
 const selected={...input,sheet:'South'};
 expect(await invokeQuality({kind:'inspect',input:selected})).toMatchObject({preview:{logicalRows:3,rows:[['Preamble'],['SKU'],['1']]}});
 expect(await invokeQuality({kind:'confirm',input:selected,headerIndex:1,confirmed:true})).toMatchObject({headers:['SKU'],rows:[['1']],sheet:'South',sourceCoordinates:{coordinate:'XLSX_PHYSICAL_ROW',headerRecord:4,dataRecords:[8]}});
});
