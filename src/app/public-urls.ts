import { publicToolRegistry } from '../components/tool-presentation';
import { siteUrl } from './seo';

/** Public discovery only. Studio and local projects are never sitemap entries. */
export function publicUrls(): string[] {
  return [
    '/',
    '/tools/',
    '/help/',
    '/security/',
    '/legal/',
    ...publicToolRegistry.map(tool => tool.route),
  ].map(path => siteUrl + path);
}
