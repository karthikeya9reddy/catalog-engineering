import {describe,expect,it} from 'vitest';
import {merchantGuidance,merchantRecovery} from '../src/components/merchant-guidance';
import {publicToolIds} from '../src/components/tool-presentation';
describe('merchant task and recovery guidance',()=>{
 it('covers every existing tool exactly once with distinct goals and actionable instructions',()=>{
  expect(Object.keys(merchantGuidance).sort()).toEqual([...publicToolIds].sort());
  expect(new Set(Object.values(merchantGuidance).map(x=>x.goal)).size).toBe(16);
  for(const x of Object.values(merchantGuidance)){expect(x.inputs.length).toBeGreaterThan(20);expect(x.next.length).toBeGreaterThan(40);}
 });
 it('never treats local checks as approval or authorizes automatic identity merges',()=>{
  expect(merchantGuidance['shopify-csv-validator'].next).toMatch(/does not authorize an import/);
  expect(merchantGuidance['product-identity-inspector'].next).toMatch(/do not automatically merge/);
  expect(merchantGuidance['barcode-validator'].next).toMatch(/does not prove/);
 });
});

it('gives code-specific recovery without pretending to know an unrecognized cause',()=>{
 expect(merchantRecovery('Error: HEADER: Header must exist')).toContain('distinct, nonblank column names');
 expect(merchantRecovery('IDENTITY: Duplicate key')).toContain('Do not merge');
 expect(merchantRecovery('REALLY_UNKNOWN: opaque')).toContain('Review the reported reason');
});
