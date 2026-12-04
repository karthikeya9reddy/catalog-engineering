import Link from './DocumentLink';
import {publicToolContent as content,toolPresentation,type PublicToolId} from './tool-presentation';

type Preview={input:string;output:string;headers:string[];rows:string[][];marked:number;caption:string;kind:string};
/** Original, synthetic instructional specimens; never reads a user's files. */
const previews:Record<PublicToolId,Preview>={
 'csv-inspector':{input:'CSV · table structure',output:'Inspect rows and columns',headers:['SKU','Name','Cost'],rows:[['001','Sample tee','20.00'],['002','Sample hat','15.00']],marked:0,caption:'See the shape of a catalog before changing it.',kind:'grid'},
 'shopify-csv-validator':{input:'CSV · product schema',output:'Review diagnostic issues',headers:['Handle','Option','Cost'],rows:[['shirt','M','20.00'],['shirt','L','15.00']],marked:1,caption:'Validation only. Shopify import output is disabled.',kind:'schema'},
 'duplicate-sku-finder':{input:'CSV · identity column',output:'Identify repeated keys',headers:['Row','SKU','Name'],rows:[['01','001','One'],['02','001','Two'],['03','002','Three']],marked:1,caption:'Leading zeroes remain part of the identifier.',kind:'duplicate'},
 'barcode-validator':{input:'CSV · barcode column',output:'Check the check digit',headers:['SKU','Barcode','Check'],rows:[['001','4006381333931','Valid'],['002','4006381333932','Invalid']],marked:1,caption:'Detect malformed GTINs without guessing identities.',kind:'barcode'},
 'csv-cleaner':{input:'CSV · selected text columns',output:'Review whitespace changes',headers:['SKU','Before','After'],rows:[['001',' Sample tee ','Sample tee'],['002',' Sample hat ','Sample hat']],marked:0,caption:'Only selected nonidentity columns are cleaned.',kind:'clean'},
 'xlsx-to-csv':{input:'XLSX · Sheet1',output:'Convert selected worksheet',headers:['Cell','A','B'],rows:[['01','SKU','Title'],['02','001','Product']],marked:1,caption:'Explicit sheet selection; formulas are not executed.',kind:'convert'},
 'catalog-comparison':{input:'Two CSV files · exact identity',output:'Compare matching records',headers:['SKU','Baseline','Offer'],rows:[['001','Blue tee','Green tee'],['002','Hat','—'],['003','—','Bag']],marked:0,caption:'Show added, missing and changed records separately.',kind:'diff'},
 'supplier-price-comparator':{input:'Two files · cost columns',output:'Review exact cost differences',headers:['SKU','Baseline','Offer'],rows:[['001','20.00','23.00'],['002','15.00','16.00']],marked:0,caption:'Compare decimal costs in one selected currency.',kind:'price'},
 'missing-data-detector':{input:'CSV · required columns',output:'Identify blank cells',headers:['Row','SKU','Description'],rows:[['01','001','Sample tee'],['02','002','—']],marked:1,caption:'Blank fields stay distinct from nonblank values.',kind:'missing'},
 'variant-checker':{input:'CSV · product and options',output:'Check variant tuples',headers:['Handle','Option','SKU'],rows:[['shirt','M','A001'],['shirt','L','A002']],marked:1,caption:'Inspect the relationship between products and variants.',kind:'variant'},
 'schema-drift-comparator':{input:'Two files · declared schemas',output:'Review header and type drift',headers:['Field','Before','After'],rows:[['SKU','Present','Present'],['Cost','Present','Renamed?'],['Stock','Missing','Added']],marked:1,caption:'Possible renames are advisory, never automatic mappings.',kind:'schema'},
 'product-identity-inspector':{input:'Two files · mapped identifiers',output:'Review match evidence',headers:['SKU','Evidence','Status'],rows:[['001','Exact GTIN','Exact'],['002','Similar title','Candidate']],marked:1,caption:'Title similarity is a suggestion, not an automatic match.',kind:'identity'},
 'supplier-conflict-analyzer':{input:'Two files · shared identity',output:'Separate conflicting offers',headers:['Supplier','Cost','Qty'],rows:[['A','22.00','10'],['B','24.00','20']],marked:1,caption:'Offers remain separate; quantity is not merchant inventory.',kind:'conflict'},
 'cost-change-risk-scanner':{input:'Two files · explicit threshold',output:'Check cost policy',headers:['Before','After','15% limit'],rows:[['20.00','23.00','Pass'],['20.00','23.01','Fail']],marked:1,caption:'Explicit policy diagnostics; no price or cost is changed.',kind:'risk'},
 'variant-relationship-inspector':{input:'CSV · handle and option tuples',output:'Inspect variant relationships',headers:['Handle','Option','Result'],rows:[['shirt','M','Unique'],['shirt','M','Duplicate']],marked:1,caption:'Duplicate tuples are flagged within the same product.',kind:'variant'},
 'catalog-quality-report':{input:'CSV/XLSX · mapped fields',output:'Review separate quality checks',headers:['Check','Checked','Issues'],rows:[['Required','3','1'],['SKU','3','0'],['Barcode','3','1']],marked:0,caption:'Separate check results, not a universal quality score.',kind:'quality'}
};
export default function ToolPreview({id,index,inline=false}:{id:PublicToolId;index:number;inline?:boolean}){
 const p=previews[id],meta=toolPresentation[id];
 return <aside className={inline?"inline-preview":"index-preview"} aria-label="Selected tool example" data-tone={meta.tone}>
 <div className="preview-top"><span>TOOL EXAMPLE / {String(index+1).padStart(2,'0')}</span><span className="preview-live"><i/>SYNTHETIC</span></div>
 <div key={id} className="preview-body" data-kind={p.kind}>
 <div className="preview-title"><span aria-hidden="true">{meta.symbol}</span><h2>{content[id].title}</h2></div>
 <div className="preview-flow"><span>{p.input}</span><b aria-hidden="true">↓</b><strong>{p.output}</strong></div>
 <div className="preview-art"><div className="preview-art-top"><span>Example records</span><span>{p.rows.length} rows</span></div><table><thead><tr>{p.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{p.rows.map((r,i)=><tr key={i} data-marked={i===p.marked}>{r.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table><div className="preview-art-bottom"><i/><span>Illustrative only · not a processing result</span></div></div>
 <p>{p.caption}</p></div><Link className="button preview-open" href={'/tools/'+id+'/'}>Open selected tool <span className="arrow-ne">→</span></Link><small>Free · no account · runs on your device</small>
 </aside>
}
