import type { MetadataRoute } from 'next';
import { publicUrls } from './public-urls';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicUrls().map(url => ({ url }));
}
