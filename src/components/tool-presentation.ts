import type {ToolId} from '../engine/operations';
import type {IntelligenceId} from '../engine/intelligence/tools';
import {content} from '../engine/tool-content';
import {intelligenceContent} from '../engine/intelligence/content';

export type PublicToolId = ToolId | IntelligenceId;
export const publicToolContent = {...content,...intelligenceContent};
export const publicToolIds = Object.keys(publicToolContent) as PublicToolId[];
export const publicToolCount = publicToolIds.length;
export const toolCategories=['All tools','Inspect & validate','Clean & convert','Compare'] as const;
type Presentation={category:typeof toolCategories[number];tone:'violet'|'mint'|'coral'|'blue'|'amber';symbol:string;keywords:string};
export const toolPresentation:Record<PublicToolId,Presentation>={
 'csv-inspector':{category:'Inspect & validate',tone:'violet',symbol:'≡',keywords:'spreadsheet structure columns rows count upload'},
 'shopify-csv-validator':{category:'Inspect & validate',tone:'mint',symbol:'✓',keywords:'shopify ecommerce product import cost'},
 'duplicate-sku-finder':{category:'Inspect & validate',tone:'coral',symbol:'≠',keywords:'duplicate product identity repeated SKU'},
 'barcode-validator':{category:'Inspect & validate',tone:'blue',symbol:'▥',keywords:'gtin ean upc check digit'},
 'csv-cleaner':{category:'Clean & convert',tone:'amber',symbol:'⋮',keywords:'clean whitespace normalize text formatting'},
 'xlsx-to-csv':{category:'Clean & convert',tone:'blue',symbol:'⇌',keywords:'excel worksheet spreadsheet convert'},
 'catalog-comparison':{category:'Compare',tone:'violet',symbol:'◫',keywords:'diff changes added removed supplier'},
 'supplier-price-comparator':{category:'Compare',tone:'mint',symbol:'±',keywords:'cost price increase delta supplier'},
 'missing-data-detector':{category:'Inspect & validate',tone:'amber',symbol:'◌',keywords:'blank empty missing required fields'},
 'variant-checker':{category:'Inspect & validate',tone:'coral',symbol:'⋈',keywords:'option handle variation product tuple'},
 'schema-drift-comparator':{category:'Compare',tone:'violet',symbol:'↔',keywords:'header columns schema mapping rename type drift'},
 'product-identity-inspector':{category:'Inspect & validate',tone:'mint',symbol:'◎',keywords:'SKU GTIN barcode identity match candidate title brand model'},
 'supplier-conflict-analyzer':{category:'Compare',tone:'coral',symbol:'≋',keywords:'supplier offers costs price quantity conflicts availability'},
 'cost-change-risk-scanner':{category:'Compare',tone:'blue',symbol:'△',keywords:'cost price risk percentage policy threshold increase absolute'},
 'variant-relationship-inspector':{category:'Inspect & validate',tone:'amber',symbol:'⌘',keywords:'Shopify option handle duplicate tuple relationship variants'},
 'catalog-quality-report':{category:'Inspect & validate',tone:'mint',symbol:'▤',keywords:'quality audit report required fields missing duplicate SKU barcode variants'}
};
