import {readFileSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import {parseCSV,readCSV} from '../src/engine/data';
import {runStudio,type StudioInput} from '../src/engine/operations';
import {prepareShopifyCostTrial,assertShopifyByteLimit} from '../src/engine/shopify-cost-trial';

const fixture=(name:string)=>readFileSync(new URL('./fixtures/shopify-cost-trial/'+name,import.meta.url),'utf8');
const bytes=(s:string)=>new TextEncoder().encode(s).buffer;
async function setup(baseline=fixture('baseline.csv'),supplier=fixture('supplier.csv')){
 const raw=bytes(baseline);
 const input:StudioInput={
  baseline:{id:'trial-base',table:await readCSV(raw,',',true),mapping:{sku:'SKU',gtin:'',cost:'Cost per item',quantity:'',trusted:false}},
  suppliers:[{id:'trial-supplier',table:await readCSV(bytes(supplier)),mapping:{sku:'SKU',gtin:'',cost:'Cost',quantity:'',trusted:true}}],
  currency:'USD',thresholdBps:1500,multiplier:'1/1',offset:'0',choices:{},exclusions:{}
 };
 const approval={digest:(await runStudio(input)).digest,warnings:false};
 return {input,raw,approval};
}
describe('unpublished Shopify synthetic trial candidate',()=>{
 it('matches independent projection, retains whole affected product, excludes unrelated product and preserves unchanged costs',async()=>{
  const p=await setup(),r=await prepareShopifyCostTrial(p);
  expect(parseCSV(r.content)).toEqual(parseCSV(fixture('expected.csv')));
  expect(r.manifest).toMatchObject({kind:'SHOPIFY_COST_TRIAL_NOT_FOR_LIVE_IMPORT',changedVariants:2,variants:3,products:2,runDigest:p.approval.digest});
  expect(r.content).not.toMatch(/Inventory quantity|Description|Price|SKU|Status/);
 });
 it('rejects stale approval and tampered baseline',async()=>{
  const p=await setup();
  await expect(prepareShopifyCostTrial({...p,approval:{...p.approval,digest:'stale'}})).rejects.toThrow('GATE');
  p.input.baseline.table.rows[0][1]='Changed title';
  await expect(prepareShopifyCostTrial(p)).rejects.toThrow('BASELINE');
 });
 it.each([
  ['unrecognized header', (s:string)=>s.replace('Inventory quantity','Unknown')],
  ['legacy dialect', (s:string)=>s.replace('URL handle','Handle')],
  ['duplicate variant', (s:string)=>s.replace('Color,Blue,Size,M','Color,Red,Size,S')],
  ['missing option', (s:string)=>s.replace('Color,Red,Size,S','Color,Red,Size,')],
  ['missing first title', (s:string)=>s.replace('CE Trial Shirt,',' ,')],
  ['noncontiguous handle', (s:string)=>{const a=s.trimEnd().split('\n');return [a[0],a[1],a[3],a[2],a[4]].join('\n')+'\n'}],
  ['formula title', (s:string)=>s.replace('CE Trial Shirt','=BAD')],
  ['non-synthetic identity', (s:string)=>s.replace('ce-trial-shirt','real-shirt')],
  ['formula protected field', (s:string)=>s.replace('Trial description','=BAD')],
  ['missing cost', (s:string)=>s.replace('10.00,40.00',',40.00')],
  ['duplicate SKU', (s:string)=>s.replace('CE-TRIAL-002','CE-TRIAL-001')],
  ['inconsistent option names', (s:string)=>s.replace('Color,Blue,Size,M','Shade,Blue,Size,M')],
  ['extra image-like row', (s:string)=>s+'ce-trial-shirt,,,,,,,,,,,\n'],
 ] as const)('rejects %s',async(_label,mutate)=>{
  await expect((async()=>prepareShopifyCostTrial(await setup(mutate(fixture('baseline.csv')))))()).rejects.toThrow();
 });
 it('rejects no-op, zero-baseline increase, wrong mapping and unapproved warning',async()=>{
  const p=await setup(fixture('baseline.csv'),'SKU,Cost\nCE-TRIAL-001,10.00');
  await expect(prepareShopifyCostTrial(p)).rejects.toThrow('GATE');
  const q=await setup(fixture('baseline.csv').replace('10.00,40.00','0.00,40.00'),'SKU,Cost\nCE-TRIAL-001,1.00');
  await expect(prepareShopifyCostTrial(q)).rejects.toThrow('GATE');
  const r=await setup();r.input.baseline.mapping.cost='Price';
  await expect(prepareShopifyCostTrial(r)).rejects.toThrow('PROFILE');
  const w=await setup(fixture('baseline.csv'),fixture('supplier.csv')+'CE-TRIAL-999,1.00\n');
  w.input.exclusions[JSON.stringify(['trial-supplier',5])]='Outside scope';
  w.approval.digest=(await runStudio(w.input)).digest;
  await expect(prepareShopifyCostTrial(w)).rejects.toThrow('GATE');
  w.approval.warnings=true;
  await expect(prepareShopifyCostTrial(w)).resolves.toMatchObject({manifest:{changedVariants:2}});
 });
 it('uses exact decimal 15 MB ceiling, including multibyte UTF-8',()=>{
  expect(assertShopifyByteLimit('é'.repeat(7_500_000))).toBe(15_000_000);
  expect(()=>assertShopifyByteLimit('é'.repeat(7_500_000)+'a')).toThrow('FILE_LIMIT');
 });
});
