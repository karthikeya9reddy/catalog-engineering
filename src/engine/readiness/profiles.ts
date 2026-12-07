export const READINESS_ENABLED=process.env.NEXT_PUBLIC_CE_READINESS==='true';
export const evidenceVersion='2026-12-07.1';
export const profileIds=['shopify','woocommerce','google'] as const;
export type ProfileId=typeof profileIds[number];
export type Field={id:string;label:string;aliases:readonly string[];required:boolean};
const field=(id:string,label:string,aliases:string[],required=true):Field=>({id,label,aliases,required});
const googleFields=[field('id','Item ID',['id']),field('title','Product title',['title']),field('description','Description',['description']),field('link','Product page URL',['link']),field('image_link','Image URL',['image_link']),field('price','Retail price with currency',['price']),field('availability','Availability status',['availability']),field('item_group_id','Variant group ID',['item_group_id'],false)];
const wooFields=[field('sku','Merchant SKU',['SKU'],false),field('store_id','Store-local product ID',['ID'],false),field('type','Product type',['Type']),field('title','Product name',['Name']),field('parent','Parent reference',['Parent'],false),field('retail_price','Retail price',['Regular price'],false)];
const shopifyFields=[field('handle','Product handle',['URL handle','Handle']),field('title','Product title',['Title']),field('option_name','First option name',['Option1 name','Option1 Name']),field('option_value','First option value',['Option1 value','Option1 Value']),field('sku','Variant SKU',['SKU','Variant SKU']),field('cost','Cost per item',['Cost per item'])];
export const profiles={
 shopify:{profileId:'shopify',profileVersion:'1.0',sourceRevision:evidenceVersion,label:'Shopify product CSV',documentUrl:'https://help.shopify.com/en/manual/products/import-export/using-csv',section:'Overwriting product details using an import CSV file',scope:'Original current or legacy simple product CSV diagnostic subset only; no overwrite approval.',fields:shopifyFields,external:['Live handles and existing variant dependencies','Import behavior, store configuration and external app dependencies']},
 woocommerce:{profileId:'woocommerce',profileVersion:'1.0',sourceRevision:evidenceVersion,label:'WooCommerce core CSV',documentUrl:'https://woocommerce.com/document/product-csv-importer-exporter/',section:'Product CSV import schema',scope:'Documented core CSV columns; version-specific behavior and import eligibility are not verified.',fields:wooFields,external:['Installed core version and extensions','Existing store IDs, update behavior and variation eligibility']},
 google:{profileId:'google',profileVersion:'1.0',sourceRevision:evidenceVersion,label:'Google Merchant Center',documentUrl:'https://support.google.com/merchants/answer/7052112',section:'Basic product data; Price and availability',scope:'Standard online product data; literal basic fields and US/USD selected context. No external verification.',fields:googleFields,external:['Landing page, checkout and image quality','Policy, shipping, taxes, category and identifier obligations','Variant attributes, availability date and country-specific conditions']},
} as const;
export function profile(id:unknown){if(typeof id!=='string'||!profileIds.includes(id as ProfileId))throw Error('Unknown channel profile');return profiles[id as ProfileId]}
export type Context={purpose:'source'|'overwrite'|'online';country:string;currency:string;language:string};
export const emptyContext:Context={purpose:'source',country:'',currency:'',language:''};
export type Mapping=Record<string,number|null>;
export type Selection={id:ProfileId;version:string;context:Context;mapping:Mapping};
export function suggestions(id:ProfileId,headers:readonly string[]){return profile(id).fields.map(f=>{const matches=headers.flatMap((h,i)=>f.aliases.includes(h)?[i]:[]);return {field:f.id,matches,status:matches.length===1?'SUGGESTED':matches.length?'AMBIGUOUS':'UNMAPPED'}})}
export function blankMapping(id:ProfileId):Mapping{return Object.fromEntries(profile(id).fields.map(f=>[f.id,null]))}

/** The checked revision is pinned independently from the selectable profile.
 * A documentation change must be explicitly reviewed before a check is re-enabled. */
const checkedRevision='2026-12-07.1';
const ruleSections:Record<ProfileId,Record<string,string>>={
 google:{'id-present':'Basic product data — ID','title-present':'Basic product data — Title','description-present':'Basic product data — Description','id-unique':'Basic product data — ID','link-syntax':'Basic product data — Link','image_link-syntax':'Basic product data — Image link','availability-enum':'Price and availability — Availability','price-format':'Price and availability — Price','group-format':'Detailed product description — Item group ID'},
 woocommerce:{'known-type':'Product CSV import schema — Type','name-present':'Product CSV import schema — Name','sku-unique':'Product CSV import schema — SKU','store_id-unique':'Product CSV import schema — ID','identity-evidence':'Product CSV import schema — SKU and ID','parent-reference':'Product CSV import schema — Parent'},
 shopify:{'existing-validator':'Product CSV file format — columns and variant dependencies (inherited narrow validator)','overwrite-risk':'Overwriting product details using an import CSV file'},
};
export function ruleEvidence(id:ProfileId,ruleId:string,sourceRevision:string=profile(id).sourceRevision){
 const p=profile(id);const section=Object.hasOwn(ruleSections[id],ruleId)?ruleSections[id][ruleId]:undefined;return {url:p.documentUrl,section:section??p.section,date:'2026-12-07',scope:p.scope,reviewed:sourceRevision===checkedRevision&&!!section}
}
