import { publicUrls } from '../public-urls';

// Build-time static text sitemap: identical canonical URLs to the XML sitemap.
export const dynamic = 'force-static';
export function GET() {
  return new Response(publicUrls().join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
