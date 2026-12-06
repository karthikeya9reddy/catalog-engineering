import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from '../components/DocumentLink';
import NavigationDock from '../components/NavigationDock';
import EngineeredControls from '../components/motion/EngineeredControls';
import EditorialField from '../components/motion/EditorialField';
import MotionDirector from '../components/motion/MotionDirector';
import { siteDescription, siteName, siteUrl, verification } from './seo';
import './site.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification,
  title: {
    default: 'Catalog Engineering | Prepare catalog changes',
    template: '%s | Catalog Engineering',
  },
  description: siteDescription,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <EditorialField />
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <MotionDirector />
        <EngineeredControls />
        <NavigationDock />
        <main id="main-content">{children}</main>
        <footer>
          <span>{siteName} · V1 development build</span>
          <div>
            <Link href="/security/">Privacy &amp; security</Link> · <Link href="/legal/">Legal</Link> · <Link href="/help/">Help</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
