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
