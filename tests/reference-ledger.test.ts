import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
describe('reference interaction register',()=>{
 it('accounts for all 200 historical details, with exact implementation selectors for every active rule',()=>{
  const css=readFileSync('src/app/reference.css','utf8');
  const ledger=readFileSync('docs/REFERENCE-DETAILS.md','utf8');
  const rules=[...css.matchAll(/\/\* (CE-R\d{3}) — ([^\n]+) \*\/\n([^\n{]+)\{/g)];
  const entries=[...ledger.matchAll(/^\| (CE-R\d{3}) \| [^|]+ \| ([^|]+?) \| `([^\n`]+)` \| (Active|Retired) \|$/gm)];
  expect(entries).toHaveLength(200);
  expect(new Set(entries.map(x=>x[1])).size).toBe(200);
  expect(new Set(entries.map(x=>x[2])).size).toBe(200);
  const active=entries.filter(x=>x[4]==='Active');
  expect(rules).toHaveLength(active.length);
  for(const [,id,desc,selector,status] of entries){
   const matches=rules.filter(x=>x[1]===id);
   if(status==='Active'){expect(matches).toHaveLength(1);expect(matches[0].slice(2)).toEqual([desc,selector])}
   else {expect(matches).toHaveLength(0);expect(css).not.toContain('/* '+id+' —')}
  }
 });
});
