/** Compare an existing static export with the candidate on the same browser.
 * Run from the repository with CATALOG_BASELINE_URL and the candidate preview running.
 * Maintenance releases should compare with the previous deployment before promotion.
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const baseline = process.env.CATALOG_BASELINE_URL;
const candidate = process.env.CATALOG_CANDIDATE_URL ?? 'http://127.0.0.1:4173';
if (!baseline) throw new Error('Set CATALOG_BASELINE_URL to the baseline static export.');
const xml = await (await fetch(candidate + '/sitemap.xml')).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(match => new URL(match[1]).pathname)
  .filter(path => !['/help/', '/learn/'].includes(path));
paths.push('/studio/');
const browser = await chromium.launch();
let checked = 0;
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const screenshot = async (url) => {
      await page.goto(url, { waitUntil: 'networkidle' });
      // The scrollbar palette is an intentional update; compare the underlying page.
      await page.addStyleTag({ content: ':root{--scroll-track:#f0eee6!important;--scroll-thumb:#807e72!important;--scroll-thumb-hover:#272722!important}' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        const images = [...document.images];
        // Force lazy imagery below the fold to load before full-page capture.
        for (const image of images) image.loading = 'eager';
        await Promise.all(images.map(image => image.decode().catch(() => {})));
      });
      return page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
    };
    for (const path of paths) {
      const previous = await screenshot(baseline + path);
      const current = await screenshot(candidate + path);
      assert(previous.equals(current), `Visual change at ${viewport.width}px: ${path}`);
      checked++;
    }
    await context.close();
  }
  console.log(`Visual parity: ${checked} exact screenshot comparisons passed.`);
} finally {
  await browser.close();
}
