import Link from '../components/DocumentLink';
import ToolDirectory from '../components/ToolDirectory';
import {publicToolCount} from '../components/tool-presentation';
export const metadata={alternates:{canonical:'/'}};
const shortcuts=[
 ['violet','≡','Inspect a CSV','Check rows, columns and blanks.','/tools/csv-inspector/'],
 ['mint','✓','Validate Shopify CSV','Check product and variant structure.','/tools/shopify-csv-validator/'],
 ['coral','≠','Find duplicate SKUs','Spot repeated product identifiers.','/tools/duplicate-sku-finder/'],
 ['blue','±','Compare supplier prices','See exact cost differences.','/tools/supplier-price-comparator/']
];
const workflow=[
 ['01','Inspect your files','Check identifiers, missing data, and schema changes.','/tools/','Browse all tools'],
 ['02','Reconcile offers','Match supplier costs against your current catalog.','/studio/#import','Open Studio'],
 ['03','Review & guard','Apply explicit cost limits and review evidence before staging.','/studio/#guard','Open Catalog Guard']
];
export default function Home(){return <div className="home-page">
 <section className="desk-hero" aria-labelledby="home-title">
  <div className="home-intro"><p className="home-kicker"><span/> Free, local catalog engineering</p><h1 id="home-title">Catalog changes.<br/><em>Without the guesswork.</em></h1><p>Inspect files, compare supplier offers, and review catalog updates before they leave your workspace.</p><div className="actions"><Link className="button hero-action" href="/studio/">Open Engineering Studio <span aria-hidden="true">→</span></Link><a className="hero-secondary" href="#instruments">Find a tool ↓</a></div><div className="home-trust"><span>✓ No account</span><span>✓ No file upload</span><span>✓ Always free</span></div></div>
  <div className="home-tasks"><div className="home-tasks-heading"><h2>Start with a task</h2><span>{publicToolCount} tools available</span></div><div className="home-quick-grid">{shortcuts.map(([tone,symbol,title,description,href])=><Link className="quick-card" data-tone={tone} href={href} key={href}><span className="quick-symbol" aria-hidden="true">{symbol}</span><span><strong>{title}</strong><small>{description}</small></span><b aria-hidden="true" className="arrow-ne">→</b></Link>)}</div><Link className="all-tools-link" href="/tools/">See all {publicToolCount} tools →</Link></div>
 </section>
 <section id="pillars" className="home-workflow"><div className="home-section-heading"><h2 id="method">From source file to reviewed update.</h2><Link className="text-link" href="/help/">How it works →</Link></div><div className="workflow-grid">{workflow.map(([n,t,d,h,a])=><Link className="workflow-tile" key={n} href={h}><span className="workflow-number">{n}</span><h3>{t}</h3><p>{d}</p><span className="text-link">{a} <span aria-hidden="true">→</span></span></Link>)}</div></section>
 <section className="home-directory" id="instruments"><div className="home-section-heading"><div><p className="eyebrow">Your catalog toolkit</p><h2>Find the right tool.</h2></div><Link className="text-link" href="/tools/">Open Tools Hub →</Link></div><ToolDirectory/></section>
 <section className="home-safety" id="release"><div><p className="eyebrow">Release discipline</p><h2>Private by design. Reviewed by you.</h2><p>Files are processed on your device. Shopify import output remains disabled pending independent test-store verification. Generic staging files are not Shopify imports. Use synthetic data in this development preview.</p></div><Link className="button secondary" href="/security/">Privacy &amp; security →</Link></section>
 </div>}
