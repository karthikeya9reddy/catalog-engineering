import type { Metadata } from 'next';
import Link from '../components/DocumentLink';
import './style.css';
import './premium.css';
import './craft.css';
import './reference.css';
import './reference-next.css';
import './intelligence.css';
import './editorial.css';
import './field.css';
import './instrument-gallery.css';
import './scroll-scenes.css';
import './quiet-motion.css';
import './editorial-restraint.css';
import EditorialField from '../components/motion/EditorialField';
import MotionDirector from '../components/motion/MotionDirector';
import {siteUrl} from './seo';
export const metadata:Metadata={metadataBase:new URL(siteUrl),verification:process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?{google:process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION}:undefined,title:{default:'Catalog Engineering | Prepare catalog changes',template:'%s | Catalog Engineering'},description:'Free local catalog engineering and review tools.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><EditorialField/><a className="skip-link" href="#main-content">Skip to main content</a><MotionDirector/><header className="top"><Link className="brand" href="/"><span className="logo">CE</span> <span className="brand-name">Catalog Engineering</span></Link><nav aria-label="Main navigation"><Link href="/tools/">All tools</Link><Link href="/security/">Security</Link><Link href="/help/">How it works</Link><Link className="button small" href="/studio/">Open Studio</Link></nav></header><main id="main-content">{children}</main><footer><span>Catalog Engineering · V1 development build</span><div><Link href="/security/">Privacy &amp; security</Link> · <Link href="/legal/">Legal</Link> · <Link href="/help/">Help</Link></div></footer></body></html>}
