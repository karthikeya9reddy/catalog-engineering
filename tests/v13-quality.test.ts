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

import {validateSchema,qualityChecks,validateQualitySuite,type QualitySchema,type QualitySuite} from '../src/engine/quality/schema';
const schema:QualitySchema={schemaVersion:1,id:'schema',projectId:'local',revision:1,name:'Supplier',fieldSpecs:[
 {id:'sku',role:'IDENTITY',sourceColumnRef:'sku',label:'SKU',type:'TEXT',required:true,allowBlank:false},
 {id:'category',role:'SUPPLIER_METADATA',sourceColumnRef:'category',label:'Category',type:'TEXT',required:true,allowBlank:false},
 {id:'cost',role:'PROTECTED',sourceColumnRef:'cost',label:'Cost',type:'DECIMAL',required:true,allowBlank:false}
],uniqueKeys:[['sku']],extraFields:'ALLOW'};
const suite:QualitySuite={schemaVersion:1,id:'suite',revision:1,name:'Quality',rules:[
 {id:'category-type',kind:'VALUE_IN_SET',severity:'WARN',fieldIds:['category'],parameters:{values:['Home',' Home ','Home  Goods']}},
 {id:'share',kind:'MAX_INVALID_SHARE_BPS',severity:'BLOCK',fieldIds:[],parameters:{ruleId:'category-type',limit:2500}}
]};
describe('QBP05–06 strict schema and rule checks',()=>{
 it('counts duplicate participants separately from groups and missing required values',()=>{
  const r=qualityChecks(table,schema,suite);
  expect(r.checks.find(x=>x.ruleId==='key-1')).toMatchObject({status:'FAIL',count:2,groups:1});
  expect(r.checks.find(x=>x.ruleId==='schema-category')).toMatchObject({count:1});
  expect(r.checks.find(x=>x.ruleId==='share')).toMatchObject({status:'PASS',numerator:1,denominator:4});
 });
 it('rejects hostile, ambiguous and protected configurations',()=>{
  expect(()=>validateSchema({...schema,fieldSpecs:[{...schema.fieldSpecs[0],type:'DECIMAL'}]})).toThrow();
  expect(()=>validateSchema({...schema,fieldSpecs:[{...schema.fieldSpecs[2],role:'SUPPLIER_METADATA'}],uniqueKeys:[]})).toThrow();
  expect(()=>validateSchema(JSON.parse(readFileSync('tests/fixtures/quality/reject-prototype.json','utf8')))).toThrow();
  expect(()=>validateQualitySuite(JSON.parse(readFileSync('tests/fixtures/quality/reject-unknown-rule.json','utf8')),schema)).toThrow();
 });
 it('does not consider unmapped inputs or zero denominators valid',()=>{
  const r=qualityChecks({...table,rows:[]},schema,suite);
  expect(r.checks.find(x=>x.ruleId==='share')?.status).toBe('NA');
  expect(r.blocked).toBe(true);
 });
});

