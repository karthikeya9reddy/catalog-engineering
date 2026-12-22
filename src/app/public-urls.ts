import { publicToolIds } from '../components/tool-presentation';
import { siteUrl } from './seo';

/** Public discovery only. Studio and local projects are never sitemap entries. */
export function publicUrls(): string[] {
  return [
    '/',
    '/tools/',
    '/help/',
    '/security/',
    '/legal/',
    ...publicToolIds.map(id => `/tools/${id}/`),
  ].map(path => siteUrl + path);
}
