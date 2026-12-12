import {describe,it,expect} from 'vitest';
import {readCSV} from '../src/engine/data';
import {bindReview,runReview,type ReviewInput} from '../src/engine/operations-review/integrated';
import {ReviewSession} from '../src/engine/operations-review/session';
import {confirmScope,reviewChecklist} from '../src/engine/operations-review/review';
import {parseBookmark,saveBookmark,loadBookmark,clearOperationsConfig} from '../src/engine/operations-review/config';
const parse=(s:string)=>readCSV(new TextEncoder().encode(s).buffer);
async function execute(input:ReviewInput){const s=new ReviewSession();await s.select(await bindReview(input,1));const j=s.start();const r=await runReview(input,j);expect(s.complete(j,r.evidence,r.complete)).toBe(true);return {s,r,j}}
describe('integrated current review',()=>{
 it('uses inherited diagnostics for explicit inspection and blocks missing values',async()=>{
  const source=await parse('SKU,Title\n001,One\n002,\n');
  const {s,r}=await execute({purpose:'inspect',source,identity:'SKU',required:['Title'],confirmed:true});
  expect(r.evidence.map(e=>e.outcome)).toEqual(['PASS_CHECKED','PASS_CHECKED','FAIL']);
  expect(r.issues[0].reference).toEqual({artifactId:'source',record:3});
  expect((await reviewChecklist(s.current(),'inspect',await confirmScope(s.current(),true))).status).toBe('BLOCKED');
 });
 it('uses inherited reconciliation with exact arithmetic and rejects changed scope',async()=>{
  const source=await parse('SKU,Cost\n001,20.00\n002,15.00\n'),candidate=await parse('SKU,Cost\n001,23.00\n002,15.00\n');
  const input:ReviewInput={purpose:'compare',source,candidate,identity:'SKU',candidateIdentity:'SKU',cost:'Cost',candidateCost:'Cost',currency:'USD',candidateCurrency:'USD',unit:'item',candidateUnit:'item',thresholdBps:1500,confirmed:true};
  const {s,r,j}=await execute(input);expect(r.impact?.baseline.groups[0]).toMatchObject({records:2,baseline:'35.00',candidate:'38.00',delta:'3.00'});expect((await reviewChecklist(s.current(),'compare',await confirmScope(s.current(),true))).status).toBe('SELECTED_REVIEW_COMPLETE');
  await expect(runReview({...input,thresholdBps:1400},j)).rejects.toThrow('STALE');
  const mixed=await execute({...input,candidateCurrency:'EUR'});expect(mixed.r.impact).toBeNull();expect((await reviewChecklist(mixed.s.current(),'compare')).status).toBe('BLOCKED');
 });
});
describe('OBP13 config only',()=>{
 it('strict allowlist, explicit opt-in and clear',()=>{
  const v=parseBookmark('{"schemaVersion":1,"label":"Weekly supplier review","goal":"review","step":"inputs"}');
  const data=new Map<string,string>(),storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)},removeItem:(k:string)=>{data.delete(k)}};
  expect(()=>saveBookmark(v,false,storage)).toThrow();expect(data.size).toBe(0);saveBookmark(v,true,storage);expect(loadBookmark(storage)).toEqual(v);expect(JSON.stringify([...data])).not.toMatch(/PASS|digest|evidence/);clearOperationsConfig(storage);expect(loadBookmark(storage)).toBeNull();
  for(const raw of ['{"schemaVersion":2,"label":"x","goal":"review","step":"inputs"}','{"schemaVersion":1,"label":"https://example.com","goal":"review","step":"inputs"}','{"schemaVersion":1,"label":"x","goal":"review","step":"inputs","__proto__":{}}','x'.repeat(65537)])expect(()=>parseBookmark(raw)).toThrow();
 });
});