import {createDraft,planRepair,applyRepair,moveRepair,candidateExport} from '../src/engine/quality/repair';
describe('QBP07–09 isolated repair gate',()=>{
 it('applies only explicitly approved cells, supports undo and rejects stale plans',async()=>{
  const draft=await createDraft(table,schema);
  const p=await planRepair(draft,schema,{fieldId:'category',rows:[1],kind:'TRIM',reason:'Review spaces'});
  expect(draft.current.rows[0][1]).toBe(' Home ');
  await expect(applyRepair(draft,schema,p,false)).rejects.toThrow('approval');
  const next=await applyRepair(draft,schema,p,true);
  expect(next.current.rows[0]).toEqual(['001','Home','20.00','USD','10']);
  expect(next.source.rows).toEqual(table.rows);
  await expect(applyRepair(next,schema,p,true)).rejects.toThrow('stale');
  const undo=await moveRepair(next,schema,'undo');expect(undo.current.rows).toEqual(table.rows);
  expect((await moveRepair(undo,schema,'redo')).current.rows).toEqual(next.current.rows);
 });
 it('rejects protected/unknown fields, forged or oversize plans and blocked export',async()=>{
  const d=await createDraft(table,schema);
  await expect(planRepair(d,schema,{fieldId:'cost',rows:[1],kind:'TRIM',reason:'x'})).rejects.toThrow('protected');
  const p=await planRepair(d,schema,{fieldId:'category',rows:[1],kind:'TRIM',reason:'x'});
  await expect(applyRepair(d,schema,{...p,cells:[{...p.cells[0],after:'forged'}]},true)).rejects.toThrow();
  await expect(candidateExport(d,schema,suite,true,true)).rejects.toThrow('Blocking');
 });
 it('generic candidate label and formula refusal',async()=>{
  const clean={...table,rows:table.rows.slice(0,3)};
  const d=await createDraft(clean,schema);
  const emptySuite={...suite,rules:[]};
  const output=await candidateExport(d,schema,emptySuite,true,true);
  expect(output.filename).toContain('NOT_FOR_STORE_IMPORT');
  const p=await planRepair(d,schema,{fieldId:'category',rows:[1],kind:'SET_EXPLICIT_TEXT',value:'=1+2',reason:'test'});
  const n=await applyRepair(d,schema,p,true);
  await expect(candidateExport(n,schema,emptySuite,true,true)).rejects.toThrow('FORMULA');
 });
});

import {listXLSXSheets,inspectXLSXRows,readXLSX} from '../src/engine/xlsx';
it('uses the inherited workbook reader for explicit sheet listing and preview',async()=>{
 const b=Uint8Array.from(readFileSync('tests/fixtures/text.xlsx')).buffer;
 const names=await listXLSXSheets(b,true);expect(names.length).toBeGreaterThan(0);
 const p=await inspectXLSXRows(b,names[0],true),t=await readXLSX(b,names[0],true);
 expect(p.rows[0]).toEqual(t.headers);
 await expect(readXLSX(b,'not a sheet',true)).rejects.toThrow('SHEET');
});

import {relationshipReport,summaryDelta,validateSummary,prepareSummary,type QualitySummary} from '../src/engine/quality/history';
it('relationship diagnostics are exact, namespace-bound and distinguish orphan and ambiguity',()=>{
 const parent={...parseCSV('key,label\nP1,Same\nP2,Same\nP2,Same'),hash:'p'},child={...parseCSV('parent\nP1\nP999\nP2'),hash:'c'};
 expect(relationshipReport(child,parent,['parent'],['key'])).toMatchObject({orphans:[2],ambiguous:[3],matched:1,eligible:3});
});
const summary:QualitySummary={schemaVersion:1,id:'one',projectId:'project',capturedAt:'2026-12-07T00:00:00.000Z',sourceDigest:'a'.repeat(64),scopeSignature:'b'.repeat(64),parserVersion:1,schemaId:'s',schemaRevision:1,suiteId:'q',suiteRevision:1,engineVersion:1,kind:'SOURCE',coverage:'FULL',rowCount:5,metrics:[{metricId:'invalid',definitionVersion:1,numerator:1,denominator:5,status:'MEASURED'}],diagnosticCounts:{BLOCK:1,WARN:0,INFO:0}};
it('summary comparison retains denominators and does not connect incompatible or unknown results',()=>{
 const newer={...summary,id:'two',rowCount:10,metrics:[{...summary.metrics[0],numerator:2,denominator:10}]};
 expect(summaryDelta(summary,newer,'invalid')).toMatchObject({status:'COMPARABLE',numerator:'0',denominator:'50'});
 expect(summaryDelta(summary,{...newer,schemaRevision:2},'invalid').status).toBe('NONCOMPARABLE');
 expect(()=>validateSummary({...summary,raw:['private']})).toThrow();
 expect(()=>prepareSummary([],summary,false)).toThrow('consent');
 expect(()=>prepareSummary(Array.from({length:20},(_,i)=>({...summary,id:String(i)})),summary,true)).toThrow('cap');
});

import {invokeQuality,type QualityRequest} from '../src/engine/quality/adapter';
it('quality worker dispatch rejects unsupported commands and reports without raw rows',async()=>{
 await expect(invokeQuality({kind:'script'} as unknown as QualityRequest)).rejects.toThrow('OPERATION');
 const r=await invokeQuality({kind:'report',table,schema,suite});
 expect(JSON.stringify(r)).not.toContain('Home Goods');
 expect(r).toMatchObject({kind:'CE_QUALITY_REPORT',status:'SOURCE_DIAGNOSTIC',blocked:true});
});

