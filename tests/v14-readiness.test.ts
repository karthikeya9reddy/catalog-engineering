import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseCSV,type Table} from '../src/engine/data';
import {blankMapping,profile,suggestions} from '../src/engine/readiness/profiles';
export function fixture(name:string):Table{return {...parseCSV(readFileSync('tests/fixtures/v14/'+name,'utf8')),hash:'fixture'}}
describe('MBP03 static profile registry',()=>{
 it('rejects unknown profiles and does not guess aliases',()=>{expect(()=>profile('constructor')).toThrow();expect(suggestions('shopify',['Handle','URL handle'])[0].status).toBe('AMBIGUOUS');expect(blankMapping('google').price).toBeNull();expect(suggestions('google',['cost'])[5].status).toBe('UNMAPPED')});
 it('preserves exact golden keys and rejects duplicate headings',()=>{expect(fixture('source.csv').rows.map(r=>r[0])).toEqual(['001','1','A02','A03','DUP','DUP']);expect(()=>fixture('duplicate-header.csv')).toThrow()});
});
