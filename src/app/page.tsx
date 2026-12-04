import Link from '../components/DocumentLink';
import RevealSurface from '../components/motion/RevealSurface';
import WorkflowScene from '../components/motion/WorkflowScene';
import SchemaComparison from '../components/motion/SchemaComparison';
import SpecimenFlip from '../components/motion/SpecimenFlip';
import ChapterNav from '../components/motion/ChapterNav';
import InstrumentGallery from '../components/motion/InstrumentGallery';
import {publicToolCount,toolPresentation,type PublicToolId} from '../components/tool-presentation';
import {ToolGlyph} from '../components/ToolCover';
export const metadata={alternates:{canonical:'/'}};
const shortcuts:[PublicToolId,string][]=[
 ['csv-inspector','Inspect a CSV'],
 ['shopify-csv-validator','Validate Shopify CSV'],
 ['duplicate-sku-finder','Find duplicate SKUs'],
 ['supplier-price-comparator','Compare supplier prices']
];
const pillars=[['Tools Hub','Inspect and clean files.','/tools/'],['Engineering Studio','Reconcile supplier costs.','/studio/'],['Catalog Guard','Review before staging.','/studio/']];
export default function Home(){return <div className="home-page">
 <section className="premium-hero" aria-labelledby="home-title"><div className="hero-stage">
 <div className="hero-composition"><div className="hero-title-layout"><h1 id="home-title"><span className="hero-line">Catalog changes.</span><br/> <em className="hero-line">Without the guesswork.</em></h1><div className="hero-aside"><p>Inspect, compare and review catalog files.</p><div className="actions"><Link className="button" href="/studio/">Open Engineering Studio <span className="arrow-ne">↗</span></Link><Link className="text-link" href="/tools/">Browse free tools →</Link></div></div></div><div className="hero-instrument"><RevealSurface/><div className="instrument-caption">Sample data</div></div></div><div className="hero-footline"><span>Free · No account · No uploads</span></div></div>
 <div className="quick-start" aria-label="Popular catalog tasks"><div className="quick-start-head"><h2>Start with a tool</h2><Link className="text-link" href="/tools/">See all {publicToolCount} tools →</Link></div><div className="quick-grid">{shortcuts.map(([id,title])=><Link className="quick-card" data-tone={toolPresentation[id].tone} href={'/tools/'+id+'/'} key={id}><ToolGlyph id={id}/><span className="quick-title"><strong>{title}</strong></span><span className="quick-arrow" aria-hidden="true"><b className="arrow-ne">↗</b></span></Link>)}</div></div>

 </section>
 <ChapterNav/>

 <section className="pillar-chapter" id="pillars"><div className="chapter-heading"><h2>Make every update<br/><em>explainable.</em></h2></div><div className="premium-pillars">{pillars.map(([t,d,h],i)=><Link className="pillar-card" href={h} key={t}><div className={'pillar-illustration pillar-art-'+i} aria-hidden="true">{Array.from({length:6},(_,j)=><i key={j}/>)}</div><div className="pillar-copy"><h3>{t}</h3><span className="arrow-ne" aria-hidden="true">↗</span></div><p>{d}</p></Link>)}</div></section>
 <WorkflowScene/><SpecimenFlip/><SchemaComparison/><InstrumentGallery/>
 <section className="safety-chapter" id="release"><div className="chapter-label"><span>Safety first</span></div><h2>Review is the point.<br/><em>Not an afterthought.</em></h2><p>No automatic store writes. Shopify imports are disabled pending verification. Use sample data; staging files are not Shopify imports.</p><div className="actions"><Link className="button" href="/security/">Privacy &amp; security <span className="arrow-ne">↗</span></Link><Link className="text-link" href="/help/">Read the workflow →</Link></div></section></div>}
