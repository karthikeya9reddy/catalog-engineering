import {describe,it,expect} from 'vitest';
import {summarizeImpact} from '../src/engine/operations-review/impact';
import {confirmScope,reviewChecklist,diagnosticPacket,requiredChecks} from '../src/engine/operations-review/review';
import {ReviewSession,type Scope,type Evidence} from '../src/engine/operations-review/session';
const row=(identity:string,outcome:'changed'|'unchanged',baseline:string,candidate:string,currency:string|null='USD')=>({identity,outcome,baseline,candidate,currency,unit:'item',candidateUnit:'item'});
describe('OBP09 impact arithmetic',()=>{
 it('uses exact decimal totals and distinct normalized fixture categories',()=>{
 const a=summarizeImpact([row('A','changed','20.00','23.00'),row('B','unchanged','15.00','15.00'),{identity:'C',outcome:'ambiguous'},{identity:'D',outcome:'unmatched'},{identity:'E',outcome:'excluded'}]);
 expect(a.counts).toEqual({changed:1,unchanged:1,ambiguous:1,unmatched:1,excluded:1,unknown:0});expect(a.groups).toEqual([{currency:'USD',unit:'item',records:2,baseline:'35.00',candidate:'38.00',delta:'3.00'}]);
 });
 it('separates currencies and excludes unverified currency or unit and duplicate identity',()=>{
 const a=summarizeImpact([row('X','changed','10','12'),row('Y','changed','7','5','EUR'),row('Z','changed','5','6',null),{...row('U','changed','1','2'),candidateUnit:'case'},row('D','changed','1','2'),row('D','changed','1','2')]);
 expect(a.groups.map(g=>[g.currency,g.delta])).toEqual([['USD','2.00'],['EUR','-2.00']]);expect(a.monetaryUnknown).toBe(2);expect(a.counts.ambiguous).toBe(1);
 });
});
const scope:Scope={purpose:'inspect',namespace:'explicit-SKU',mappingRevision:1,policyRevision:1,engineVersion:'v1',artifacts:[{artifactId:'source',role:'SOURCE',artifactKind:'CSV',sourceFingerprint:'a'.repeat(64)}]};
async function session(outcome:Evidence['outcome']='PASS_CHECKED',omit=false){
 const s=new ReviewSession();await s.select(scope);const job=s.start();const checks=requiredChecks('inspect').slice(omit?1:0).map((id,i):Evidence=>({evidenceId:id,checkId:id,checkVersion:'1',artifactRefs:['source'],scopeKey:job.scopeKey,sessionRevision:job.revision,outcome:i===0?outcome:'PASS_CHECKED',severity:'BLOCK',summary:'Synthetic evidence'}));
 s.complete(job,checks,true);return s;
}
describe('OBP11/12 scoped checklist and packet',()=>{
 it('required failure, unknown or omitted check cannot complete',async()=>{
  for(const [outcome,omit] of [['FAIL',false],['UNKNOWN',false],['PASS_CHECKED',true]] as const){const s=await session(outcome,omit),v=s.current(),c=await confirmScope(v,true);expect((await reviewChecklist(v,'inspect',c)).status).toBe('BLOCKED')}
 });
 it('completion requires current explicit scope, stale invalidates and no guard authority',async()=>{
 const s=await session(),v=s.current(),c=await confirmScope(v,true);expect((await reviewChecklist(v,'inspect')).status).toBe('IN_PROGRESS');expect(await reviewChecklist(v,'inspect',c)).toMatchObject({status:'SELECTED_REVIEW_COMPLETE'});await s.select({...scope,mappingRevision:2});expect((await reviewChecklist(s.current(),'inspect',c)).status).toBe('STALE');
 });
 it('summary excludes raw scope, identifiers, hashes and approval and detail requires consent',async()=>{
 const s=await session(),v=s.current(),c=await confirmScope(v,true);
 const p=await diagnosticPacket(v,'inspect',[],[],c);expect(p.filename).toMatch(/NOT_FOR_IMPORT\.json$/);expect(p.data).not.toContain(scope.artifacts[0].sourceFingerprint);expect(p.data).not.toContain(scope.namespace);expect(JSON.parse(p.data).dataInclusion).toMatchObject({recordReferences:false,rawRows:false,digests:false});await expect(diagnosticPacket(v,'inspect',[],[],c,{previewed:true,confirmed:false})).rejects.toThrow('REPORT');
 });
});
