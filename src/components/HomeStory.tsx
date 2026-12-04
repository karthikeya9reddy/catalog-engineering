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
const questions=[
 ['Who is this for?',<>People preparing or maintaining product catalogs, checking supplier data, or reviewing spreadsheet changes. Start with a single free tool or open Studio for the full workflow.</>],
 ['Do my files leave my device?',<>Catalog data is processed locally in browser workers. There is no catalog upload endpoint, account or remote catalog database. Static hosting may log connection metadata. Read our <Link href="/security/">privacy and security guide</Link> for the details.</>],
 ['Which files can I use?',<>The public tools accept supported CSV and XLSX files up to 10 MiB and 25,000 records per file. Select the delimiter or exact visible worksheet name. Studio has its own limits and checks, explained in the <Link href="/help/">workflow guide</Link>.</>],
 ['Can I import the output directly into Shopify?',<>No. Shopify CSV validation is diagnostic. Studio exports generic staging and reports, not a verified Shopify import; the Shopify export adapter is disabled.</>],
 ['Can I try without using my own files?',<>Yes. Each tool has a synthetic example, and Studio includes a complete synthetic demo. The preview has not received independent security or privacy review, so use synthetic data until these gates are complete.</>],
 ['Is there an account or payment required?',<>No account or payment system is implemented. Local project settings and optional reviewed history can be saved on your device when you choose; they are not encrypted by this application.</>],
];
export function StoryTrust(){
 return <section className="story-chapter story-trust" id="trust" aria-labelledby="trust-heading">
  <StoryHeading number="06" title="Made for careful work" note="Privacy · limits · exports" heading={<>Your data.<br/><em>Your decision.</em></>} id="trust-heading">
   <p>The tools are designed to make changes understandable, not to hide the decisions behind automation. Files are processed in the browser; approval stays with you.</p>
   <Link className="button story-light-action" href="/security/">Privacy &amp; security <span aria-hidden="true">↗</span></Link>
  </StoryHeading>
  <div className="story-faq"><h3>Good to know.</h3><div className="story-questions">{questions.map(([q,a],i)=><details key={String(q)}><summary><span className="story-faq-no">{String(i+1).padStart(2,'0')}</span><span>{q}</span><span className="story-faq-plus" aria-hidden="true">+</span></summary><div className="story-answer">{a}</div></details>)}</div></div>
 </section>
}
