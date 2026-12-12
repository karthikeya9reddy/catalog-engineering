import {describe,expect,it,vi} from 'vitest';
import {hash} from '../src/engine/data';
import {ReviewSession,scopeFingerprint,type Scope,type Job,type Evidence} from '../src/engine/operations-review/session';
const a='a'.repeat(64),b='b'.repeat(64);
const scope:Scope={purpose:'compare',namespace:'explicit-shared-SKU',mappingRevision:1,policyRevision:1,engineVersion:'v1',artifacts:[{artifactId:'source',role:'BASELINE',artifactKind:'CSV',sourceFingerprint:a},{artifactId:'candidate',role:'CANDIDATE',artifactKind:'CSV',sourceFingerprint:b}]};
const ev=(j:Job):Evidence=>({evidenceId:'check-1',checkId:'exact-comparison',checkVersion:'1',artifactRefs:['source','candidate'],scopeKey:j.scopeKey,sessionRevision:j.revision,outcome:'PASS_CHECKED',severity:'INFO',summary:'Synthetic check result'});
describe('O03 session, scope and currentness',()=>{
 it('OBP05-AC01/02/03 starts empty, selects explicit roles and real job token',async()=>{
  const s=new ReviewSession();expect(s.current()).toMatchObject({state:'EMPTY',revision:0,evidence:[],decisions:[]});
  expect(await s.select(scope)).toBe(true);expect(s.current()).toMatchObject({state:'INPUTS_SELECTED',revision:1});
  const j=s.start();expect(s.current()).toMatchObject({state:'CHECKING',job:j,evidence:[]});expect(s.complete(j,[ev(j)],true)).toBe(true);expect(s.current().state).toBe('REVIEWABLE');
 });
 it('OBP05-AC04/OBP06-AC04 replacement and config revisions discard old jobs',async()=>{
  const stop=vi.fn(),s=new ReviewSession(stop);await s.select(scope);const old=s.start();
  await s.select({...scope,policyRevision:2});expect(s.current().revision).toBe(2);
  expect(s.complete(old,[ev(old)],true)).toBe(false);
  const next=s.start();expect(s.complete(next,[ev(next)],true)).toBe(true);
  await s.select({...scope,policyRevision:3});expect(s.current()).toMatchObject({state:'STALE',evidence:[],decisions:[]});expect(stop).toHaveBeenCalled();
 });
 it('OBP05-AC05/06/07 cancel, close and new session retain no completion',async()=>{
  const stop=vi.fn(),s=new ReviewSession(stop);await s.select(scope);const old=s.start();s.cancel();expect(s.complete(old,[ev(old)],true)).toBe(false);expect(s.current().state).toBe('INPUTS_SELECTED');
  const j=s.start();expect(s.complete(j,[ev(j)],true)).toBe(true);s.close();expect(s.current()).toMatchObject({state:'CLOSED',scope:null,artifacts:[],evidence:[],decisions:[]});expect(stop).toHaveBeenCalled();expect(new ReviewSession().current().state).toBe('EMPTY');
 });
 it('OBP06-AC01/02/03 bytes not filename and explicit roles affect scope',async()=>{
  const first=await hash(new TextEncoder().encode('SKU\n001')),changed=await hash(new TextEncoder().encode('SKU\n002'));expect(first).not.toBe(changed);
  const withHash={...scope,artifacts:[{...scope.artifacts[0],sourceFingerprint:first},scope.artifacts[1]]};
  expect(await scopeFingerprint(withHash)).toBe(await scopeFingerprint(structuredClone(withHash)));
  expect(await scopeFingerprint(withHash)).not.toBe(await scopeFingerprint({...withHash,artifacts:[{...withHash.artifacts[0],sourceFingerprint:changed},withHash.artifacts[1]]}));
  expect(await scopeFingerprint(scope)).not.toBe(await scopeFingerprint({...scope,artifacts:[{...scope.artifacts[0],role:'CANDIDATE'},{...scope.artifacts[1],role:'BASELINE'}]}));
 });
 it('OBP06-AC05 invalid fingerprint, partial and stale evidence cannot commit',async()=>{
  const s=new ReviewSession();expect(await s.select({...scope,artifacts:[{...scope.artifacts[0],sourceFingerprint:'unknown'},scope.artifacts[1]]})).toBe(false);expect(s.current().state).toBe('ERROR');
  await s.select(scope);let j=s.start();expect(s.complete(j,[ev(j)],false)).toBe(false);expect(s.current().evidence).toEqual([]);
  j=s.start();expect(s.complete(j,[{...ev(j),outcome:'NOT_APPLICABLE'}],true)).toBe(false);
  j=s.start();expect(s.complete(j,[{...ev(j),artifactRefs:['wrong']}],true)).toBe(false);
 });
 it('OBP06-AC06 UI snapshot filtering cannot mutate material state',async()=>{
  const s=new ReviewSession();await s.select(scope);const j=s.start();s.complete(j,[ev(j)],true);
  const view=s.current();view.evidence.splice(0);view.artifacts.reverse();expect(s.current().revision).toBe(1);expect(s.current().evidence).toHaveLength(1);expect(s.current().artifacts[0].role).toBe('BASELINE');
 });
});

it('material invalidation preserves session identity and increments revision without prior evidence',async()=>{
 const s=new ReviewSession();await s.select(scope);const j=s.start();expect(s.complete(j,[ev(j)],true)).toBe(true);
 const before=s.current();s.invalidate();expect(s.current()).toMatchObject({sessionId:before.sessionId,revision:before.revision+1,state:'STALE',scope:null,evidence:[],decisions:[]});
 expect(s.complete(j,[ev(j)],true)).toBe(false);await s.select(scope);expect(s.current().revision).toBe(before.revision+2);
});
