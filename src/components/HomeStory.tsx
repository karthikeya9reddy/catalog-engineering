import type {ReactNode} from 'react';
import Link from './DocumentLink';
import {ToolGlyph} from './ToolCover';
import {publicToolCount,type PublicToolId} from './tool-presentation';

export function ChapterMarker({number,title,note}:{number:string;title:string;note:string}){
 return <div className="story-marker"><span><i aria-hidden="true"/><b>{number}</b> {title}</span><span>{note}</span></div>
}
function Stamp({ids,tone}:{ids:readonly PublicToolId[];tone:string}){
 return <span className="story-stamp" data-stamp-tone={tone} aria-hidden="true"><span className="story-stamp-film">{ids.map(id=><span className="story-stamp-frame" key={id}><ToolGlyph id={id}/></span>)}</span></span>
}
export function StoryIntro(){
 return <section className="story-chapter story-purpose" id="about" aria-labelledby="about-heading">
  <ChapterMarker number="01" title="The idea" note="What Catalog Engineering does"/>
  <div className="story-transfer-stage"><div className="story-manifest" data-story-reveal>
   <h2 id="about-heading">Catalog Engineering <Stamp ids={['csv-inspector','missing-data-detector','csv-cleaner']} tone="violet"/> brings product data into focus <Stamp ids={['schema-drift-comparator','xlsx-to-csv','variant-checker']} tone="blue"/>. Find duplicates <span className="story-punctuation"><Stamp ids={['duplicate-sku-finder','product-identity-inspector','barcode-validator']} tone="lemon"/>,</span> compare costs <Stamp ids={['supplier-price-comparator','catalog-comparison','cost-change-risk-scanner']} tone="coral"/> and review changes <Stamp ids={['shopify-csv-validator','catalog-quality-report','variant-relationship-inspector']} tone="mint"/> before you export.</h2>
   <p>Free, browser-based tools for product catalogs and supplier files. No account, no catalog upload endpoint.</p>
  </div>
  <div className="story-timeline" aria-hidden="true"><div className="story-timeline-toolbar"><span>▶ &nbsp; CATALOG / WORKFLOW</span><span>00:05 &nbsp; / &nbsp; 00:05</span></div><div className="story-timeline-ruler">{['00','01','02','03','04','05'].map(t=><span key={t}>{t}</span>)}</div><div className="story-timeline-slots"><span className="story-timeline-slot"><Stamp ids={['csv-inspector','missing-data-detector','csv-cleaner']} tone="violet"/></span><span className="story-timeline-slot"><Stamp ids={['schema-drift-comparator','xlsx-to-csv','variant-checker']} tone="blue"/></span><span className="story-timeline-slot"><Stamp ids={['duplicate-sku-finder','product-identity-inspector','barcode-validator']} tone="lemon"/></span><span className="story-timeline-slot"><Stamp ids={['supplier-price-comparator','catalog-comparison','cost-change-risk-scanner']} tone="coral"/></span><span className="story-timeline-slot"><Stamp ids={['shopify-csv-validator','catalog-quality-report','variant-relationship-inspector']} tone="mint"/></span></div></div></div>
  <div className="story-purpose-foot"><span>{publicToolCount} focused tools · One Engineering Studio</span><Link className="button story-light-action" href="/help/">Learn how it works <span aria-hidden="true">↗</span></Link></div>
 </section>
}
export function StoryHeading({number,title,note,heading,children,id}:{number:string;title:string;note:string;heading:ReactNode;children:ReactNode;id?:string}){
 return <div className="story-chapter-head" data-story-reveal>
  <ChapterMarker number={number} title={title} note={note}/>
  <div className="story-split"><h2 id={id}>{heading}</h2><div className="story-explanation">{children}</div></div>
 </div>
}
const process=[
 ['01','Import','Start with a baseline and supplier CSV or XLSX. Check structure and confirm column mappings.'],
 ['02','Match','Connect offers to verified product identifiers. Review duplicates or unresolved matches rather than guessing.'],
 ['03','Compare','See proposed costs alongside current ones, and examine conflicts between supplier offers.'],
 ['04','Guard','Apply the selected policies and thresholds; resolve blockers and review warnings before approval.'],
 ['05','Review','Approve the exact run, then download generic staging and diagnostics. The staging file is not a Shopify import.'],
];
export function StoryProcess(){
 return <div className="story-process-ledger" aria-label="Five steps to a reviewed catalog update">
  {process.map(([n,title,copy])=><article key={n} data-story-reveal><span className="story-step-no">{n}</span><h3>{title}</h3><p>{copy}</p></article>)}
 </div>
}