import {compileRecipe,createRecipe,type Recipe} from '../src/engine/workflow/recipe';
import {runWorkflow,type WorkflowRequest} from '../src/engine/workflow/runner';
it('QBP13 v2 quality checks block before reconciliation and v1 rejects quality steps',async()=>{
 const commerce={schemaVersion:1 as const,id:'commerce',revision:1,name:'Default',rules:[]};
 const original=createRecipe('local',commerce);
 const r:Recipe={...original,schemaVersion:2,steps:[...original.steps.slice(0,3),{id:'quality',kind:'QUALITY_CHECK',config:{slotId:original.slots[1].id,schemaRef:{id:schema.id,revision:schema.revision},suiteRef:{id:suite.id,revision:suite.revision}}},...original.steps.slice(3)]};
 expect(()=>compileRecipe({...r,schemaVersion:1})).toThrow();
 expect(()=>compileRecipe(r)).not.toThrow();
 const bindings=r.slots.map(s=>({slotId:s.id,table,mapping:{sku:'sku',gtin:'',cost:'cost',quantity:'stock',trusted:true},mappingRevision:1,confirmed:true,currency:'USD',unit:'each',namespace:'merchant'}));
 const q:WorkflowRequest={recipe:r,bindings,suite:commerce,revision:1,choices:{},exclusions:{},quality:{schema,suite}};
 const result=await runWorkflow(q);
 expect(result.state).toBe('BLOCKED');expect(result.steps).not.toContain('RECONCILE');expect(result.quality?.checks.blocked).toBe(true);
});

import {relationshipCycles} from '../src/engine/quality/history';
import {portableQualityConfig,importQualityConfig} from '../src/engine/quality/schema';
it('finds explicit parent cycles without inferring from labels',()=>{
 const t={...parseCSV('id,parent\nA,B\nB,A\nC,\nD,D\nE,C'),hash:'cycle'};
 expect(relationshipCycles(t,'id','parent')).toMatchObject({coverage:'FULL',cycleRows:[1,2,4],cycleCount:2});
});
it('portable config regeneration leaves no project identity or approvals',()=>{
 const text=portableQualityConfig(schema,suite);
 expect(JSON.parse(text).schema.projectId).toBeUndefined();
 const imported=importQualityConfig(text,'new-project');
 expect(imported.schema.id).not.toBe(schema.id);
 expect(imported.schema.projectId).toBe('new-project');
 expect(imported.schema.uniqueKeys[0][0]).toBe(imported.schema.fieldSpecs[0].id);
 expect(imported.suite.rules[1].parameters.ruleId).toBe(imported.suite.rules[0].id);
 expect(()=>importQualityConfig('{"constructor":{}}','local')).toThrow();
});

it('retains exact counts with bounded previews and rejects malformed hostile table data',()=>{
 const big={...table,rows:Array.from({length:1500},(_,i)=>[String(i),'','20.00','USD','0'])};
 const r=qualityChecks(big,schema,{...suite,rules:[]});
 expect(r.affectedRows).toBe(1500);
 expect(r.checks.find(c=>c.ruleId==='schema-category')).toMatchObject({count:1500,rowPreviewTruncated:true});
 expect(r.checks.reduce((n,c)=>n+c.rows.length,0)).toBeLessThanOrEqual(1000);
 expect(()=>profileTable({...table,rows:[['1']]},[])).toThrow('RAGGED');
});
it('requires fresh warning acknowledgment and blocks unsupported numeric XLSX candidates',async()=>{
 const clean={...table,rows:table.rows.slice(0,3)};
 const d=await createDraft(clean,schema);
 const warns={...suite,rules:[{id:'always-warning',kind:'VALUE_IN_SET' as const,severity:'WARN' as const,fieldIds:['category'],parameters:{values:['never']}}]};
 await expect(candidateExport(d,schema,warns,true,false)).rejects.toThrow('unacknowledged');
 const xlsx={...clean,sheet:'Sheet',numeric:[[0],[],[]]};
 const x=await createDraft(xlsx,schema);
 await expect(candidateExport(x,schema,{...suite,rules:[]},true,true)).rejects.toThrow('Numeric worksheet');
});

