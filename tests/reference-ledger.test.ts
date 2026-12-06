import {readFileSync} from 'node:fs';
import {describe,it,expect} from 'vitest';
describe('reference interaction register',()=>{
 it('has 200 unique declared details and matching individually traceable implementation selectors',()=>{
  const css=readFileSync('src/app/reference.css','utf8');
  const ledger=readFileSync('docs/REFERENCE-DETAILS.md','utf8');
  const ids=[...css.matchAll(/\/\* (CE-R\d{3}) — ([^\n]+) \*\/\n([^\n{]+)\{/g)];
  expect(ids).toHaveLength(200);
  expect(new Set(ids.map(x=>x[1])).size).toBe(200);
  expect(new Set(ids.map(x=>x[2])).size).toBe(200);
  for(const [,id,desc,selector] of ids){expect(ledger).toContain('| '+id+' |');expect(ledger).toContain('| '+desc+' | `'+selector+'` |')}
 });
});
