import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from '../components/DocumentLink';
import NavigationDock from '../components/NavigationDock';
import EngineeredControls from '../components/motion/EngineeredControls';
import EditorialField from '../components/motion/EditorialField';
import MotionDirector from '../components/motion/MotionDirector';
import PageScrollbar from '../components/PageScrollbar';
import MomentumScroll from '../components/motion/MomentumScroll';
import { siteDescription, siteUrl, verification, previewBuild } from './seo';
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
import './graphite.css';
import './instrument-craft.css';
import './paper-ink.css';
import './signature.css';
import './editorial-motion.css';
import './tidal.css';
import './tool-train.css';
import './engineered-ui.css';
import './story-chapters.css';
import './reference-motion-rebuild.css';
import './illustrated-tool-worlds.css';
import './first-use-motion.css';
import './experience-rework.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...(previewBuild ? {robots:{index:false,follow:false}} : {}),
  verification,
  title: {
    default: 'Catalog Engineering | Prepare catalog changes',
    template: '%s | Catalog Engineering',
  },
  description: siteDescription,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-page-scrollbar="">
      <body>
        <noscript><style>{'html[data-page-scrollbar]{scrollbar-width:auto!important}html[data-page-scrollbar]::-webkit-scrollbar{display:initial!important}.page-scrollbar{display:none!important}'}</style></noscript>
        <EditorialField />
        <PageScrollbar />
        <MomentumScroll />
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <MotionDirector />
        <EngineeredControls />
        <NavigationDock />
        <main id="main-content">{children}</main>
        <footer>
          <span>Catalog Engineering · {process.env.NEXT_PUBLIC_CE_OPERATIONS==='true'&&process.env.NEXT_PUBLIC_CE_FILE_UTILITIES==='true'?'V1.6':process.env.NEXT_PUBLIC_CE_READINESS==='true'?'V1.4':process.env.NEXT_PUBLIC_CE_QUALITY==='true'?'V1.3':process.env.NEXT_PUBLIC_CE_WORKFLOW==='true'?'V1.2':'V1.1'}</span>
          <div>
            <Link href="/security/">Privacy &amp; security</Link> · <Link href="/legal/">Legal</Link> · <Link href="/help/">Help</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
