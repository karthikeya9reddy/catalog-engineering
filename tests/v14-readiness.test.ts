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
