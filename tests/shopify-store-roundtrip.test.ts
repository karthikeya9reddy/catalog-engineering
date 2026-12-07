import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {parseCSV,csv} from '../src/engine/data';
import {prepareStoreTrial,reviewStoreTrial} from '../src/engine/shopify-store-roundtrip';
const load=(name:string)=>readFileSync(new URL('./fixtures/shopify-store-roundtrip/'+name,import.meta.url),'utf8');
const bytes=(text:string)=>new TextEncoder().encode(text).buffer;
const supplier='SKU,Cost\nCE-TRIAL-001,9.25\nCE-TRIAL-002,12.50\nCE-TRIAL-003,0.00\n';
const fixture=load('export.csv');
const req=(baseline=fixture)=>({raw:bytes(baseline),supplier:bytes(supplier),currency:'INR'});
describe('actual Shopify dev-store export dialect trial (not enabled)',()=>{
 it('projects verified group structure, changing only reviewed costs',async()=>{
  const input=req(), review=await reviewStoreTrial(input);
  const out=await prepareStoreTrial({...input,approval:review.digest});
  expect(parseCSV(out.content)).toEqual(parseCSV(load('expected.csv')));
  expect(out.manifest).toMatchObject({variants:3,changedVariants:2,products:2,kind:'SHOPIFY_COST_TRIAL_NOT_FOR_LIVE_IMPORT'});
 });
 it('compares the independent real after-export with the original export',()=>{
  const before=parseCSV(fixture),after=parseCSV(load('after.csv'));
  expect(after.headers).toEqual(before.headers);
  expect(before.headers).toHaveLength(51);
  expect(after.rows).toHaveLength(4);
  const sku=before.headers.indexOf('Variant SKU'),bySku=new Map(after.rows.map(row=>[row[sku],row]));
  expect(bySku.size).toBe(before.rows.length);
  const changes=before.rows.flatMap(row=>{
   const match=bySku.get(row[sku]);expect(match).toBeDefined();
   return row.flatMap((value,index)=>value===match![index]?[]:[[row[sku],before.headers[index],value,match![index]]]);
  });
  expect(changes).toEqual([['CE-TRIAL-001','Cost per item','10.00','9.25'],['CE-TRIAL-003','Cost per item','5.00','0.00']]);
 });
 it('rejects no-op, unknown SKU and a zero-baseline cost increase',async()=>{
  for(const input of ['SKU,Cost\nCE-TRIAL-001,10.00\n','SKU,Cost\nCE-TRIAL-999,1.00\n'])
   await expect(reviewStoreTrial({...req(),supplier:bytes(input)})).rejects.toThrow('GATE');
  await expect(reviewStoreTrial({...req(load('after.csv')),supplier:bytes('SKU,Cost\nCE-TRIAL-003,1.00\n')})).rejects.toThrow('GATE');
 });
 it('rejects stale approval, unrelated merchant identities and malformed shape',async()=>{
  await expect(prepareStoreTrial({...req(),approval:'stale'})).rejects.toThrow('GATE');
  const parsed=parseCSV(fixture);
  for(const mutate of [
   (rows:string[][])=>{rows[0][0]='URL handle'},
   (rows:string[][])=>{rows[2][0]='merchant-other'},
   (rows:string[][])=>{rows[2][8]='Shade'},
   (rows:string[][])=>{rows[2][9]='Red';rows[2][12]='S'},
   (rows:string[][])=>{rows[2][17]=''},
   (rows:string[][])=>{rows[1][10]='metaobject'},
   (rows:string[][])=>{rows[1][42]=''},
   (rows:string[][])=>{rows[1][1]='=BAD'},
   (rows:string[][])=>{rows[1][34]='true'},
  ]){
   const rows=structuredClone([parsed.headers,...parsed.rows]); mutate(rows);
   await expect(reviewStoreTrial(req(csv(rows,false)))).rejects.toThrow();
  }
 });
});
