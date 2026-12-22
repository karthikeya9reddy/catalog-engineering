import { publicMetadata, siteName, siteUrl } from './seo';
import Link from '../components/DocumentLink';
import SignatureHero from '../components/motion/SignatureHero';
import WorkflowScene from '../components/motion/WorkflowScene';
import SchemaComparison from '../components/motion/SchemaComparison';
import SpecimenFlip from '../components/motion/SpecimenFlip';
import EditorialMotion from '../components/motion/EditorialMotion';
import InstrumentGallery from '../components/motion/InstrumentGallery';
import {toolPresentation,publicToolCount,type PublicToolId} from '../components/tool-presentation';
import {ToolGlyph} from '../components/ToolCover';
import StoryMotion from '../components/motion/StoryMotion';
import WorkflowStories from '../components/WorkflowStories';
import {ChapterMarker,StoryHeading,StoryIntro,StoryProcess} from '../components/HomeStory';
export const metadata = publicMetadata('/', 'Catalog Engineering | Free CSV, Excel & Shopify catalog tools', 'Inspect CSV and Excel product catalogs, validate Shopify CSV structure, find duplicate SKUs and compare supplier costs. Free, browser-local tools; no account.');
const shortcuts:[PublicToolId,string,string][]=[
 ['csv-inspector','Inspect a CSV','inspect'],
 ['shopify-csv-validator','Validate Shopify CSV','validate'],
 ['duplicate-sku-finder','Find duplicate SKUs','duplicate'],
 ['supplier-price-comparator','Compare supplier prices','compare']
];
const pillars=[
 ['Tools Hub','A better view of every file.','Inspect, validate, clean and compare CSV and XLSX files with '+(publicToolCount===16?'sixteen':'twenty')+' focused instruments.','/tools/',String(publicToolCount)],
 ['Engineering Studio','Make sense of supplier offers.','Reconcile offers against your baseline, understand changes and compare proposed costs without losing the original data.','/studio/','±'],
 ['Catalog Guard','Keep the final decision yours.','Review identity, policy and export blockers before approving the exact run for generic staging.','/studio/','✓']
];
function CapabilityArtwork({kind}:{kind:number}){
 const rows=kind===0?[['A-1001','CSV','✓'],['A-1002','XLSX','✓'],['A-1003','CSV','!']]:kind===1?[['A-1001','$20.00','$23.00'],['A-1002','$12.00','$11.40'],['A-1003','$8.00','$8.00']]:[['Identity','SKU','✓'],['Policy','Cost','!'],['Review','Staging','✓']];
 const labels=[['Inspect','Validate','Clean'],['Baseline','Supplier','Delta'],['Identity','Policy','Review']][kind];
 return <div className="capability-art" data-kind={kind}>
  <div className="capability-orbit"/><div className="capability-back-sheet">{kind===1&&<span>SUPPLIER OFFER / INCOMING</span>}</div>
  <div className="capability-sheet"><div className="capability-sheet-head"><span>{['Catalog.csv','Supplier offers','Review queue'][kind]}</span><span>•••</span></div><div className="capability-columns"><span>{kind===2?'Check':'SKU'}</span><span>{kind===1?'Current':'Field'}</span><span>{kind===1?'Proposed':'Status'}</span></div>{rows.map((row,i)=><div className="capability-row" key={row[0]} data-row={i}>{row.map((v,j)=><span key={j}>{v}</span>)}</div>)}<div className="capability-scan"/></div>
  <div className="capability-chip-stack">{labels.map((label,i)=><span key={label}><b>{'0'+(i+1)}</b>{label}</span>)}</div>
  <div className="capability-result"><span>{['File checks','Cost change','Policy review'][kind]}</span><strong>{['CSV / XLSX','+ $3.00','2 / 3'][kind]}</strong><div className="capability-bars">{kind===0?<><span>CSV</span><span>XLSX</span><span>✓</span></>:kind===1?<><span>20.00</span><span aria-hidden>→</span><span>23.00</span></>:<><span>✓</span><span>!</span><span>✓</span></>}</div></div>
 </div>;
}
const websiteIdentity = { '@context': 'https://schema.org', '@type': 'WebSite', name: siteName, url: siteUrl + '/' };
export default function Home(){return <div className="home-page">
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(websiteIdentity).replace(/</g,'\\u003c')}}/>
 <SignatureHero/>
 <EditorialMotion/>
 <StoryMotion/>
 <div className="home-content">
 <StoryIntro/>
 <section className="pillar-chapter story-chapter story-capabilities" id="pillars">
  <StoryHeading number="02" title="The toolkit" note="Three connected capabilities" heading={<>Make every update<br/><em>explainable.</em></>}><p>One tool for a quick check. A connected studio for the complex work. Choose how far you need to go, and keep the evidence at every step.</p></StoryHeading>
  <div className="premium-pillars">{pillars.map(([title,heading,desc,href,mark],i)=><Link className="pillar-card" href={href} key={title}>
   <div className={'pillar-illustration pillar-art-'+i} data-artwork={i} aria-hidden="true">{Array.from({length:6},(_,j)=><i key={j}/>)}<CapabilityArtwork kind={i}/><span className="pillar-mark">{mark}</span></div>
   <div className="pillar-copy"><span className="pillar-index">0{i+1} / {title}</span><h3>{heading}</h3><p>{desc}</p><span className="pillar-action">{title} <b aria-hidden="true">↗</b></span></div>
  </Link>)}</div></section>
 <section className="story-train-band"><div className="story-train-label"><ChapterMarker number="03" title="Start with a task" note="Four popular instruments"/></div>
 <section className="quick-start" aria-label="Popular catalog tools"><div className="quick-flight-stage"><h2 className="quick-train-title">Find your next <em>tool.</em></h2><div className="quick-grid">{shortcuts.map(([id,title,art])=><div className="quick-flight" key={id}><Link className="quick-card" data-tone={toolPresentation[id].tone} href={'/tools/'+id+'/'}><div className="quick-media" data-art={art}><div className="quick-photo" aria-hidden="true"/><ToolGlyph id={id} illustrated/></div><span className="quick-title"><strong>{title}</strong></span><span className="quick-arrow" aria-hidden="true"><b className="arrow-ne">↗</b></span></Link></div>)}<div className="quick-train-tail"><Link className="more-tools" href="/tools/"><span>More tools</span><span aria-hidden="true">↗</span></Link></div></div></div></section></section>
 <section className="story-chapter story-method" aria-labelledby="method-heading"><StoryHeading number="04" title="How it works" note="From source to reviewed staging" heading={<>A workflow built<br/><em>around evidence.</em></>} id="method-heading"><p>Five clear stages take source files from initial import to reviewed proposed changes, with evidence at every step.</p></StoryHeading><WorkflowScene/><StoryProcess/></section>
 <section className="story-chapter story-demonstrations" aria-labelledby="examples-heading"><StoryHeading number="05" title="See the difference" note="Interactive synthetic examples" heading={<>Small changes.<br/><em>Big consequences.</em></>} id="examples-heading"><p>A changed supplier cost or missing identifier can affect a whole catalog. These two interactive specimens show why comparison and structure checks matter. They use synthetic data, not your files.</p></StoryHeading><SpecimenFlip/><SchemaComparison/></section>
 <WorkflowStories workflow={process.env.NEXT_PUBLIC_CE_WORKFLOW==='true'}/>
 <div className="story-gallery-label"><ChapterMarker number="08" title="The instrument library" note={publicToolCount===16?"Explore all sixteen":"Explore all twenty"}/></div><InstrumentGallery/>
 </div></div>}
