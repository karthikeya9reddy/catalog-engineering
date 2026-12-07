/** BP21 exact observed profile and fresh source contract. No API calls. */
import {digest,fail,hash} from './data';
import {observedShopifyProfile,prepareObservedDraft,reviewObservedDraft} from './shopify-store-roundtrip';

import {SHOPIFY_ADAPTER_RELEASED} from './shopify-release-flag';
export {SHOPIFY_ADAPTER_RELEASED} from './shopify-release-flag';
const maxAge=30*60_000,limit=15_000_000;
export type ShopifyContext={store:string;currency:string;exportedAt:number;scope:'SELECTED_COMPLETE_PRODUCTS';productCount:number;completeGroups:boolean;verifiedNamespace:boolean};
export type ShopifyPreflightRequest={raw:ArrayBuffer;supplier:ArrayBuffer;context:ShopifyContext};
function snapshot(q:ShopifyPreflightRequest,now:number){
 const {store,currency,exportedAt,scope,productCount,completeGroups,verifiedNamespace}=q.context;
 const context={store,currency,exportedAt,scope,productCount,completeGroups,verifiedNamespace};
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*\.myshopify\.com$/.test(context.store)||context.store.length>253||!['USD','EUR','GBP','INR'].includes(context.currency)||context.scope!=='SELECTED_COMPLETE_PRODUCTS'||context.completeGroups!==true||context.verifiedNamespace!==true||!Number.isSafeInteger(context.productCount)||context.productCount<1||context.productCount>50000)fail('CONTEXT','Confirm exact target store, currency, complete product groups and supplier namespace');
 if(!Number.isSafeInteger(context.exportedAt)||context.exportedAt>now||now-context.exportedAt>maxAge)fail('FRESHNESS','Export a current baseline within the past 30 minutes');
 if(!(q.raw instanceof ArrayBuffer)||!(q.supplier instanceof ArrayBuffer)||q.raw.byteLength>limit||q.supplier.byteLength>limit)fail('FILE_LIMIT','Maximum 15,000,000 bytes per CSV');
 return {raw:q.raw.slice(0),supplier:q.supplier.slice(0),context};
}
async function review(q:ShopifyPreflightRequest){
 const r=await reviewObservedDraft({raw:q.raw,supplier:q.supplier,currency:q.context.currency});
 if(r.products!==q.context.productCount)fail('SCOPE','Confirmed product count disagrees with source');
 const approvalDigest=await digest({profile:observedShopifyProfile,source:r.baselineHash,run:r.result.digest,context:q.context});
 return {...r,approvalDigest,profile:observedShopifyProfile,context:q.context};
}
export async function reviewShopifyPreflight(q:ShopifyPreflightRequest,now=Date.now()){return review(snapshot(q,now));}
export async function prepareShopifyPreflight(q:ShopifyPreflightRequest&{approval:string;freshRaw:ArrayBuffer;confirmed:boolean},now=Date.now()){
 const input=snapshot(q,now),approval=q.approval,confirmed=q.confirmed;
 if(!(q.freshRaw instanceof ArrayBuffer)||q.freshRaw.byteLength>limit)fail('FILE_LIMIT','Fresh export is invalid or too large');
 const fresh=q.freshRaw.slice(0);
 if(confirmed!==true)fail('GATE','Explicit approval of this exact result required');
 const reviewed=await review(input);
 if(approval!==reviewed.approvalDigest)fail('GATE','Approval is stale or from a different context');
 if(await hash(fresh)!==reviewed.baselineHash)fail('FRESHNESS','Fresh Shopify export differs; review again');
 const result=await prepareObservedDraft({raw:input.raw,supplier:input.supplier,currency:input.context.currency,approval:reviewed.result.digest});
 return {content:result.content,manifest:{...result.manifest,kind:'SHOPIFY_PREFLIGHT_NOT_FOR_IMPORT' as const,context:input.context,approvalDigest:reviewed.approvalDigest}};
}

export type ShopifyImportRequest=Parameters<typeof prepareShopifyPreflight>[0]&{freshExportedAt:number;freshConfirmed:boolean};
export async function prepareShopifyImport(q:ShopifyImportRequest,now=Date.now()){
 if(!SHOPIFY_ADAPTER_RELEASED||process.env.NEXT_PUBLIC_CE_SHOPIFY_ADAPTER!=='true')fail('OPERATION','Shopify import release is disabled');
 const {freshExportedAt,freshConfirmed}=q;
 if(freshConfirmed!==true||!Number.isSafeInteger(freshExportedAt)||freshExportedAt<q.context.exportedAt||freshExportedAt>now||now-freshExportedAt>5*60_000)fail('FRESHNESS','Confirm an immediate re-export from the same store and scope within five minutes');
 const r=await prepareShopifyPreflight(q,now);
 return {content:r.content,manifest:{...r.manifest,kind:'SHOPIFY_COST_ONLY_IMPORT' as const,freshExportedAt,importDigest:await digest({approval:r.manifest.approvalDigest,output:r.manifest.outputDigest,freshExportedAt})}};
}
