import {SHOPIFY_ADAPTER_ENABLED} from '../engine/shopify-release-flag';
import Link from './DocumentLink';
import {ToolGlyph} from './ToolCover';
import {publicToolContent as content,toolPresentation,type PublicToolId} from './tool-presentation';

type Preview={headers:string[];rows:string[][];marked:number;caption:string;kind:string};
/** Original, synthetic instructional specimens; never reads a user's files. */
const previews:Record<PublicToolId,Preview>={
 "csv-merger":{"headers":["SKU","Title"],"rows":[["001","Sample tee"],["002","Sample hat"]],"marked":0,"caption":"Append two CSV files with exactly matching header sets. Preserve original row order and repeated identifiers.","kind":"convert"},
 "csv-splitter":{"headers":["SKU","Title"],"rows":[["001","Sample tee"],["002","Sample hat"]],"marked":0,"caption":"Split a CSV into bounded parts, optionally preserving contiguous groups.","kind":"convert"},
 "csv-column-mapper":{"headers":["SKU","Title"],"rows":[["001","Sample tee"],["002","Sample hat"]],"marked":0,"caption":"Explicitly rename and reorder columns without dropping data.","kind":"convert"},
 "csv-to-excel":{"headers":["SKU","Title"],"rows":[["001","Sample tee"],["002","Sample hat"]],"marked":0,"caption":"Convert one CSV to a text-only XLSX workbook with independent round-trip verification.","kind":"convert"},
 'csv-inspector':{headers:['SKU','Name','Cost'],rows:[['001','Sample tee','20.00'],['002','Sample hat','15.00']],marked:0,caption:'See the shape of a catalog before changing it.',kind:'grid'},
 'shopify-csv-validator':{headers:['Handle','Option','Cost'],rows:[['shirt','M','20.00'],['shirt','L','15.00']],marked:1,caption:SHOPIFY_ADAPTER_ENABLED?'Validation only. Use Studio for limited cost-only CSV export.':'Validation only. Shopify import output is disabled.',kind:'schema'},
 'duplicate-sku-finder':{headers:['Row','SKU','Name'],rows:[['01','001','One'],['02','001','Two'],['03','002','Three']],marked:1,caption:'Leading zeroes remain part of the identifier.',kind:'duplicate'},
 'barcode-validator':{headers:['SKU','Barcode','Check'],rows:[['001','4006381333931','Valid'],['002','4006381333932','Invalid']],marked:1,caption:'Detect malformed GTINs without guessing identities.',kind:'barcode'},
 'csv-cleaner':{headers:['SKU','Before','After'],rows:[['001',' Sample tee ','Sample tee'],['002',' Sample hat ','Sample hat']],marked:0,caption:'Only selected nonidentity columns are cleaned.',kind:'clean'},
 'xlsx-to-csv':{headers:['Cell','A','B'],rows:[['01','SKU','Title'],['02','001','Product']],marked:1,caption:'Explicit sheet selection; formulas are not executed.',kind:'convert'},
 'catalog-comparison':{headers:['SKU','Baseline','Offer'],rows:[['001','Blue tee','Green tee'],['002','Hat','—'],['003','—','Bag']],marked:0,caption:'Show added, missing and changed records separately.',kind:'diff'},
 'supplier-price-comparator':{headers:['SKU','Baseline','Offer'],rows:[['001','20.00','23.00'],['002','15.00','16.00']],marked:0,caption:'Compare decimal costs in one selected currency.',kind:'price'},
 'missing-data-detector':{headers:['Row','SKU','Description'],rows:[['01','001','Sample tee'],['02','002','—']],marked:1,caption:'Blank fields stay distinct from nonblank values.',kind:'missing'},
 'variant-checker':{headers:['Handle','Option','SKU'],rows:[['shirt','M','A001'],['shirt','L','A002']],marked:1,caption:'Inspect the relationship between products and variants.',kind:'variant'},
 'schema-drift-comparator':{headers:['Field','Before','After'],rows:[['SKU','Present','Present'],['Cost','Present','Renamed?'],['Stock','Missing','Added']],marked:1,caption:'Possible renames are advisory, never automatic mappings.',kind:'schema'},
 'product-identity-inspector':{headers:['SKU','Evidence','Status'],rows:[['001','Exact GTIN','Exact'],['002','Similar title','Candidate']],marked:1,caption:'Title similarity is a suggestion, not an automatic match.',kind:'identity'},
 'supplier-conflict-analyzer':{headers:['Supplier','Cost','Qty'],rows:[['A','22.00','10'],['B','24.00','20']],marked:1,caption:'Offers remain separate; quantity is not merchant inventory.',kind:'conflict'},
 'cost-change-risk-scanner':{headers:['Before','After','15% limit'],rows:[['20.00','23.00','Pass'],['20.00','23.01','Fail']],marked:1,caption:'Explicit policy diagnostics; no price or cost is changed.',kind:'risk'},
 'variant-relationship-inspector':{headers:['Handle','Option','Result'],rows:[['shirt','M','Unique'],['shirt','M','Duplicate']],marked:1,caption:'Duplicate tuples are flagged within the same product.',kind:'variant'},
 'catalog-quality-report':{headers:['Check','Checked','Issues'],rows:[['Required','3','1'],['SKU','3','0'],['Barcode','3','1']],marked:0,caption:'Separate check results, not a universal quality score.',kind:'quality'}
};
export default function ToolPreview({id}:{id:PublicToolId}){
 const p=previews[id],meta=toolPresentation[id];
 return <aside className="inline-preview" aria-label="Selected tool example" data-tone={meta.tone}>

 <div key={id} className="preview-body" data-kind={p.kind}>
 <div className="preview-title"><ToolGlyph id={id}/><h2>{content[id].title}</h2></div>

 <div className="preview-art"><div className="preview-art-top">Sample data</div><table><thead><tr>{p.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{p.rows.map((r,i)=><tr key={i} data-marked={i===p.marked}>{r.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
 <p>{p.caption}</p></div><Link className="button preview-open" href={'/tools/'+id+'/'}>Open selected tool <span className="arrow-ne">↗</span></Link>
 </aside>
}
