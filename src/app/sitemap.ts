import type { MetadataRoute } from 'next';
import { publicToolIds } from '../components/tool-presentation';
import { siteUrl } from './seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPaths = [
    '/',
    '/tools/',
    '/help/',
    '/learn/',
    '/security/',
    '/legal/',
    ...publicToolIds.map(id => `/tools/${id}/`),
  ];
  return publicPaths.map(path => ({ url: siteUrl + path }));
}