it('profiles maximum supported 2M logical table cells with exact coverage',()=>{
 const headers=Array.from({length:40},(_,n)=>'Column '+n);
 const row=Array.from({length:40},(_,n)=>n===0?'001':'text');
 const t={headers,rows:Array.from({length:49999},()=>row),hash:'max-fixture'};
 const r=profileTable(t,[headers[0]]);
 expect(r.coverage).toMatchObject({rows:49999,columns:40});
 expect(r.columns[0]).toMatchObject({distinctCount:1,typeCounts:{TEXT:49999}});
 expect(r.columns[39]).toMatchObject({distinctCount:1,nonblankCount:49999});
 expect(()=>profileTable({...t,rows:[...t.rows,row]},[])).toThrow('bounds');
},20000);

import {prepareQualityConfig,type ConfigRecord,portableSummary,importSummary} from '../src/engine/quality/config';
it('local configuration revisions are opt-in, atomic, capped and cannot restore stale approval',()=>{
 const incoming={schema,suite};
 expect(()=>prepareQualityConfig([],incoming,0,false)).toThrow('consent');
 const first=prepareQualityConfig([],incoming,0,true);
 expect(first.storageRevision).toBe(1);expect(first.schema).toEqual(schema);
 expect(()=>prepareQualityConfig([first],incoming,0,true)).toThrow('Revision conflict');
 const second=prepareQualityConfig([first],{schema:{...schema,revision:2},suite},1,true);
 expect(second.storageRevision).toBe(2);
 const records:ConfigRecord[]=Array.from({length:20},(_,i)=>({...first,storageRevision:i+1,key:String(i)}));
 expect(()=>prepareQualityConfig(records,incoming,20,true)).toThrow('cap');
});
it('portable summaries are new unverified evidence, never approval',()=>{
 const text=portableSummary(summary);
 const imported=importSummary(text,'new-project');
 expect(imported).toMatchObject({verification:'IMPORTED_UNVERIFIED',summary:{projectId:'new-project'}});
 expect(imported.summary.id).not.toBe(summary.id);
 expect(()=>importSummary(JSON.stringify({...JSON.parse(text),approval:true}),'new-project')).toThrow();
});

