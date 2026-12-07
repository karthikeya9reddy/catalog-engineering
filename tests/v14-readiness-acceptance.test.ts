import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {readCSV,parseCSV,canonical,money,unsafeCell,type Table} from '../src/engine/data';
import {readXLSX} from '../src/engine/xlsx';
import {evaluateReadiness,sourceDigest,type ReadinessRequest} from '../src/engine/readiness/evaluate';
import {verifiedProjection} from '../src/engine/readiness/migration';
import {profile,blankMapping,emptyContext,type Selection} from '../src/engine/readiness/profiles';
import {exportPlan,importPlan} from '../src/engine/readiness/plans';
import {diagnosticCsv,readinessReport,importReadinessReport} from '../src/engine/readiness/report';
import {diagnoseShopify} from '../src/engine/shopify';
const table=(s:string):Table=>({...parseCSV(s),hash:'acceptance-fixture'});
const g=table(readFileSync('tests/fixtures/v14/google-sample.csv','utf8'));
const selection:Selection={id:'google',version:'1.0',context:{purpose:'online',country:'US',currency:'USD',language:'en'},mapping:Object.fromEntries(profile('google').fields.map(f=>[f.id,g.headers.includes(f.id)?g.headers.indexOf(f.id):null]))};
const q:ReadinessRequest={table:g,selections:[selection],excluded:[],revision:8,confirmed:true};
it('MBP02-AC01 / MBP15-AC02 shared parser retains exact money and identity at inherited maximum',async()=>{
 const bytes=new TextEncoder().encode('SKU,Price\n001,12.00\n1,12.00');
 expect(await readCSV(bytes.buffer)).toEqual(await readCSV(bytes.buffer,',',true));
 const a=await readCSV(bytes.buffer);expect(canonical(a.rows[0][0])).not.toBe(canonical(a.rows[1][0]));expect(money(a.rows[0][1])).toBe(1200n);
 const large=new TextEncoder().encode('SKU,Price\n'+Array.from({length:50000},(_,i)=>i+',1.00').join('\n'));
 expect((await readCSV(large.buffer,',',true)).rows.length).toBe(50000);
});
it('MBP03-AC03 / MBP06-AC04 / MBP08-AC04 / MBP09-AC02 missing conditional context and per-profile requiredness',async()=>{
 const woo:Selection={id:'woocommerce',version:'1.0',context:emptyContext,mapping:blankMapping('woocommerce')};
 const r=await evaluateReadiness({...q,selections:[{...selection,context:emptyContext,mapping:{...selection.mapping,availability:null}},woo]});
 expect(r.results.map(p=>p.status)).toEqual(['INCOMPLETE','INCOMPLETE']);
 expect(r.results[0].checks.find(c=>c.ruleId==='price-format')?.status).toBe('UNKNOWN');
 expect(r.results[0].checks.find(c=>c.ruleId==='availability-enum')?.status).toBe('UNKNOWN');
 expect(r.results[0].coverage.find(c=>c.field==='title')?.required).toBe(true);
 expect(r.results[1].coverage.find(c=>c.field==='sku')?.required).toBe(false);
 expect(r.results[0].external.length).toBeGreaterThan(0);
});
it('MBP04-AC01 exact Shopify source validator provides same issue references',async()=>{
 const t=table('Handle,Title,Option1 Name,Option1 Value,Variant SKU,Cost per item\nh,Cup,Title,Default Title,001,2.00\nh,Cup,Title,Default Title,001,2.00');
 const s:Selection={id:'shopify',version:'1.0',context:emptyContext,mapping:{handle:0,title:1,option_name:2,option_value:3,sku:4,cost:5}};
 const x=await evaluateReadiness({...q,table:t,selections:[s]});
 expect(x.results[0].checks.find(c=>c.ruleId==='existing-validator')?.rows).toEqual(diagnoseShopify(t).rows.map(r=>Number(r.row)));
});
it('MBP04-AC03 WooCommerce parent conflicts and missing external reference remain distinct',async()=>{
 const t=table(readFileSync('tests/fixtures/v14/woo-parent-conflict.csv','utf8'));
 const s:Selection={id:'woocommerce',version:'1.0',context:emptyContext,mapping:{store_id:0,type:1,sku:2,title:3,parent:4,retail_price:null}};
 const x=(await evaluateReadiness({...q,table:t,selections:[s]})).results[0];
 expect(x.checks.find(c=>c.ruleId==='sku-unique')?.rows).toEqual([2,8]);
 expect(x.checks.find(c=>c.ruleId==='parent-reference')?.rows).toEqual([4,5,6]);
 expect(x.checks.find(c=>c.ruleId==='parent-coverage')?.unknown).toBe(1);
});
it('MBP06-AC06 rejects arbitrary transform; MBP07-AC02 config-only bounded export',async()=>{
 const before=structuredClone(g);
 await expect(evaluateReadiness({...q,selections:[{...selection,transform:'trim'} as Selection]})).rejects.toThrow();
 expect(g).toEqual(before);
 const plan={schemaVersion:1,id:'p',revision:1,projectId:'local',description:'Mapping',sourceHeaderSignature:g.headers,selections:[selection],excluded:[]};
 const json=exportPlan(plan);expect(Object.keys(JSON.parse(json)).sort()).toEqual(Object.keys(plan).sort());expect(json).not.toContain(g.rows[0][1]);expect(json).not.toMatch(/sourceDigest|runDigest|approval|filename/);
 expect(importPlan(json,'local').revision).toBe(1);
 expect(()=>exportPlan({...plan,sourceHeaderSignature:Array.from({length:7},(_,i)=>i+'a'.repeat(65000))})).toThrow();
});
it('MBP11-AC04/05 verified projection binds all inputs and rejects native output',async()=>{
 const r=await evaluateReadiness(q);
 const clean={...q,table:{...g,rows:g.rows.slice(0,1)}};
 const checked=await evaluateReadiness(clean);
 const result=await verifiedProjection(clean,checked.runDigest,true);
 expect(parseCSV(result.data).headers.every(h=>h.startsWith('CE_ANALYSIS_'))).toBe(true);
 expect(result.manifest.sourceDigest).toBe(await sourceDigest(clean.table));
 await expect(verifiedProjection(clean,r.runDigest,true)).rejects.toThrow(/changed/);
 await expect(verifiedProjection({...clean,selections:[{...selection,mapping:{...selection.mapping,title:2}}]},checked.runDigest,true)).rejects.toThrow(/changed/);
 await expect(verifiedProjection({...clean,selections:[{...selection,context:emptyContext}]},checked.runDigest,true)).rejects.toThrow(/changed/);
 await expect(verifiedProjection({...clean,table:{...clean.table,numeric:[[0]]}},checked.runDigest,true)).rejects.toThrow(/changed/);
 await expect(verifiedProjection({...clean,selections:[{...selection,mapping:{...selection.mapping,Handle:0}}]},checked.runDigest,true)).rejects.toThrow();
});
it('MBP12-AC02/04 detail reports expose only safe bounded record positions and incomplete counts',async()=>{
 const r=await evaluateReadiness({...q,selections:[{...selection,context:emptyContext}]});
 const report=JSON.parse(readinessReport(r,r.revision,true));expect(report.profiles[0].status).toBe('INCOMPLETE');expect(report.coverage.rows).toBe(3);expect(report.profiles[0].checks.find((c:{ruleId:string})=>c.ruleId==='title-present').rows).toEqual([3]);
 const c=parseCSV(diagnosticCsv(r,r.revision,true));expect(c.rows.flat().some(unsafeCell)).toBe(false);expect(JSON.stringify(report)).not.toContain('javascript:');
});
it('MBP16-AC01 rejects malformed CSV/XLSX/JSON and over-limit input',async()=>{
 await expect(readCSV(new TextEncoder().encode('a,b\n"bad,1').buffer)).rejects.toThrow();
 await expect(readCSV(new ArrayBuffer(20*1024*1024+1),',',true)).rejects.toThrow();
 await expect(readXLSX(new ArrayBuffer(32),'Sheet1',true)).rejects.toThrow();
 expect(()=>importReadinessReport('{bad')).toThrow();
 expect(()=>importReadinessReport(' '.repeat(10*1024*1024+1))).toThrow();
});
import {ruleEvidence} from '../src/engine/readiness/profiles';
it('MBP03-AC01/04 only pinned reviewed rules are eligible; changed or unclear source is unverified',async()=>{
 const x=await evaluateReadiness(q);for(const c of x.results[0].checks){expect(c.evidence.url).toBe('https://support.google.com/merchants/answer/7052112');expect(c.evidence.date).toBe('2026-12-07');expect(c.evidence.section.length).toBeGreaterThan(0)}
 expect(ruleEvidence('google','price-format').reviewed).toBe(true);
 expect(ruleEvidence('google','price-format','2027-01-01.1').reviewed).toBe(false);
 expect(ruleEvidence('google','unsupported-rule').reviewed).toBe(false);
});
import {verifyReadinessSource} from '../src/engine/readiness/evaluate';
it('handoff integrity rejects altered data/metadata and malformed context before processing',async()=>{
 const d=await sourceDigest(g);expect(await verifyReadinessSource(g,d)).toBe(true);
 await expect(verifyReadinessSource({...g,rows:g.rows.map((r,i)=>i===0?['changed',...r.slice(1)]:r)},d)).rejects.toThrow(/changed/);
 await expect(verifyReadinessSource({...g,numeric:[[99]]},d)).rejects.toThrow(/metadata/);
 await expect(evaluateReadiness({...q,selections:[{...selection,context:{...selection.context,purpose:['online']} as unknown as Selection['context']}]})).rejects.toThrow(/context/);
 expect(ruleEvidence('google','constructor').reviewed).toBe(false);
});
it('profile evidence fixture coverage: literal group length, unknown stock meaning, Woo identity and unknown type',async()=>{
 const t={...g,headers:[...g.headers,'item_group_id'],rows:g.rows.map(r=>[...r,'g'.repeat(51)])};
 const r=(await evaluateReadiness({...q,table:t,selections:[{...selection,mapping:{...selection.mapping,item_group_id:7}}]})).results[0];expect(r.checks.find(c=>c.ruleId==='group-format')?.failed).toBe(3);
 const stock={...g,headers:g.headers.map(h=>h==='availability'?'stock':h)};expect((await evaluateReadiness({...q,table:stock})).results[0].checks.find(c=>c.ruleId==='availability-enum')?.status).toBe('UNKNOWN');
 const w=table('ID,Type,SKU,Name,Parent\n,extension-type,,,');const s:Selection={id:'woocommerce',version:'1.0',context:emptyContext,mapping:{store_id:0,type:1,sku:2,title:3,parent:4,retail_price:null}};
 const result=(await evaluateReadiness({...q,table:w,selections:[s]})).results[0];expect(result.checks.find(c=>c.ruleId==='known-type')?.rows).toEqual([2]);expect(result.checks.find(c=>c.ruleId==='name-present')?.rows).toEqual([2]);expect(result.checks.find(c=>c.ruleId==='identity-evidence')?.unknown).toBe(1);
});
