import {describe,it,expect,vi} from 'vitest';
import {readCSV,parseCSV} from '../src/engine/data';
import {ReviewSession,type Scope,type Evidence,type Decision} from '../src/engine/operations-review/session';
import {confirmScope,reviewChecklist,diagnosticPacket,packetDetails,requiredChecks} from '../src/engine/operations-review/review';
import {makeDecision,filterIssues,issueCounts,type Issue} from '../src/engine/operations-review/evidence';
import {parseBookmark,saveBookmark} from '../src/engine/operations-review/config';
import {previewCsvPreparation,confirmCsvPreparation,type CsvPreparation} from '../src/engine/operations-review/csv-preparation';
import {previewExcel,confirmExcel} from '../src/engine/operations-review/excel-preparation';
import * as xlsx from '../src/engine/xlsx';
import {unzipSync,strFromU8} from 'fflate';
const parse=(s:string)=>readCSV(new TextEncoder().encode(s).buffer);
const scope:Scope={purpose:'inspect',namespace:'explicit',mappingRevision:1,policyRevision:1,engineVersion:'v1',artifacts:[{artifactId:'source',role:'SOURCE',artifactKind:'CSV',sourceFingerprint:'a'.repeat(64)}]};
const secret='private-supplier-12345<script>alert(1)</script>';
async function fixture(){
 const s=new ReviewSession();expect(await s.select(scope)).toBe(true);const job=s.start();
 const evidence:Evidence[]=requiredChecks('inspect').map(id=>({evidenceId:id,checkId:id,checkVersion:'1',artifactRefs:['source'],scopeKey:job.scopeKey,sessionRevision:job.revision,outcome:'PASS_CHECKED',severity:'BLOCK',summary:secret}));
 evidence.push({evidenceId:'optional',checkId:'optional',checkVersion:'1',artifactRefs:['source'],scopeKey:job.scopeKey,sessionRevision:job.revision,outcome:'UNKNOWN',severity:'INFO',summary:secret});
 expect(s.complete(job,evidence,true)).toBe(true);
 const item:Issue={key:secret,checkId:'optional',scopeKey:job.scopeKey,revision:job.revision,severity:'INFO',outcome:'UNKNOWN',message:secret,reference:{artifactId:secret,record:2},sourceRefs:[secret],detailLimited:false,remedy:'original'};
 return {s,item};
}
describe('O08 exact remaining case assertions',()=>{
 it('OBP08-AC03 rejects manual FIXED and OBP08-AC04 preserves source count/order under repeated filters',async()=>{
  const {item}=await fixture(),other={...item,key:'other',severity:'WARN' as const,outcome:'FAIL' as const,reference:null};const a=[item,other],before=JSON.stringify(a);
  await expect(makeDecision(item,item.revision,'FIXED' as Decision['kind'])).rejects.toThrow();
  for(let i=0;i<20;i++){expect(filterIssues(a,[],{reference:'KNOWN'})).toEqual([item]);expect(filterIssues(a,[],{severity:'WARN'})).toEqual([other]);expect(filterIssues(a,[])).toEqual(a);expect(issueCounts(a).issues).toBe(2)}
  expect(JSON.stringify(a)).toBe(before);
 });
 it('OBP11-AC03 optional unknown remains visible without removing required predicates',async()=>{
  const {s}=await fixture(),v=s.current(),c=await confirmScope(v,true);
  expect(await reviewChecklist(v,'inspect',c)).toMatchObject({status:'SELECTED_REVIEW_COMPLETE',optionalUnknown:1,predicates:requiredChecks('inspect').map(id=>({id,passed:true}))});
 });
 it('OBP12-AC01/02/03/04 exact packet allowlist, bounded detail, stale excludes prior evidence, decision digest bound',async()=>{
  const {s,item}=await fixture(),v=s.current(),c=await confirmScope(v,true),d=await makeDecision(item,v.revision,'ACKNOWLEDGED',secret);
  const p=await diagnosticPacket(v,'inspect',[item],[d],c);
  expect(p.data).not.toContain(secret);expect(p.data).not.toContain(scope.artifacts[0].sourceFingerprint);
  const parsed=JSON.parse(p.data);expect(parsed.dataInclusion).toEqual({rawRows:false,filenames:false,identifiers:false,digests:false,notes:false,monetaryTotals:false,recordReferences:false});
  expect(parsed).not.toHaveProperty('detail');expect(parsed.reviewActions.acknowledged).toBe(1);
  await expect(diagnosticPacket(v,'inspect',[item],[d],c,{previewed:false,confirmed:true})).rejects.toThrow('REPORT');
  const details=await diagnosticPacket(v,'inspect',[item],[d],c,{previewed:true,confirmed:true});
  expect(JSON.parse(details.data).detail).toEqual(packetDetails([item]));expect(details.data).not.toContain(secret);
  const altered={...item,message:'changed after decision'};
  expect(JSON.parse((await diagnosticPacket(v,'inspect',[altered],[d],c)).data).reviewActions.acknowledged).toBe(0);
  s.invalidate();const stale=JSON.parse((await diagnosticPacket(s.current(),'inspect',[item],[d],c)).data);expect(stale.status).toBe('STALE');expect(stale.checks).toEqual([]);expect(stale.issueSummary.issues).toBe(0);expect(stale.reviewActions.acknowledged).toBe(0);
  await expect(diagnosticPacket(s.current(),'inspect',[item],[d],c,{previewed:true,confirmed:true})).rejects.toThrow('REPORT');
 });
 it('OBP13-AC05 rejects coercible non-string enums; denied local config save does not change review',async()=>{
  const {s}=await fixture(),before=s.current();
  const valid={schemaVersion:1,label:'Weekly',goal:'inspect',step:'inputs'};
  for(const goal of [['inspect'],{toString:'inspect'},1,null])expect(()=>parseBookmark(JSON.stringify({...valid,goal}))).toThrow('CONFIG');
  expect(()=>saveBookmark(valid,true,{setItem(){throw new DOMException('Denied','QuotaExceededError')}})).toThrow();
  expect(s.current()).toEqual(before);
 });
 it('OBP18-AC05 and OBP20-AC05 preserve UTF8, protected price/cost/stock and long IDs',async()=>{
  const a=await parse('SKU,Cost,Price,Stock,Title\n000012345678901234567890,001.200,029.990,0005,"Café 🌱\n商品"');
  const b=await parse('Title,Stock,Price,Cost,SKU\n"हिन्दी",0000,001.000,0.00,000012345678901234567890');
  const merge:CsvPreparation={kind:'merge',tables:[a,b]},mp=await previewCsvPreparation(merge),merged=await confirmCsvPreparation(merge,mp.digest,true);
  expect(parseCSV(merged.files[0].content).rows).toEqual([a.rows[0],['000012345678901234567890','0.00','001.000','0000','हिन्दी']]);
  const map:CsvPreparation={kind:'map',table:a,targetHeaders:['Count','ID','Retail','Purchase','Text'],sourceByTarget:[3,0,2,1,4]},p=await previewCsvPreparation(map);
  expect(parseCSV((await confirmCsvPreparation(map,p.digest,true)).files[0].content).rows).toEqual([['0005','000012345678901234567890','029.990','001.200','Café 🌱\n商品']]);
 });
 it('OBP18-AC07/19-AC07/21-AC05 rejects aggregate output limits before download',async()=>{
  const payload='x'.repeat(55000),t=await parse('SKU,Text\n'+Array.from({length:100},(_,i)=>i+','+payload).join('\n'));
  await expect(previewCsvPreparation({kind:'merge',tables:[t,t]})).rejects.toThrow('OUTPUT_LIMIT');
  const longHeader='H'.repeat(60000),split=await parse(longHeader+'\n'+Array.from({length:100},()=> 'x'.repeat(50000)).join('\n'));
  await expect(previewCsvPreparation({kind:'split',table:split,maxRows:1,groupColumn:null})).rejects.toThrow('OUTPUT_LIMIT');
  const wide=await parse('SKU,Text\n'+Array.from({length:25000},(_,i)=>i+','+'x'.repeat(350)).join('\n'));
  await expect(previewExcel(wide)).rejects.toThrow('OUTPUT_LIMIT');
 },30000);
 it('OBP21-AC04 inert hyperlink-like string and OBP21-AC07 independent reread failure prevents result',async()=>{
  const table=await parse('SKU,URL\n001,https://example.invalid/item');
  const p=await previewExcel(table),out=await confirmExcel(table,p.digest,true);
  const files=unzipSync(new Uint8Array(out.files[0].content));
  expect(strFromU8(files['xl/worksheets/sheet1.xml'])).not.toMatch(/<hyperlinks?|<f[ >]/);
  expect((await xlsx.readXLSX(out.files[0].content,'Catalog')).rows).toEqual(table.rows);
  const read=vi.spyOn(xlsx,'readXLSX').mockResolvedValueOnce({...table,rows:[['changed','https://example.invalid/item']]});
  try{await expect(confirmExcel(table,p.digest,true)).rejects.toThrow('XLSX_REREAD')}finally{read.mockRestore()}
 });
});