import {createQualityReport,importQualityReport} from '../src/engine/quality/report';
import {identityConsistency} from '../src/engine/quality/history';
import {metadataGroups} from '../src/engine/quality/repair';
import {pinQuality,portableQualityRecipe,importQualityRecipe,resolvedQuality} from '../src/engine/workflow/quality-config';
import {digest} from '../src/engine/data';
describe('remaining blueprint acceptance fixtures',()=>{
 it('QBP03–04 rejects unsupported encoding/quote, differentiates missing/empty/space, zero rows',async()=>{
  expect(()=>inspectCSV(Uint8Array.of(0xff,0xfe).buffer,',')).toThrow();
  expect(()=>inspectCSV(bytes('a,b\n"bad'),',')).toThrow('CSV_QUOTE');
  const t={...parseCSV('x\n""\n" "\n007'),hash:'test'};
  expect(profileTable(t,[]).columns[0]).toMatchObject({missingCount:0,emptyCount:1,whitespaceOnlyCount:1,nonblankCount:1});
  expect(profileTable({...t,sheet:'S',numeric:[[],[],[]]},[]).columns[0]).toMatchObject({missingCount:null,emptyCount:null});
  expect(profileTable({...t,rows:[]},[]).columns[0]).toMatchObject({nonblankDenominator:0,nonblankCount:0});
 });
 it('QBP05 canonical composite keys, required unmapped, dangling/duplicate fields fail closed',()=>{
  const t={...parseCSV(readFileSync('tests/fixtures/quality/acceptance-tuples.csv','utf8')),hash:'fixture'};
  const fields=['part','group'].map(id=>({...schema.fieldSpecs[0],id,sourceColumnRef:id,label:id}));
  const s={...schema,fieldSpecs:fields,uniqueKeys:[['part','group']]};
  expect(qualityChecks(t,s,{...suite,rules:[]}).checks.find(c=>c.ruleId==='key-1')).toMatchObject({count:2,groups:1,rows:[2,3]});
  expect(qualityChecks({...t,headers:['other',...t.headers.slice(1,-1),'wrong']},s,{...suite,rules:[]}).checks.find(c=>c.ruleId==='schema-group')).toMatchObject({status:'NA',severity:'BLOCK'});
  expect(()=>validateSchema({...s,fieldSpecs:[fields[0],fields[0]]})).toThrow();
  expect(()=>validateSchema({...s,uniqueKeys:[['unknown']]})).toThrow();
 });
 it('QBP06 required count, exact inclusive boundaries and mandatory namespaces',()=>{
  const t={...parseCSV('sku,category,cost\n001,A,0.00\n1,A,1.01\n2,,2.00\n3,A,3.00\n4,A,4.00'),hash:'fixture'};
  const rules:QualitySuite={...suite,rules:[{id:'required-category',kind:'REQUIRED',severity:'WARN',fieldIds:['category'],parameters:{}},{id:'range',kind:'NUMERIC_RANGE',severity:'WARN',fieldIds:['cost'],parameters:{min:'0.00',max:'3.00'}},{id:'limit',kind:'MAX_INVALID_SHARE_BPS',severity:'BLOCK',fieldIds:[],parameters:{ruleId:'range',limit:2000}}]};
  const r=qualityChecks(t,schema,rules);expect(r.checks.find(c=>c.ruleId==='required-category')).toMatchObject({count:1,rows:[3]});expect(r.checks.find(c=>c.ruleId==='range')).toMatchObject({count:1,rows:[5]});expect(r.checks.find(c=>c.ruleId==='limit')).toMatchObject({status:'PASS',numerator:1,denominator:5});
  expect(()=>validateQualitySuite({...rules,rules:[{...rules.rules[0],id:'schema-category',severity:'INFO'}]},schema)).toThrow();
 });
 it('QBP07–08 groups labels but never merges, rejects unknown and oversize operations atomically, branches redo',async()=>{
  const t={...parseCSV(readFileSync('tests/fixtures/quality/acceptance-tuples.csv','utf8')),hash:'fixture'};
  expect(metadataGroups(t,schema,'category')).toMatchObject({totalGroups:1,groups:[{normalized:'Home',totalRows:2,totalVariants:2}]});
  expect(()=>metadataGroups(t,schema,'sku')).toThrow('eligible');
  const d=await createDraft(t,schema);
  await expect(planRepair(d,schema,{fieldId:'unknown',kind:'TRIM',rows:[1],reason:'test'})).rejects.toThrow('protected');
  await expect(planRepair(d,schema,{fieldId:'category',kind:'TRIM',rows:Array.from({length:10001},(_,i)=>i+1),reason:'test'})).rejects.toThrow('scope');
  await expect(planRepair(d,schema,{fieldId:'category',kind:'REPLACE_EXACT_TEXT',rows:[1,2],old:' Home ',value:'Home',reason:'test'})).rejects.toThrow('mismatch');
  expect(d.current.rows).toEqual(t.rows);
  const p=await planRepair(d,schema,{fieldId:'category',kind:'TRIM',rows:[1],reason:'test'}),a=await applyRepair(d,schema,p,true);
  const p2=await planRepair(a,schema,{fieldId:'category',kind:'COLLAPSE_ASCII_SPACES',rows:[3],reason:'test'}),b=await applyRepair(a,schema,p2,true);
  expect(b.current.rows.map(r=>r[1])).toEqual(['Home','Home','Home Goods','','Other']);expect(b.source.rows).toEqual(t.rows);
  const undo=await moveRepair(b,schema,'undo'),p3=await planRepair(undo,schema,{fieldId:'category',kind:'SET_EXPLICIT_TEXT',rows:[3],value:'House',reason:'test'}),branch=await applyRepair(undo,schema,p3,true);
  expect(branch.redoDiscarded).toBe(true);await expect(moveRepair(branch,schema,'redo')).rejects.toThrow('No revision');
 });
 it('QBP08 history cap rejects without eviction and forgery cannot bypass approval',async()=>{
  const t={...parseCSV('sku,category,cost\n001,A,1.00'),hash:'f'};
  let d=await createDraft(t,schema);
  for(let i=0;i<20;i++){const p=await planRepair(d,schema,{fieldId:'category',rows:[1],kind:'SET_EXPLICIT_TEXT',value:'label '+i,reason:'test'});d=await applyRepair(d,schema,p,true)}
  const p=await planRepair(d,schema,{fieldId:'category',rows:[1],kind:'SET_EXPLICIT_TEXT',value:'overflow',reason:'test'});
  await expect(applyRepair(d,schema,p,true)).rejects.toThrow('Undo budget');expect(d.undo.length).toBe(20);
  const current={...d.current,rows:[['001','forged','1.00']]};const draftDigest=await digest({hash:current.hash,headers:current.headers,rows:current.rows,sheet:null,numeric:null});
  await expect(candidateExport({...d,current,draftDigest},schema,{...suite,rules:[]},true,true)).rejects.toThrow('Unapproved');
  const protectedTable={...current,rows:[['002','label 19','1.00']]},protectedDigest=await digest({hash:protectedTable.hash,headers:protectedTable.headers,rows:protectedTable.rows,sheet:null,numeric:null});
  await expect(candidateExport({...d,current:protectedTable,draftDigest:protectedDigest},schema,{...suite,rules:[]},true,true)).rejects.toThrow('Protected');
 });
 it('QBP10 exact references remain scoped, distinguish cardinality and ambiguous keys, reject numeric identifiers',()=>{
  const parent={...parseCSV(readFileSync('tests/fixtures/quality/acceptance-references.csv','utf8')),hash:'p'},child={...parseCSV('sku\n001\n1\n2\n2\nP999'),hash:'c'};
  expect(relationshipReport(child,parent,['sku'],['key'])).toMatchObject({matched:2,orphans:[5],ambiguous:[3,4],cardinality:{oneToOne:2,manyToMany:1}});
  const s={...schema,fieldSpecs:[schema.fieldSpecs[0]],uniqueKeys:[]},q:QualitySuite={...suite,rules:[{id:'relation',kind:'RELATION_EXISTS',severity:'BLOCK',fieldIds:['sku'],parameters:{referenceId:'parents'}}]};
  const r=qualityChecks(child,s,q,{parents:{table:parent,columns:['key']}});expect(r.checks.find(c=>c.ruleId==='relation')).toMatchObject({rows:[5]});expect(r.checks.find(c=>c.ruleId==='relation-ambiguous')).toMatchObject({rows:[3,4]});
  expect(qualityChecks(child,s,q).coverage).toBe('PARTIAL');
  expect(qualityChecks({...child,numeric:[[0],[],[],[],[]]},s,q,{parents:{table:parent,columns:['key']}}).checks.find(c=>c.ruleId==='relation')?.status).toBe('NA');
  expect(identityConsistency({...parseCSV('sku,barcode\n001,00012345600012\n1,00012345600012'),hash:'g'},'sku','barcode')).toMatchObject({gtinConflictGroups:1,collisionRows:[1,2]});
 });
 it('QBP11 zero denominators explicitly NA and cap preserves existing snapshots',()=>{
  const zero={...summary,id:'zero',rowCount:0,metrics:[{...summary.metrics[0],status:'NA' as const,numerator:0,denominator:0}]};
  expect(summaryDelta(summary,zero,'invalid').status).toBe('NA');const prior=Array.from({length:20},(_,i)=>({...summary,id:String(i)}));
  expect(()=>prepareSummary(prior,summary,true)).toThrow('cap');expect(prior.length).toBe(20);
 });
 it('QBP12 distinguishes overlapping events from unique rows and reports unavailable coverage',()=>{
  const t={...parseCSV('sku,category,cost\n001,,1.00'),hash:'f'},q:QualitySuite={...suite,rules:[{id:'required',kind:'REQUIRED',severity:'BLOCK',fieldIds:['category'],parameters:{}},{id:'optional-ref',kind:'RELATION_EXISTS',severity:'INFO',fieldIds:['sku'],parameters:{referenceId:'absent'}}]};
  const r=qualityChecks(t,schema,q);expect(r).toMatchObject({eventCount:2,affectedRows:1,coverage:'PARTIAL',blocked:true});
 });
 it('QBP14 regenerated detail exceeds display limit safely; portable report never grants approval',async()=>{
  const t=await readCSV(bytes('sku,category,cost\n'+Array.from({length:1500},(_,i)=>i+',,1.00').join('\n')),',',true);
  const q={...suite,rules:[]};const r=await createQualityReport({table:t,schema,suite:q,detail:{ruleId:'schema-category',page:1,consent:true}});
  expect(r.detail).toMatchObject({totalRows:1500,logicalDataRows:Array.from({length:500},(_,i)=>i+1001)});expect(importQualityReport(JSON.stringify(r)).verification).toBe('IMPORTED_UNVERIFIED');
  await expect(createQualityReport({table:t,schema,suite:q,detail:{ruleId:'schema-category',page:0,consent:false}})).rejects.toThrow('consent');
  expect(()=>importQualityReport(JSON.stringify({...r,approval:true}))).toThrow('Invalid report');
  expect(()=>importQualityReport(' '.repeat(1024*1024+1))).toThrow('1 MiB');
  const clean=await readCSV(bytes('sku,category,cost\n001,A,1.00'),',',true),d=await createDraft(clean,schema);
  expect((await createQualityReport({table:d.current,schema,suite:q,draft:d,candidate:true})).status).toBe('DRAFT_CANDIDATE_VALIDATED');
  await expect(createQualityReport({table:t,schema,suite:q,draft:d,candidate:true})).rejects.toThrow('Current draft');
 });
 it('QBP13 valid v2 pin, portable config fresh IDs, warnings require fresh provenance, invalid placement and auto repair reject',async()=>{
  const commerce={schemaVersion:1 as const,id:'commerce',revision:1,name:'Default',rules:[]},q:QualitySuite={...suite,rules:[{id:'warning',kind:'VALUE_IN_SET',severity:'WARN',fieldIds:['category'],parameters:{values:['different']}}]};
  const r0=createRecipe('local',commerce),r=pinQuality(r0,r0.slots[1].id,{schema,suite:q});
  const imp=importQualityRecipe(portableQualityRecipe(r,{schema,suite:q}),'other',commerce);expect(resolvedQuality(imp.recipe,imp.config)).toBe(true);expect(imp.config.schema.id).not.toBe(schema.id);
  const step=r.steps.find(s=>s.kind==='QUALITY_CHECK')!;
  expect(()=>compileRecipe({...r,steps:[...r.steps,step]})).toThrow();
  expect(()=>compileRecipe({...r,steps:[...r.steps.filter(s=>s.kind!=='QUALITY_CHECK'),{...step,id:'other'}]})).toThrow();
  expect(()=>compileRecipe({...r,steps:r.steps.map(s=>s.kind==='QUALITY_CHECK'?{...s,kind:'AUTO_REPAIR'}:s)})).toThrow();
  const t=await readCSV(bytes('sku,category,cost\n001,A,1.00'),',',true);
  const bindings=r.slots.map(s=>({slotId:s.id,table:t,mapping:{sku:'sku',gtin:'',cost:'cost',quantity:'',trusted:true},mappingRevision:1,confirmed:true,currency:'USD',unit:'each',namespace:'same'}));
  const request:WorkflowRequest={recipe:r,bindings,suite:commerce,revision:1,choices:{},exclusions:{},quality:{schema,suite:q}};
  const a=await runWorkflow(request);expect(a.steps).not.toContain('RECONCILE');expect(a.quality?.checks.warnings).toBe(true);
  const approved={...request,revision:2,quality:{schema,suite:q,warningDigest:a.quality?.digest}};
  const b=await runWorkflow(approved);expect(b.steps).toContain('RECONCILE');
  const altered={...approved,bindings:bindings.map(x=>({...x,mappingRevision:2}))};expect((await runWorkflow(altered)).steps).not.toContain('RECONCILE');
  const revised={...q,revision:2},newRecipe=pinQuality(r,r.slots[1].id,{schema,suite:revised});
  expect((await runWorkflow({...approved,recipe:newRecipe,quality:{schema,suite:revised,warningDigest:a.quality?.digest}})).steps).not.toContain('RECONCILE');
  await expect(runWorkflow({...request,quality:undefined})).rejects.toThrow('pinned');
 });
});
it('QBP10 edge budget is explicitly partial, exact counts are not a full graph',()=>{
 const t={headers:['key'],rows:Array.from({length:501},()=>['P']),hash:'x'};
 expect(relationshipReport(t,t,['key'],['key'])).toMatchObject({coverage:'PARTIAL',conceptualEdges:251001,ambiguous:Array.from({length:501},(_,i)=>i+1)});
});
it('QBP09 raw source bytes stay unchanged through auto-rechecked repair, no candidate for removed row',async()=>{
 const buffer=bytes('sku,category,cost\n001, A ,1.00'),original=Uint8Array.from(new Uint8Array(buffer)),t=await readCSV(buffer,',',true),d=await createDraft(t,schema);
 const p=await planRepair(d,schema,{fieldId:'category',rows:[1],kind:'TRIM',reason:'test'}),q={...suite,rules:[]};
 const updated=await invokeQuality({kind:'apply-checked',draft:d,schema,suite:q,plan:p,approved:true});
 expect(updated).toMatchObject({draft:{source:t,current:{rows:[['001','A','1.00']]}},checks:{blocked:false}});
 expect(new Uint8Array(buffer)).toEqual(original);expect((await readCSV(buffer,',',true)).hash).toBe(t.hash);
 const current={...d.current,rows:[]},draftDigest=await digest({hash:current.hash,headers:current.headers,rows:current.rows,sheet:null,numeric:null});
 await expect(candidateExport({...d,current,draftDigest},schema,q,true,true)).rejects.toThrow('Structure');
});
it('QBP17 malformed workbook and hostile oversized portable schema fail before any processing',async()=>{
 await expect(listXLSXSheets(bytes('not a ZIP archive'),true)).rejects.toThrow();
 await expect(readXLSX(Uint8Array.from(readFileSync('tests/fixtures/formula.xlsx')).buffer,'Sheet1',true)).rejects.toThrow();
 expect(()=>importQualityConfig(' '.repeat(1024*1024+1),'local')).toThrow('limit');
 const first=prepareQualityConfig([],{schema,suite},0,true);
 expect(()=>prepareQualityConfig([first],{schema:{...schema,name:'changed without revision'},suite},1,true)).toThrow('content conflict');
});

