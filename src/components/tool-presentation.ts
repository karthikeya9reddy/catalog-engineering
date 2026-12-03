import type {ToolId} from '../engine/operations';
export const toolCategories=['All tools','Inspect & validate','Clean & convert','Compare'] as const;
type Presentation={category:typeof toolCategories[number];tone:'violet'|'mint'|'coral'|'blue'|'amber';symbol:string;keywords:string};
export const toolPresentation:Record<ToolId,Presentation>={
 'csv-inspector':{category:'Inspect & validate',tone:'violet',symbol:'≡',keywords:'spreadsheet structure columns rows count upload'},
 'shopify-csv-validator':{category:'Inspect & validate',tone:'mint',symbol:'✓',keywords:'shopify ecommerce product import cost'},
 'duplicate-sku-finder':{category:'Inspect & validate',tone:'coral',symbol:'≠',keywords:'duplicate product identity repeated SKU'},
 'barcode-validator':{category:'Inspect & validate',tone:'blue',symbol:'▥',keywords:'gtin ean upc check digit'},
 'csv-cleaner':{category:'Clean & convert',tone:'amber',symbol:'⋮',keywords:'clean whitespace normalize text formatting'},
 'xlsx-to-csv':{category:'Clean & convert',tone:'blue',symbol:'⇌',keywords:'excel worksheet spreadsheet convert'},
 'catalog-comparison':{category:'Compare',tone:'violet',symbol:'◫',keywords:'diff changes added removed supplier'},
 'supplier-price-comparator':{category:'Compare',tone:'mint',symbol:'±',keywords:'cost price increase delta supplier'},
 'missing-data-detector':{category:'Inspect & validate',tone:'amber',symbol:'◌',keywords:'blank empty missing required fields'},
 'variant-checker':{category:'Inspect & validate',tone:'coral',symbol:'⋈',keywords:'option handle variation product tuple'}
};
