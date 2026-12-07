import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {parseCSV,variants,type Table} from '../src/engine/data';
import {profileTable,knownIdentity} from '../src/engine/quality/profile';
import {inspectVariants} from '../src/engine/intelligence/variants';
import {prepareShopifyPreflight,reviewShopifyPreflight} from '../src/engine/shopify-release-preflight';
const load=(n:string)=>readFileSync(new URL('./fixtures/shopify-store-roundtrip/'+n,import.meta.url),'utf8');
const bytes=(s:string)=>new TextEncoder().encode(s).buffer;
const actual:Table={...parseCSV(load('identity-before.csv')),hash:'actual-qa-export'};
it('observed legacy plural Variant Barcodes are not silently ignored',()=>{
 const inspected=inspectVariants(actual);
 expect(inspected.issues).toContainEqual(expect.objectContaining({code:'INVALID_GTIN',row:2,evidence:'gtin:4006381333931'}));
 expect(inspected.graph.find(x=>x.sku==='CE-TRIAL-001')?.gtin).toBe('gtin:4006381333931');
});
it('conflicting simultaneous legacy barcode headings are explicitly unsupported',()=>{
 const input:Table={headers:[...actual.headers,'Variant Barcode'],rows:actual.rows.map(r=>[...r,'4006381333931']),hash:'ambiguous'};
 const inspected=inspectVariants(input);
 expect(inspected.supported).toBe(false);
 expect(inspected.issues).toContainEqual(expect.objectContaining({code:'UNSUPPORTED_LAYOUT'}));
});
it('variant checker rejects noncontiguous options rather than dropping the gap',()=>{
 const t:Table={...parseCSV('Handle,Title,Option1 Name,Option1 Value,Option2 Name,Option2 Value,Option3 Name,Option3 Value\na,A,Size,M,,,Color,Blue'),hash:'gap'};
 expect(()=>variants(t)).toThrow('OPTION');
});
it('replays exact costs from the actual first and second Shopify exports locally',async()=>{
 const raw=bytes(load('identity-before.csv')),now=Date.now(),q={raw,supplier:bytes('SKU,Cost\nCE-TRIAL-001,9.00\nCE-TRIAL-004,6.50\n'),context:{store:'qa-example.myshopify.com',currency:'INR',scope:'SELECTED_COMPLETE_PRODUCTS' as const,exportedAt:now-60000,productCount:3,completeGroups:true,verifiedNamespace:true}};
 const r=await reviewShopifyPreflight(q,now);
 const projected=await prepareShopifyPreflight({...q,approval:r.approvalDigest,confirmed:true,freshRaw:raw.slice(0)},now);
 const expected=parseCSV(load('identity-after.csv')),out=parseCSV(projected.content);
 const sku=expected.headers.indexOf('Variant SKU'),cost=expected.headers.indexOf('Cost per item'),oSku=out.headers.indexOf('Variant SKU'),oCost=out.headers.indexOf('Cost per item');
 expect(out.rows).toHaveLength(3);
 for(const row of out.rows){const after=expected.rows.find(x=>x[sku]===row[oSku]);expect(row[oCost]).toBe(after?.[cost]);}
 expect(projected.manifest.changedVariants).toBe(2);
});

it('recognizes the actual Shopify barcode column as protected text identity in Quality Studio',()=>{
 expect(knownIdentity('Variant Barcodes')).toBe(true);
 const report=profileTable(actual,[]);
 expect(report.columns.find(x=>x.columnRef==='Variant Barcodes')).toMatchObject({identity:true,typeCounts:{TEXT:3,DECIMAL:0,ISO_DATE:0,BOOLEAN:0}});
});
it('stresses observed Shopify file shape with 10,000 variants and 5,000 reviewed changes',async()=>{
 const {csv,readCSV}=await import('../src/engine/data');
 const {runTool}=await import('../src/engine/operations');
 const rows:string[][]=[],offers:string[][]=[];
 for(let i=0;i<2500;i++){
  for(const source of actual.rows){const row=source.slice();row[0]+='-'+i;row[17]+='-'+i;rows.push(row)}
  offers.push(['CE-TRIAL-001-'+i,'9.00'],['CE-TRIAL-004-'+i,'6.50']);
 }
 const raw=bytes(csv([actual.headers,...rows],false)),supplier=bytes(csv([['SKU','Cost'],...offers],false)),now=Date.now(),context={store:'qa-example.myshopify.com',currency:'INR',scope:'SELECTED_COMPLETE_PRODUCTS' as const,exportedAt:now-60000,productCount:7500,completeGroups:true,verifiedNamespace:true};
 const started=performance.now(),table=await readCSV(raw,',',true),parsed=performance.now();
 expect(table.rows).toHaveLength(10000);expect(table.headers).toHaveLength(51);
 const result=runTool({id:'csv-inspector',table,key:'',otherKey:'',columns:[],price:'',otherPrice:'',currency:'INR'});expect(result.summary).toBe('10000 records · 51 columns');
 const profile=profileTable(table,[]);expect(profile.totalRows).toBe(10000);expect(profile.columns.find(x=>x.columnRef==='Variant SKU')?.distinctCount).toBe(10000);
 const profiled=performance.now();
 const request={raw,supplier,context},review=await reviewShopifyPreflight(request,now);
 expect(review.result.counts.ready).toBe(5000);expect(review.products).toBe(7500);
 const reviewDone=performance.now(),projection=await prepareShopifyPreflight({...request,approval:review.approvalDigest,freshRaw:raw.slice(0),confirmed:true},now);
 const end=performance.now(),projected=parseCSV(projection.content);expect(projected.rows).toHaveLength(7500);expect(projection.manifest.changedVariants).toBe(5000);
 console.log('REAL_SHAPE_STRESS',JSON.stringify({rows:10000,columns:51,sourceBytes:raw.byteLength,offerBytes:supplier.byteLength,parseMs:Math.round(parsed-started),profileMs:Math.round(profiled-parsed),reviewMs:Math.round(reviewDone-profiled),projectionMs:Math.round(end-reviewDone),outputRows:projected.rows.length,changedVariants:5000}));
},60000);
