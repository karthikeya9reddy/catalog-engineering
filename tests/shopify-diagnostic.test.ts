import {describe,it,expect} from 'vitest';
import {diagnoseShopify} from '../src/engine/shopify';
const current=['URL handle','Title','Option1 name','Option1 value','SKU','Cost per item'];
const legacy=['Handle','Title','Option1 Name','Option1 Value','Variant SKU','Cost per item'];
const row=['example','Sample','Size','M','001','20.00'];
describe('Shopify read-only diagnostic',()=>{
 for(const headers of [current,legacy])it('checks a supported simple dialect without enabling export',()=>{
  const out=diagnoseShopify({headers,rows:[row],hash:'fixture'});
  expect(out.summary).toContain('NOT import-ready');expect(out.rows).toEqual([]);expect(out).not.toHaveProperty('download');
 });
 it('rejects mixed headings, duplicate tuples, blank and malformed costs',()=>{
  expect(diagnoseShopify({headers:[...current,'Handle'],rows:[],hash:'fixture'}).rows[0].issue).toMatch(/Mixed/);
  const out=diagnoseShopify({headers:current,rows:[row,[...row.slice(0,5),'=1+1'],['x','Another','Title','Default','','']],hash:'fixture'});
  expect(out.rows.map(r=>r.issue)).toEqual(expect.arrayContaining(['Duplicate variant tuple','Duplicate SKU; cannot use as unique identity','Missing or invalid exact nonnegative cost','Blank in supported simple variant layout']));
 });
 it('requires original CSV and complete option pairs',()=>{
  expect(diagnoseShopify({headers:current,rows:[row],hash:'fixture',sheet:'Sheet'}).rows[0].issue).toMatch(/original Shopify CSV/);
  expect(diagnoseShopify({headers:[...current,'Option2 name'],rows:[[...row,'Color']],hash:'fixture'}).rows[0].issue).toMatch(/paired/);
 });
});
