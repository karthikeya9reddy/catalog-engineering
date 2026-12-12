/** Generic text-only XLSX preparation. No archive input is passed to the ZIP writer. */
import {zipSync} from 'fflate';
import {digest,fail,hash,limits,unsafeCell,type Table} from '../data';
import {readXLSX,listXLSXSheets} from '../xlsx';
import {validateTable} from '../readiness/evaluate';
import {FILE_OUTPUT_LIMIT,FILE_UTILITY_VERSION} from './csv-preparation';
const enc=new TextEncoder();
const SHEET='Catalog';
const name='catalog-text.xlsx';
const limitation='For preparation/review — not verified for store import';
const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
const staticFiles:Record<string,string>={
 '[Content_Types].xml':declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':declaration+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':declaration+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="'+SHEET+'" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':declaration+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
};
function xmlText(s:string){
 if(s.length>32767)fail('XLSX_CELL_LIMIT','Excel text cells support at most 32,767 UTF-16 code units; no truncation');
 if(unsafeCell(s))fail('FORMULA','Formula-like value rejected under inherited export policy');
 // XML 1.0 invalid code points and ambiguous OOXML encoded-text sequences fail closed.
 if(/_x[0-9a-f]{4}_/i.test(s))fail('XLSX_TEXT','Ambiguous Excel encoded-text escape; exact representation not verified');
 for(const c of s){const n=c.codePointAt(0)!;if(!(n===9||n===10||n===13||n>=32&&n<=0xd7ff||n>=0xe000&&n<=0xfffd||n>=0x10000&&n<=0x10ffff))fail('XLSX_TEXT','Invalid XML text; no value altered')}
 return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\r/g,'&#13;');
}
function column(n:number){let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s}
async function prepare(table:Table){
 validateTable(table);
 if(table.sheet!==undefined||table.numeric!==undefined||!Number.isSafeInteger(table.byteLength)||table.byteLength!>limits.bytes||table.byteLength!<0||table.rows.length>limits.rows||!/^[a-f0-9]{64}$/.test(table.hash))fail('FILE_UTILITY_INPUT','Choose a parsed CSV within the inherited public limits');
 // Stored ZIP rather than compressed archive: prevents extreme expansion ratio and permits preflight.
 let budget=FILE_OUTPUT_LIMIT-4096;
 const parts:string[]=[];
 const append=(s:string)=>{budget-=enc.encode(s).byteLength;if(budget<0)fail('OUTPUT_LIMIT','Workbook exceeds the 10 MiB local output budget; split the input');parts.push(s)};
 append(declaration+'<worksheet xmlns="'+ns+'"><sheetData>');
 const rows=[table.headers,...table.rows];
 for(let i=0;i<rows.length;i++){
  append('<row r="'+(i+1)+'">');
  for(let j=0;j<rows[i].length;j++)append('<c r="'+column(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xmlText(rows[i][j])+'</t></is></c>');
  append('</row>');
 }
 append('</sheetData></worksheet>');
 const data=Object.fromEntries(Object.entries({...staticFiles,'xl/worksheets/sheet1.xml':parts.join('')}).map(([k,v])=>[k,enc.encode(v)]));
 const zip=zipSync(data,{level:0,mtime:new Date(1980,0,1)});
 if(zip.byteLength>FILE_OUTPUT_LIMIT)fail('OUTPUT_LIMIT','Workbook exceeds the 10 MiB output limit');
 const buffer=new Uint8Array(zip).buffer;
 const sheets=await listXLSXSheets(buffer);
 const reread=await readXLSX(buffer,SHEET);
 if(sheets.length!==1||sheets[0]!==SHEET||reread.headers.length!==table.headers.length||reread.headers.some((v,i)=>v!==table.headers[i])||reread.rows.length!==table.rows.length||reread.numeric?.some(v=>v.length)||reread.rows.some((row,i)=>row.length!==table.rows[i].length||row.some((v,j)=>v!==table.rows[i][j])))fail('XLSX_REREAD','Independent workbook verification failed; no output offered');
 const preview={schemaVersion:1 as const,kind:'excel' as const,digest:await digest({version:FILE_UTILITY_VERSION,kind:'excel',source:table.hash,output:await hash(buffer)}),sourceRecords:[table.rows.length],headers:table.headers,parts:[{name,records:table.rows.length,bytes:buffer.byteLength}],sample:table.rows.slice(0,3).map(r=>r.slice(0,5).map(v=>v.slice(0,96))),warning:'All cells are text in the Catalog worksheet. No numeric or date coercion.',limitation};
 return {preview,buffer};
}
export async function previewExcel(table:Table){return (await prepare(table)).preview}
export async function confirmExcel(table:Table,previewDigest:string,confirmed:boolean){
 if(confirmed!==true||!/^[a-f0-9]{64}$/.test(previewDigest))fail('CONFIRM','Review and explicitly confirm the current preparation preview');
 const ready=await prepare(table);
 if(ready.preview.digest!==previewDigest)fail('STALE','Inputs changed; preview again');
 return {schemaVersion:1 as const,kind:'GENERIC_FILE_PREPARATION' as const,limitation,files:[{name,records:table.rows.length,bytes:ready.buffer.byteLength,content:ready.buffer}]};
}
