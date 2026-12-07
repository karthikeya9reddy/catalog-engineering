import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseCSV,type Table} from '../src/engine/data';
import {blankMapping,profile,suggestions} from '../src/engine/readiness/profiles';
export function fixture(name:string):Table{return {...parseCSV(readFileSync('tests/fixtures/v14/'+name,'utf8')),hash:'fixture'}}
describe('MBP03 static profile registry',()=>{
 it('rejects unknown profiles and does not guess aliases',()=>{expect(()=>profile('constructor')).toThrow();expect(suggestions('shopify',['Handle','URL handle'])[0].status).toBe('AMBIGUOUS');expect(blankMapping('google').price).toBeNull();expect(suggestions('google',['cost'])[5].status).toBe('UNMAPPED')});
 it('preserves exact golden keys and rejects duplicate headings',()=>{expect(fixture('source.csv').rows.map(r=>r[0])).toEqual(['001','1','A02','A03','DUP','DUP']);expect(()=>fixture('duplicate-header.csv')).toThrow()});
});
import {validatePlan,preparePlan,importPlan,sameHeaders,type Plan} from '../src/engine/readiness/plans';
const plan:Plan={schemaVersion:1,id:'p',revision:1,projectId:'local',description:'Google mapping',sourceHeaderSignature:['id'],selections:[{id:'google',version:'1.0',context:{purpose:'online',country:'US',currency:'USD',language:'en'},mapping:{...blankMapping('google'),id:0}}],excluded:[]};
describe('MBP07 config-only plans',()=>{
 it('rejects hostile, unknown or stale config',()=>{expect(()=>importPlan(readFileSync('tests/fixtures/v14/reject-plan.json','utf8'),'local')).toThrow();expect(()=>validatePlan({...plan,filename:'secret'})).toThrow();expect(()=>preparePlan([],plan,0,false)).toThrow();expect(()=>preparePlan([plan],plan,0,true)).toThrow();expect(()=>validatePlan({...plan,selections:[{...plan.selections[0],version:'9'}]})).toThrow()});
 it('imports a draft with fresh ID and detects drift',()=>{const next=importPlan(JSON.stringify(plan),'other');expect(next.id).not.toBe(plan.id);expect(next.projectId).toBe('other');expect(sameHeaders(next,['ID'])).toBe(false);expect(preparePlan([],plan,0,true)).toEqual(plan)});
});
import {evaluateReadiness,safeUrl,checkBudget} from '../src/engine/readiness/evaluate';
import type {Selection} from '../src/engine/readiness/profiles';
const g=fixture('google-sample.csv');
const selection:Selection={id:'google',version:'1.0',context:{purpose:'online',country:'US',currency:'USD',language:'en'},mapping:Object.fromEntries(profile('google').fields.map(f=>[f.id,g.headers.includes(f.id)?g.headers.indexOf(f.id):null]))};
describe('MBP05/08 local subset',()=>{
 it('golden Google local failures, unknown external scope and exact distinct affected rows',async()=>{const x=await evaluateReadiness({table:g,selections:[selection],excluded:[],revision:1,confirmed:true});const r=x.results[0];expect(r.checks.find(c=>c.ruleId==='title-present')?.rows).toEqual([3]);expect(r.checks.find(c=>c.ruleId==='link-syntax')?.rows).toEqual([3]);expect(r.checks.find(c=>c.ruleId==='image_link-syntax')?.rows).toEqual([4]);expect(r.checks.find(c=>c.ruleId==='price-format')?.rows).toEqual([4]);expect(r.affectedRows).toBe(2);expect(r.events).toBe(4);expect(r.external.length).toBeGreaterThan(0);expect(r.status).toBe('INCOMPLETE')});
 it('rejects unsafe URLs, over-budget jobs and unconfirmed mapping',async()=>{for(const url of ['javascript:alert(1)','https://u:p@example.com','https://a.test/\n'])expect(safeUrl(url)).toBe(false);expect(safeUrl('https://example.invalid/a')).toBe(true);expect(()=>checkBudget(50000,101)).toThrow();await expect(evaluateReadiness({table:g,selections:[selection],excluded:[],revision:1,confirmed:false})).rejects.toThrow()});
});
