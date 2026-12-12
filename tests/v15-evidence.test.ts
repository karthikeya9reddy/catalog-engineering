import {describe,expect,it} from 'vitest';
import {adaptQualityChecks,deduplicateIssues,issueCounts,makeDecision,filterIssues,acknowledgeSelection,detailFor} from '../src/engine/operations-review/evidence';
import {qualityChecks,type QualityCheck,type QualitySchema,type QualitySuite} from '../src/engine/quality/schema';
import {readCSV} from '../src/engine/data';
const job={token:'job',sessionId:'session',revision:1,scopeKey:'a'.repeat(64),engineVersion:'v1.3'};
const c={job,artifactId:'source',version:'schema-1/suite-1'};
const checks:QualityCheck[]=[
 {ruleId:'missing',severity:'BLOCK',status:'FAIL',count:1,rows:[1],numerator:1,denominator:2},
 {ruleId:'barcode',severity:'WARN',status:'FAIL',count:1,rows:[1],numerator:1,denominator:2},
 {ruleId:'scope',severity:'BLOCK',status:'NA',count:0,rows:[],numerator:0,denominator:0,reason:'No eligible denominator'},
 {ruleId:'current',severity:'INFO',status:'PASS',count:0,rows:[],numerator:0,denominator:2}
];
describe('O04 typed evidence and triage',()=>{
 it('OBP07-AC01/03/04 keeps verified result semantics and unknown applicability',()=>{
  const r=adaptQualityChecks(c,checks);
  expect(r.evidence.map(e=>e.outcome)).toEqual(['FAIL','FAIL','UNKNOWN','PASS_CHECKED']);
  expect(r.evidence[3]).toMatchObject({checkVersion:c.version,scopeKey:job.scopeKey,sessionRevision:1,detailRef:'quality:current'});
 });
 it('delegates to actual inherited quality engine',async()=>{
  const table=await readCSV(new TextEncoder().encode('SKU,Title\n001,One\n002,').buffer);
  const schema:QualitySchema={schemaVersion:1,id:'schema',projectId:'local',revision:1,name:'Sample',fieldSpecs:[{id:'sku',role:'IDENTITY',sourceColumnRef:'SKU',label:'SKU',type:'TEXT',required:true,allowBlank:false},{id:'title',role:'PROTECTED',sourceColumnRef:'Title',label:'Title',type:'TEXT',required:true,allowBlank:false}],uniqueKeys:[['sku']],extraFields:'ALLOW'};
  const suite:QualitySuite={schemaVersion:1,id:'suite',revision:1,name:'Sample',rules:[]};
  const original=qualityChecks(table,schema,suite),adapted=adaptQualityChecks(c,original.checks);
  expect(original.checks.find(x=>x.ruleId==='schema-title')?.status).toBe('FAIL');
  expect(adapted.evidence.find(x=>x.checkId==='quality:schema-title')?.outcome).toBe('FAIL');
 });
 it('OBP07-AC05/06 and OBP08-AC05 deduplicates identical evidence, counts distinct known records and unknown refs separately',()=>{
  const a=adaptQualityChecks(c,checks).issues,items=deduplicateIssues([...a,{...a[0],sourceRefs:['other evidence']}]);
  expect(items).toHaveLength(3);expect(items.find(i=>i.checkId==='quality:missing')?.sourceRefs).toContain('other evidence');
  expect(issueCounts(items)).toMatchObject({issues:3,uniqueKnownRecords:1,unknownReferenceIssues:1,blocking:2});
 });
 it('OBP08-AC01/02/03/04 review decisions cannot clear failures or manually fix',async()=>{
  const items=deduplicateIssues(adaptQualityChecks(c,checks).issues),block=items.find(i=>i.checkId==='quality:missing')!;
  const decision=await makeDecision(block,1,'ACKNOWLEDGED');expect(decision.kind).toBe('ACKNOWLEDGED');
  expect(issueCounts(items).blocking).toBe(2);expect(filterIssues(items,[decision],{decision:'ACKNOWLEDGED'})).toEqual([block]);
  expect(filterIssues(items,[],{severity:'WARN'})).toEqual(filterIssues(items,[],{severity:'WARN'}));
  await expect(makeDecision(block,2,'NEEDS_ACTION')).rejects.toThrow('STALE');
 });
 it('OBP08-AC06 explicit nonblocking selections only, no approval',async()=>{
  const items=deduplicateIssues(adaptQualityChecks(c,checks).issues),warning=items.find(i=>i.severity==='WARN')!;
  await expect(acknowledgeSelection(items,[warning.key],1,false)).rejects.toThrow();
  await expect(acknowledgeSelection(items,items.map(i=>i.key),1,true)).rejects.toThrow();
  expect(await acknowledgeSelection(items,[warning.key],1,true)).toHaveLength(1);expect(issueCounts(items).blocking).toBe(2);
 });
 it('OBP10-AC01/02/03 returns exact current pointer or aggregate only',()=>{
  const items=deduplicateIssues(adaptQualityChecks(c,checks).issues),known=items.find(i=>i.reference)!,unknown=items.find(i=>!i.reference)!;
  expect(detailFor(items,known.key,job)).toMatchObject({kind:'record',reference:known.reference});
  expect(detailFor(items,unknown.key,job).kind).toBe('aggregate');
  expect(()=>detailFor(items,known.key,{...job,revision:2})).toThrow('STALE');
 });
});