it('QBP10-AC03 separate supplier identities are independent unless an explicit namespace is bound',()=>{
 const first={...parseCSV('sku,gtin\n0007,4006381333931'),hash:'a'};
 const second={...parseCSV('sku,gtin\n0007,5901234123457'),hash:'b'};
 expect(identityConsistency(first,'sku','gtin')).toMatchObject({skuConflictGroups:0,collisionRows:[]});
 expect(identityConsistency(second,'sku','gtin')).toMatchObject({skuConflictGroups:0,collisionRows:[]});
 const explicitlyCombined={...first,rows:[...first.rows,...second.rows]};
 expect(identityConsistency(explicitlyCombined,'sku','gtin')).toMatchObject({skuConflictGroups:1,collisionRows:[1,2]});
});

it('candidate UI preflight mirrors the mandatory worker identity and numeric prerequisites',async()=>{
 const {candidatePrerequisite}=await import('../src/engine/quality/schema');
 const noKey={...schema,uniqueKeys:[]};
 expect(candidatePrerequisite(table,noKey)).toMatch(/Explicit identity key/);
 expect(candidatePrerequisite({...table,rows:[]},schema)).toMatch(/Empty source/);
 expect(candidatePrerequisite({...table,numeric:[[0]]},schema)).toMatch(/Numeric worksheet/);
 expect(candidatePrerequisite(table,schema)).toBeNull();
 await expect(candidateExport(await createDraft(table,noKey),noKey,suite,true,true)).rejects.toThrow('Explicit identity key');
});
