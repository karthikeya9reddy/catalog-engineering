import Link from '../components/DocumentLink';
import RevealSurface from '../components/motion/RevealSurface';
import WorkflowScene from '../components/motion/WorkflowScene';
import CostComparison from '../components/motion/CostComparison';
import SpecimenFlip from '../components/motion/SpecimenFlip';
import ChapterNav from '../components/motion/ChapterNav';
import InstrumentGallery from '../components/motion/InstrumentGallery';
import {publicToolCount} from '../components/tool-presentation';
export const metadata={alternates:{canonical:'/'}};
const shortcuts=[
 ['violet','≡','Inspect a CSV','Check rows, columns and blanks.','/tools/csv-inspector/'],
 ['mint','✓','Validate Shopify CSV','Check product and variant structure.','/tools/shopify-csv-validator/'],
 ['coral','≠','Find duplicate SKUs','Spot repeated product identifiers.','/tools/duplicate-sku-finder/'],
 ['blue','±','Compare supplier prices','See exact cost differences.','/tools/supplier-price-comparator/']
];
const pillars=[['01','Tools Hub',`${publicToolCount} utilities for inspecting, validating and comparing files.`,'/tools/','Inspect'],['02','Engineering Studio','Map suppliers and reconcile proposed changes in one workspace.','/studio/','Reconcile'],['03','Catalog Guard','Review explicit policies, source evidence and release blockers.','/studio/','Guard']];
export default function Home(){return <div className="home-page">
 <section className="premium-hero" aria-labelledby="home-title"><div className="hero-stage"><div className="chapter-label"><span><i className="status-light"/> CATALOG OPERATIONS / LOCAL FIRST</span><span>CE.01 · V1 PREVIEW</span></div>
 <div className="hero-composition"><div className="hero-title-layout"><h1 id="home-title"><span className="hero-line">Catalog changes.</span><br/> <em className="hero-line">Without the guesswork.</em></h1><div className="hero-aside"><p>Inspect supplier files, reconcile exact product identities, and review proposed cost updates before they leave your workspace.</p><div className="actions"><Link className="button" href="/studio/">Open Engineering Studio <span className="arrow-ne">↗</span></Link><Link className="text-link" href="/tools/">Browse free tools →</Link></div></div></div><div className="hero-instrument"><div className="instrument-label"><span>LIVE EXAMPLE / SYNTHETIC DATA</span><span>01 — 05</span></div><RevealSurface/><div className="instrument-caption"><span>01 / Catalog field matrix</span><span>Move your pointer to explore</span></div></div></div><div className="hero-footline"><span>FREE TO USE · NO ACCOUNT · NO FILE UPLOAD ENDPOINT</span><a href="#pillars">Explore the workflow ↓</a></div></div>
 <div className="quick-start" aria-label="Popular catalog tasks"><div className="quick-start-head"><h2>What do you need to do?</h2><Link className="text-link" href="/tools/">See all {publicToolCount} tools →</Link></div><div className="quick-grid">{shortcuts.map(([tone,symbol,title,description,href])=><Link className="quick-card" data-tone={tone} href={href} key={href}><span className="quick-symbol" aria-hidden="true">{symbol}</span><span><strong>{title}</strong><small>{description}</small></span><b aria-hidden="true" className="arrow-ne">↗</b></Link>)}</div></div>

 </section>
 <ChapterNav/>
 <div className="chapter-trace" aria-hidden="true"><svg viewBox="0 0 1000 90" preserveAspectRatio="none"><path className="trace-track" d="M0 8 H166 Q206 8 206 43 Q206 78 251 78 H460 Q500 78 500 42 Q500 8 540 8 H749 Q794 8 794 43 Q794 78 839 78 H1000"/><path className="trace-draw" pathLength="1" d="M0 8 H166 Q206 8 206 43 Q206 78 251 78 H460 Q500 78 500 42 Q500 8 540 8 H749 Q794 8 794 43 Q794 78 839 78 H1000"/></svg><span>01 / SOURCE</span><span>02 / IDENTITY</span><span>03 / EVIDENCE</span></div>
 <section className="pillar-chapter" id="pillars"><div className="chapter-label"><span>01 / THE SYSTEM</span><span>THREE CONNECTED PILLARS</span></div><div className="chapter-heading"><h2>Make every update<br/><em>explainable.</em></h2><p>Inspect the data. Reconcile the differences. Review the evidence. All within your browser.</p></div><div className="premium-pillars">{pillars.map(([n,t,d,h,tag],i)=><Link className="pillar-card" href={h} key={n}><div className="pillar-top"><span>{n} / {tag.toUpperCase()}</span><span className="arrow-ne">↗</span></div><div className={'pillar-illustration pillar-art-'+i} aria-hidden="true">{Array.from({length:6},(_,j)=><i key={j}/>)}</div><h3>{t}</h3><p>{d}</p><span className="pillar-footer">OPEN WORKSPACE <b>→</b></span></Link>)}</div></section>
 <WorkflowScene/><SpecimenFlip/><CostComparison/><InstrumentGallery/>
 <section className="safety-chapter" id="release"><div className="chapter-label"><span>04 / RELEASE DISCIPLINE</span><span>NO AUTOMATIC STORE WRITES</span></div><h2>Review is the point.<br/><em>Not an afterthought.</em></h2><p>Shopify import output is disabled pending independent test-store verification. Generic staging files are not Shopify import files. This is a development build; use synthetic data until reviewed.</p><div className="actions"><Link className="button" href="/security/">Privacy &amp; security <span className="arrow-ne">↗</span></Link><Link className="text-link" href="/help/">Read the workflow →</Link></div></section></div>}
