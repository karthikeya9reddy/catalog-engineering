import {readFileSync} from 'node:fs';
import {describe,expect,it,vi} from 'vitest';
import {csv,parseCSV} from '../src/engine/data';
import {reviewShopifyPreflight,prepareShopifyPreflight,prepareShopifyImport,SHOPIFY_ADAPTER_RELEASED} from '../src/engine/shopify-release-preflight';
const fixture=readFileSync(new URL('./fixtures/shopify-store-roundtrip/export.csv',import.meta.url),'utf8');
const expected=readFileSync(new URL('./fixtures/shopify-store-roundtrip/expected.csv',import.meta.url),'utf8');
const bytes=(value:string)=>new TextEncoder().encode(value).buffer;
const now=Date.parse('2026-12-07T12:00:00Z');
const request=()=>({raw:bytes(fixture),supplier:bytes('SKU,Cost\nCE-TRIAL-001,9.25\nCE-TRIAL-002,12.50\nCE-TRIAL-003,0.00\n'),context:{store:'qa-example.myshopify.com',currency:'INR',exportedAt:now-60_000,scope:'SELECTED_COMPLETE_PRODUCTS' as const,productCount:3,completeGroups:true,verifiedNamespace:true}});
describe('Shopify release preflight, internal only',()=>{
 it('binds source and context to reviewed projection; verified profile is separately gated',async()=>{
  const q=request(),review=await reviewShopifyPreflight(q,now);
  const result=await prepareShopifyPreflight({...q,approval:review.approvalDigest,freshRaw:q.raw.slice(0),confirmed:true},now);
  expect(parseCSV(result.content)).toEqual(parseCSV(expected));
  expect(result.manifest).toMatchObject({kind:'SHOPIFY_PREFLIGHT_NOT_FOR_IMPORT',products:2,changedVariants:2,context:q.context});
  expect(SHOPIFY_ADAPTER_RELEASED).toBe(true);
 });
 it('invalidates changed context, approval, fresh export and incomplete scope',async()=>{
  const q=request(),review=await reviewShopifyPreflight(q,now);
  const approved={...q,approval:review.approvalDigest,freshRaw:q.raw.slice(0),confirmed:true};
  for(const changed of [{...approved,confirmed:false},{...approved,approval:'stale'},{...approved,freshRaw:bytes(fixture.replace('10.00','10.01'))},{...approved,context:{...q.context,store:'other.myshopify.com'}},{...approved,context:{...q.context,currency:'USD'}},{...approved,context:{...q.context,verifiedNamespace:false}},{...approved,context:{...q.context,completeGroups:false}},{...approved,context:{...q.context,productCount:2}}])await expect(prepareShopifyPreflight(changed,now)).rejects.toThrow();
  await expect(prepareShopifyPreflight(approved,now+31*60_000)).rejects.toThrow('FRESHNESS');
 });
 it('rejects unsupported source values, profile, and variant arrangements',async()=>{
  const data=parseCSV(fixture);for(const mutate of [
   (rows:string[][])=>{rows[1][46]='active'},(rows:string[][])=>{rows[1][35]='SEO override'},(rows:string[][])=>{rows[1][39]='https://example.invalid/other.jpg'},(rows:string[][])=>{rows[2][6]='unexpected tag'},(rows:string[][])=>{rows[1][22]=''},(rows:string[][])=>{rows[3][9]='Custom'},(rows:string[][])=>{rows[1][20]='continue'},(rows:string[][])=>{rows[1][31]='https://example.invalid/a';rows[1][32]='2'},(rows:string[][])=>{rows[1][14]='Material';rows[1][15]='Cotton';rows[2][15]='Cotton'},
  ]){const rows=structuredClone([data.headers,...data.rows]);mutate(rows);const q=request();await expect(reviewShopifyPreflight({...q,raw:bytes(csv(rows,false))},now)).rejects.toThrow();}
 });
 it('enforces byte bounds before copying or decoding and rejects incomplete two-variant groups',async()=>{
  const q=request(),big=new ArrayBuffer(15_000_001);
  await expect(reviewShopifyPreflight({...q,raw:big},now)).rejects.toThrow('FILE_LIMIT');
  const r=await reviewShopifyPreflight(q,now);await expect(prepareShopifyPreflight({...q,approval:r.approvalDigest,freshRaw:big,confirmed:true},now)).rejects.toThrow('FILE_LIMIT');
  const t=parseCSV(fixture);await expect(reviewShopifyPreflight({...q,raw:bytes(csv([t.headers,t.rows[0],...t.rows.slice(2)],false))},now)).rejects.toThrow('LAYOUT');
 });
 it('blocks the worker by default and returns only a manifest in an explicit QA build',async()=>{
  const scope:{onmessage?:(e:{data:unknown})=>Promise<void>;postMessage:ReturnType<typeof vi.fn>}={postMessage:vi.fn()};
  vi.stubGlobal('self',scope);vi.stubEnv('NEXT_PUBLIC_CE_SHOPIFY_PREFLIGHT','false');vi.stubEnv('NEXT_PUBLIC_CE_SHOPIFY_ADAPTER','false');
  try{await import('../src/engine/worker');const q=request();q.context.exportedAt=Date.now()-60000;const msg={requestId:'qa',runId:'qa',revision:1};
   await scope.onmessage!({data:{...msg,operation:'shopify-preflight-review',payload:q}});expect(scope.postMessage.mock.lastCall?.[0]).toMatchObject({type:'error',safeMessage:expect.stringContaining('disabled')});
   vi.stubEnv('NEXT_PUBLIC_CE_SHOPIFY_PREFLIGHT','true');
   await scope.onmessage!({data:{...msg,operation:'shopify-preflight-review',payload:q}});const result=scope.postMessage.mock.lastCall?.[0];expect(result.type).toBe('result');
   await scope.onmessage!({data:{...msg,operation:'shopify-preflight-verify',payload:{...q,approval:result.value.approvalDigest,freshRaw:q.raw.slice(0),confirmed:true}}});const verified=scope.postMessage.mock.lastCall?.[0];expect(verified).toMatchObject({type:'result',value:{kind:'SHOPIFY_PREFLIGHT_NOT_FOR_IMPORT',changedVariants:2}});expect(verified.value).not.toHaveProperty('content');
  }finally{vi.unstubAllGlobals();vi.unstubAllEnvs()}
 });
 it('requires explicit release enablement and fresh export confirmation for import output',async()=>{
  const q=request(),r=await reviewShopifyPreflight(q,now);const input={...q,approval:r.approvalDigest,confirmed:true,freshRaw:q.raw.slice(0),freshConfirmed:true,freshExportedAt:now};
  vi.stubEnv('NEXT_PUBLIC_CE_SHOPIFY_ADAPTER','false');try{await expect(prepareShopifyImport(input,now)).rejects.toThrow('disabled');vi.stubEnv('NEXT_PUBLIC_CE_SHOPIFY_ADAPTER','true');
   for(const change of [{freshConfirmed:false},{freshExportedAt:now-6*60000},{freshExportedAt:now+1000}])await expect(prepareShopifyImport({...input,...change},now)).rejects.toThrow('FRESHNESS');
   const result=await prepareShopifyImport(input,now);expect(result.manifest.kind).toBe('SHOPIFY_COST_ONLY_IMPORT');expect(parseCSV(result.content)).toEqual(parseCSV(expected));
  }finally{vi.unstubAllEnvs()}
 });
 it('records the second observed Shopify round trip with independent data and identity evidence',()=>{
  const load=(n:string)=>readFileSync(new URL('./fixtures/shopify-store-roundtrip/'+n,import.meta.url),'utf8');
  const b=parseCSV(load('identity-before.csv')),a=parseCSV(load('identity-after.csv'));expect(a.headers).toEqual(b.headers);expect(a.rows).toHaveLength(4);expect(b.headers).toHaveLength(51);
  const sku=b.headers.indexOf('Variant SKU'),bySku=new Map(a.rows.map(r=>[r[sku],r]));expect(bySku.size).toBe(4);
  const changes=b.rows.flatMap(r=>r.flatMap((v,i)=>v===bySku.get(r[sku])![i]?[]:[[r[sku],b.headers[i],v,bySku.get(r[sku])![i]]]));expect(changes).toEqual([['CE-TRIAL-001','Cost per item','9.25','9.00'],['CE-TRIAL-004','Cost per item','7.00','6.50']]);
  const identity=JSON.parse(load('identity-evidence.json'));expect(identity.after).toEqual(identity.before);expect(identity.before.shirt.variants).toHaveLength(2);expect(identity.before.shirt.media).toHaveLength(1);expect(identity.before.mug.variants).toHaveLength(1);expect(identity.before.mug.available).toBe(9);
 });
 it('rejects a nonexact supplier schema and invalid store/time',async()=>{
  const q=request();await expect(reviewShopifyPreflight({...q,supplier:bytes('SKU,Cost,Price\nCE-TRIAL-001,9.25,40\n')},now)).rejects.toThrow('SUPPLIER');
  await expect(reviewShopifyPreflight({...q,context:{...q.context,store:'https://qa-example.myshopify.com/path'}},now)).rejects.toThrow('CONTEXT');
  await expect(reviewShopifyPreflight({...q,context:{...q.context,exportedAt:now+1000}},now)).rejects.toThrow('FRESHNESS');
 });
});
