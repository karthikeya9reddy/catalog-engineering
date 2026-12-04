import type {ReactNode} from 'react';
import Link from './DocumentLink';
import {ToolGlyph} from './ToolCover';
import type {PublicToolId} from './tool-presentation';

export function ChapterMarker({number,title,note}:{number:string;title:string;note:string}){
 return <div className="story-marker"><span><i aria-hidden="true"/><b>{number}</b> {title}</span><span>{note}</span></div>
}
function Stamp({ids,tone}:{ids:readonly PublicToolId[];tone:string}){
 return <span className="story-stamp" data-stamp-tone={tone} aria-hidden="true"><span className="story-stamp-film">{ids.map(id=><span className="story-stamp-frame" key={id}><ToolGlyph id={id}/></span>)}</span></span>
}
export function StoryIntro(){
 return <section className="story-chapter story-purpose" id="about" aria-labelledby="about-heading">
  <ChapterMarker number="01" title="The idea" note="What Catalog Engineering does"/>
  <div className="story-manifest" data-story-reveal>
   <h2 id="about-heading"><span>Know your files.</span> <Stamp ids={['csv-inspector','missing-data-detector','barcode-validator']} tone="blue"/> <span>Understand every change.</span> <Stamp ids={['catalog-comparison','supplier-price-comparator','schema-drift-comparator']} tone="mint"/> <span>Decide with evidence.</span> <Stamp ids={['shopify-csv-validator','variant-checker','catalog-quality-report']} tone="gold"/></h2>
   <p>Catalog Engineering is a collection of free, browser-based instruments for people working with product catalogs, supplier files and spreadsheets. Inspect the data before it becomes a decision.</p>
  </div>
  <div className="story-purpose-foot"><span>16 focused tools · One Engineering Studio</span><Link className="button story-light-action" href="/help/">Learn how it works <span aria-hidden="true">↗</span></Link></div>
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
