import {fileContent,fileToolIds,OPERATIONS_ENABLED,FILE_UTILITIES_ENABLED,type FileToolId} from '../engine/operations-review/file-content';
import type {ToolId} from '../engine/operations';
import type {IntelligenceId} from '../engine/intelligence/tools';
import {content} from '../engine/tool-content';
import {intelligenceContent} from '../engine/intelligence/content';
import {merchantGuidance} from './merchant-guidance';

/** Opt-in development build until O01–O08 and release gates are complete. */
export {OPERATIONS_ENABLED,FILE_UTILITIES_ENABLED};

export type PublicToolId = ToolId | IntelligenceId | FileToolId;
const allToolContent={...content,...intelligenceContent,...fileContent};
export const publicToolIds = [...Object.keys(content),...Object.keys(intelligenceContent),...(FILE_UTILITIES_ENABLED?fileToolIds:[])] as PublicToolId[];
export const publicToolCount = publicToolIds.length;
export const publicToolContent=Object.fromEntries(publicToolIds.map(id=>[id,allToolContent[id]])) as typeof allToolContent;
const legacyCategories=['All tools','File preparation','Identity & variants','Data quality','Catalog comparison','Supplier costs & risk'] as const;
export const operationsCategories=['All tools','Inspect & validate','File operations','Clean & prepare','Compare & investigate','Identity & relationships','Quality & reporting'] as const;
export const toolCategories=OPERATIONS_ENABLED?operationsCategories:legacyCategories;
type LegacyCategory=Exclude<typeof legacyCategories[number],'All tools'>;
type OperationsCategory=Exclude<typeof operationsCategories[number],'All tools'>;
export type ToolCategory=LegacyCategory|OperationsCategory;
export const categoryDescriptions:Record<ToolCategory,string>={
 'File preparation':'Open, convert and clean catalog files before working with them.',
 'Identity & variants':'Find duplicate identifiers and verify product and variant relationships.',
 'Data quality':'Find missing fields, invalid import records and catalog problems.',
 'Catalog comparison':'Compare catalog versions and detect structural changes.',
 'Supplier costs & risk':'Compare offers, identify conflicts and assess proposed cost increases.',
 'Inspect & validate':'Inspect source files, required fields and supported catalog structure.',
 'File operations':'Convert or organize tabular files without altering product values.',
 'Clean & prepare':'Review duplicate identifiers and prepare existing fields safely.',
 'Compare & investigate':'Compare catalogs, supplier costs, conflicts and schema changes.',
 'Identity & relationships':'Review exact identities and variant relationships.',
 'Quality & reporting':'Review separate quality checks and their evidence.'
};
type Presentation={category:ToolCategory;tone:'violet'|'mint'|'coral'|'blue'|'amber';symbol:string;keywords:string};
const legacyPresentation:Record<PublicToolId,Presentation>={
 "csv-merger":{"category":"File operations","tone":"mint","symbol":"▤","keywords":"merge append combine join files"},
 "csv-splitter":{"category":"File operations","tone":"blue","symbol":"▤","keywords":"split partition chunks group rows"},
 "csv-column-mapper":{"category":"Clean & prepare","tone":"amber","symbol":"▤","keywords":"map rename reorder columns header template"},
 "csv-to-excel":{"category":"File operations","tone":"violet","symbol":"▤","keywords":"excel xlsx spreadsheet convert workbook"},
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

// One primary category per tool in the active registry. Existing V1.4 display and
// hash fragments remain available in the flag-off rollback build.
const operationsCategory:Record<PublicToolId,OperationsCategory>={
 "csv-merger":"File operations",
 "csv-splitter":"File operations",
 "csv-column-mapper":"Clean & prepare",
 "csv-to-excel":"File operations",
 'csv-inspector':'Inspect & validate','shopify-csv-validator':'Inspect & validate',
 'barcode-validator':'Inspect & validate','missing-data-detector':'Inspect & validate',
 'xlsx-to-csv':'File operations',
 'csv-cleaner':'Clean & prepare','duplicate-sku-finder':'Clean & prepare',
 'catalog-comparison':'Compare & investigate','supplier-price-comparator':'Compare & investigate',
 'schema-drift-comparator':'Compare & investigate','supplier-conflict-analyzer':'Compare & investigate',
 'cost-change-risk-scanner':'Compare & investigate',
 'variant-checker':'Identity & relationships','product-identity-inspector':'Identity & relationships',
 'variant-relationship-inspector':'Identity & relationships','catalog-quality-report':'Quality & reporting'
};
export const toolPresentation:Record<PublicToolId,Presentation>=Object.fromEntries(
 publicToolIds.map(id=>[id,{...legacyPresentation[id],category:OPERATIONS_ENABLED?operationsCategory[id]:legacyPresentation[id].category}])
) as Record<PublicToolId,Presentation>;

// Stable public navigation values; never encode user-entered search or file data.
type DirectoryCategory=ToolCategory|'All tools';
const categorySlugs:Record<DirectoryCategory,string>={
 'All tools':'all','File preparation':'files','Identity & variants':'identity','Data quality':'quality','Catalog comparison':'comparison','Supplier costs & risk':'costs',
 'Inspect & validate':'ops-inspect','File operations':'ops-files','Clean & prepare':'ops-clean',
 'Compare & investigate':'ops-compare','Identity & relationships':'ops-identity','Quality & reporting':'ops-quality'
};
export type DirectoryView='gallery'|'compact';
export function directoryFragment(category:DirectoryCategory,view:DirectoryView){
 return '#tools='+categorySlugs[category]+'&view='+view;
}
export function readDirectoryFragment(hash:string){
 const params=new URLSearchParams(hash.replace(/^#/,''));
 // Legacy group bookmarks fall back to the full directory when the new grouping splits them.
 return {category:([...toolCategories] as DirectoryCategory[]).find(c=>categorySlugs[c]===params.get('tools'))??'All tools',view:params.get('view')==='gallery'?'gallery' as const:'compact' as const};
}
export function categoryToolLink(id:PublicToolId){return '/tools/'+directoryFragment(toolPresentation[id].category,'compact')}

// Plain-language distinctions for the fast list; detailed gallery copy is unchanged.
const allTasks:Record<PublicToolId,string>={
 "csv-merger":"Append two CSV files with exactly matching header sets. Preserve original row order and repeated identifiers.",
 "csv-splitter":"Split a CSV into bounded parts, optionally preserving contiguous groups.",
 "csv-column-mapper":"Explicitly rename and reorder columns without dropping data.",
 "csv-to-excel":"Convert one CSV to a text-only XLSX workbook with independent round-trip verification.",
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

export const toolTasks=Object.fromEntries(publicToolIds.map(id=>[id,allTasks[id]])) as Record<PublicToolId,string>;

export type ToolDescriptor={toolId:PublicToolId;route:string;title:string;primaryCategory:ToolCategory;aliases:string[];summary:string;formats:readonly ('CSV'|'XLSX')[];handoffCapability:'none'|'inspector-review'};
export const publicToolRegistry:readonly ToolDescriptor[]=publicToolIds.map(id=>({
 toolId:id,route:'/tools/'+id+'/',title:publicToolContent[id].title,primaryCategory:toolPresentation[id].category,
 aliases:toolPresentation[id].keywords.split(' '),summary:toolTasks[id],
 formats:fileToolIds.includes(id as FileToolId)?['CSV']:id==='xlsx-to-csv'?['XLSX']:id==='variant-relationship-inspector'?['CSV']:['CSV','XLSX'],
 // A review handoff is only advertised after an eligible, revision-bound result exists.
 handoffCapability:OPERATIONS_ENABLED&&id==='csv-inspector'?'inspector-review':'none'
}));
export function validateToolRegistry(entries:readonly ToolDescriptor[],expectedIds:readonly PublicToolId[]){
 const ids=new Set(entries.map(t=>t.toolId)),routes=new Set(entries.map(t=>t.route));
 if(entries.length!==expectedIds.length||ids.size!==entries.length||routes.size!==entries.length||expectedIds.some(id=>!ids.has(id)))throw Error('Duplicate or missing public tool entry');
 for(const t of entries)if(t.route!=='/tools/'+t.toolId+'/'||!toolCategories.some(c=>c===t.primaryCategory)||!t.title.trim()||!t.summary.trim()||!t.formats.length)throw Error('Invalid public tool descriptor');
}
validateToolRegistry(publicToolRegistry,publicToolIds);
const normalize=(value:string)=>value.trim().toLowerCase().replace(/\s+/g,' ');
const stable=(a:string,b:string)=>a<b?-1:a>b?1:0;
/** Deterministic local search; no user query is persisted or transmitted. */
export function searchPublicTools(query:string):PublicToolId[]{
 const normalized=normalize(query),terms=normalized.split(' ').filter(Boolean);
 if(!terms.length)return [...publicToolIds];
 const exact=publicToolRegistry.find(tool=>normalize(tool.title)===normalized);
 if(exact)return [exact.toolId];
 const matches=publicToolRegistry.flatMap(t=>{
  const title=normalize(t.title),purpose=normalize([t.title,t.summary,t.primaryCategory,t.aliases.join(' '),t.formats.join(' '),merchantGuidance[t.toolId].goal,publicToolContent[t.toolId].description].join(' '));
  const rank=terms.every(q=>title.includes(q))?1:terms.every(q=>purpose.includes(q))?2:3;
  return rank===3?[]:[{t,rank}];
 });
 return matches.sort((a,b)=>a.rank-b.rank||stable(a.t.primaryCategory,b.t.primaryCategory)||stable(a.t.title,b.t.title)).map(m=>m.t.toolId);
}
