import type {ToolId} from '../engine/operations';
import type {IntelligenceId} from '../engine/intelligence/tools';
import {content} from '../engine/tool-content';
import {intelligenceContent} from '../engine/intelligence/content';

export type PublicToolId = ToolId | IntelligenceId;
export const publicToolContent = {...content,...intelligenceContent};
export const publicToolIds = Object.keys(publicToolContent) as PublicToolId[];
export const publicToolCount = publicToolIds.length;
export const toolCategories=['All tools','File preparation','Identity & variants','Data quality','Catalog comparison','Supplier costs & risk'] as const;
export type ToolCategory=Exclude<typeof toolCategories[number],'All tools'>;
export const categoryDescriptions:Record<ToolCategory,string>={
 'File preparation':'Open, convert and clean catalog files before working with them.',
 'Identity & variants':'Find duplicate identifiers and verify product and variant relationships.',
 'Data quality':'Find missing fields, invalid import records and catalog problems.',
 'Catalog comparison':'Compare catalog versions and detect structural changes.',
 'Supplier costs & risk':'Compare offers, identify conflicts and assess proposed cost increases.'
};
type Presentation={category:ToolCategory;tone:'violet'|'mint'|'coral'|'blue'|'amber';symbol:string;keywords:string};
export const toolPresentation:Record<PublicToolId,Presentation>={
 'csv-inspector':{category:'File preparation',tone:'violet',symbol:'≡',keywords:'spreadsheet structure columns rows count upload'},
 'shopify-csv-validator':{category:'Data quality',tone:'mint',symbol:'✓',keywords:'shopify ecommerce product import cost'},
 'duplicate-sku-finder':{category:'Identity & variants',tone:'coral',symbol:'≠',keywords:'duplicate product identity repeated SKU'},
 'barcode-validator':{category:'Identity & variants',tone:'blue',symbol:'▥',keywords:'gtin ean upc check digit'},
 'csv-cleaner':{category:'File preparation',tone:'amber',symbol:'⋮',keywords:'clean whitespace normalize text formatting'},
 'xlsx-to-csv':{category:'File preparation',tone:'blue',symbol:'⇌',keywords:'excel worksheet spreadsheet convert'},
 'catalog-comparison':{category:'Catalog comparison',tone:'violet',symbol:'◫',keywords:'diff changes added removed supplier'},
 'supplier-price-comparator':{category:'Supplier costs & risk',tone:'mint',symbol:'±',keywords:'cost price increase delta supplier'},
 'missing-data-detector':{category:'Data quality',tone:'amber',symbol:'◌',keywords:'blank empty missing required fields'},
 'variant-checker':{category:'Identity & variants',tone:'coral',symbol:'⋈',keywords:'option handle variation product tuple'},
 'schema-drift-comparator':{category:'Catalog comparison',tone:'violet',symbol:'↔',keywords:'header columns schema mapping rename type drift'},
 'product-identity-inspector':{category:'Identity & variants',tone:'mint',symbol:'◎',keywords:'SKU GTIN barcode identity match candidate title brand model'},
 'supplier-conflict-analyzer':{category:'Supplier costs & risk',tone:'coral',symbol:'≋',keywords:'supplier offers costs price quantity conflicts availability'},
 'cost-change-risk-scanner':{category:'Supplier costs & risk',tone:'blue',symbol:'△',keywords:'cost price risk percentage policy threshold increase absolute'},
 'variant-relationship-inspector':{category:'Identity & variants',tone:'amber',symbol:'⌘',keywords:'Shopify option handle duplicate tuple relationship variants'},
 'catalog-quality-report':{category:'Data quality',tone:'mint',symbol:'▤',keywords:'quality audit report required fields missing duplicate SKU barcode variants'}
};

// Stable public navigation values; never encode user-entered search or file data.
const categorySlugs:Record<(typeof toolCategories)[number],string>={
 'All tools':'all','File preparation':'files','Identity & variants':'identity','Data quality':'quality','Catalog comparison':'comparison','Supplier costs & risk':'costs'
};
export type DirectoryView='gallery'|'compact';
export function directoryFragment(category:(typeof toolCategories)[number],view:DirectoryView){
 return '#tools='+categorySlugs[category]+'&view='+view;
}
export function readDirectoryFragment(hash:string){
 const params=new URLSearchParams(hash.replace(/^#/,''));
 return {category:toolCategories.find(c=>categorySlugs[c]===params.get('tools'))??'All tools',view:params.get('view')==='compact'?'compact' as const:'gallery' as const};
}
export function categoryToolLink(id:PublicToolId){return '/tools/'+directoryFragment(toolPresentation[id].category,'compact')}

// Plain-language distinctions for the fast list; detailed gallery copy is unchanged.
export const toolTasks:Record<PublicToolId,string>={
 'csv-inspector':'See what is inside a CSV before choosing columns.',
 'shopify-csv-validator':'Check Shopify product CSV structure; not import approval.',
 'duplicate-sku-finder':'Find repeated or blank product codes in one file.',
 'barcode-validator':'Check numeric barcode lengths and check digits.',
 'csv-cleaner':'Remove extra spaces from selected nonidentity text fields.',
 'xlsx-to-csv':'Convert one supported Excel worksheet into a CSV.',
 'catalog-comparison':'Find changed, added or missing records between two catalogs.',
 'supplier-price-comparator':'Calculate cost differences between two files.',
 'missing-data-detector':'Find blanks in the required columns you choose.',
 'variant-checker':'Check simple product option tuples for missing or duplicate values.',
 'schema-drift-comparator':'Detect changed headers, field types and supplier schema declarations.',
 'product-identity-inspector':'Compare two files for exact identities and possible unmatched product candidates.',
 'supplier-conflict-analyzer':'Compare conflicting supplier offers without choosing one automatically.',
 'cost-change-risk-scanner':'Test proposed cost changes against your percentage or absolute limits.',
 'variant-relationship-inspector':'Diagnose variant relationships and conflicting Shopify-style option schemas.',
 'catalog-quality-report':'Run several quality checks together on one catalog.'
};
