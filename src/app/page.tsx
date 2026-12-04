import Link from '../components/DocumentLink';
import SignatureHero from '../components/motion/SignatureHero';
import WorkflowScene from '../components/motion/WorkflowScene';
import SchemaComparison from '../components/motion/SchemaComparison';
import SpecimenFlip from '../components/motion/SpecimenFlip';
import EditorialMotion from '../components/motion/EditorialMotion';
import InstrumentGallery from '../components/motion/InstrumentGallery';
import {toolPresentation,type PublicToolId} from '../components/tool-presentation';
import {ToolGlyph} from '../components/ToolCover';
import StoryMotion from '../components/motion/StoryMotion';
import {ChapterMarker,StoryHeading,StoryIntro,StoryProcess} from '../components/HomeStory';
export const metadata={alternates:{canonical:'/'}};
const shortcuts:[PublicToolId,string,string][]=[
 ['csv-inspector','Inspect a CSV','inspect'],
 ['shopify-csv-validator','Validate Shopify CSV','validate'],
 ['duplicate-sku-finder','Find duplicate SKUs','duplicate'],
 ['supplier-price-comparator','Compare supplier prices','compare']
];
const pillars=[
 ['Tools Hub','A better view of every file.','Inspect, validate, clean and compare CSV and XLSX files with sixteen focused instruments.','/tools/','inspect','16'],
 ['Engineering Studio','Make sense of supplier offers.','Reconcile offers against your baseline, understand changes and compare proposed costs without losing the original data.','/studio/','workflow-compare','±'],
 ['Catalog Guard','Keep the final decision yours.','Review identity, policy and export blockers before approving the exact run for generic staging.','/studio/','workflow-review','✓']
];
export default function Home(){return <div className="home-page">
 <SignatureHero/>
 <EditorialMotion/>
 <StoryMotion/>
 <div className="home-content">
 <StoryIntro/>
 <section className="pillar-chapter story-chapter story-capabilities" id="pillars">
  <StoryHeading number="02" title="The toolkit" note="Three connected capabilities" heading={<>Make every update<br/><em>explainable.</em></>}><p>One tool for a quick check. A connected studio for the complex work. Choose how far you need to go, and keep the evidence at every step.</p></StoryHeading>
  <div className="premium-pillars">{pillars.map(([title,heading,desc,href,photo,mark],i)=><Link className="pillar-card" href={href} key={title}>
   <div className={'pillar-illustration pillar-art-'+i} data-photo={photo} aria-hidden="true">{Array.from({length:6},(_,j)=><i key={j}/>)}<span className="pillar-mark">{mark}</span></div>
   <div className="pillar-copy"><span className="pillar-index">0{i+1} / {title}</span><h3>{heading}</h3><p>{desc}</p><span className="pillar-action">{title} <b aria-hidden="true">↗</b></span></div>
  </Link>)}</div></section>
 <section className="story-train-band"><div className="story-train-label"><ChapterMarker number="03" title="Start with a task" note="Four popular instruments"/></div>
 <section className="quick-start" aria-label="Popular catalog tools"><div className="quick-flight-stage"><h2 className="quick-train-title">Find your next <em>tool.</em></h2><div className="quick-grid">{shortcuts.map(([id,title,art])=><div className="quick-flight" key={id}><Link className="quick-card" data-tone={toolPresentation[id].tone} href={'/tools/'+id+'/'}><div className="quick-media" data-art={art}><div className="quick-photo" aria-hidden="true"/><ToolGlyph id={id}/></div><span className="quick-title"><strong>{title}</strong></span><span className="quick-arrow" aria-hidden="true"><b className="arrow-ne">↗</b></span></Link></div>)}<div className="quick-train-tail"><Link className="more-tools" href="/tools/"><span>More tools</span><span aria-hidden="true">↗</span></Link></div></div></div></section></section>
 <section className="story-chapter story-method" aria-labelledby="method-heading"><StoryHeading number="04" title="How it works" note="From source to reviewed staging" heading={<>A workflow built<br/><em>around evidence.</em></>} id="method-heading"><p>Five clear stages take source files from initial import to reviewed proposed changes, with evidence at every step.</p></StoryHeading><WorkflowScene/><StoryProcess/></section>
 <section className="story-chapter story-demonstrations" aria-labelledby="examples-heading"><StoryHeading number="05" title="See the difference" note="Interactive synthetic examples" heading={<>Small changes.<br/><em>Big consequences.</em></>} id="examples-heading"><p>A changed supplier cost or missing identifier can affect a whole catalog. These two interactive specimens show why comparison and structure checks matter. They use synthetic data, not your files.</p></StoryHeading><SpecimenFlip/><SchemaComparison/></section>
 <div className="story-gallery-label"><ChapterMarker number="06" title="The instrument library" note="Explore all sixteen"/></div><InstrumentGallery/>
 </div></div>}
