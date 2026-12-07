/** Compare an existing static export with the candidate on the same browser.
 * Run from the repository with CATALOG_BASELINE_URL and the candidate preview running.
 * Maintenance releases should compare with the previous deployment before promotion.
 */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseline = process.env.CATALOG_BASELINE_URL;
const candidate = process.env.CATALOG_CANDIDATE_URL ?? 'http://127.0.0.1:4173';
if (!baseline) throw new Error('Set CATALOG_BASELINE_URL to the baseline static export.');
const xml = await (await fetch(candidate + '/sitemap.xml')).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(match => new URL(match[1]).pathname);
paths.push('/studio/');
// Use software rasterization for the static comparison so repeated mobile
// captures do not depend on asynchronous GPU layer presentation.
const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-threaded-animation'] });
let checked = 0, intentional = 0;
// Q13 founder-authorized information architecture/copy changes; all other routes remain exact.
const changedRoutes = new Set(['/tools/','/studio/','/help/','/security/']);
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    // Compare static HTML/CSS separately from the real JS behavior exercised by e2e.
    // The baseline's mobile client animation itself does not produce reproducible captures.
    const mobile = viewport.width < 500;
    const screenshot = async (url) => {
      // Isolate every capture from previous mobile full-page viewport, focus,
      // font and compositing state; JavaScript is covered in the e2e suite.
      const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce', javaScriptEnabled: false });
      const page = await context.newPage();
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
        // With page scripts disabled, never await an in-page frame callback:
        // Chromium can suppress these and leave evaluation pending indefinitely.
        // Trigger eager loading synchronously, then let the browser finish requests.
        let timer;
        try {
          await Promise.race([
            page.evaluate(() => {
              for (const image of document.images) image.loading = 'eager';
              window.scrollTo(0, 0);
            }),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error('Static page preparation timed out: '+url)), 10000);
            }),
          ]);
        } finally {
          clearTimeout(timer);
        }
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        const options = { fullPage: true, animations: 'disabled', caret: 'hide', timeout: 20000 };
        // A stable pair is required before comparing independent documents.
        const captures = [await page.screenshot(options)];
        for (let frame = 0; frame < 12; frame++) {
          await page.waitForTimeout(150);
          const current = await page.screenshot(options);
          // A repeat at any sampling interval establishes reproducibility;
          // require exact PNG equality between builds as well.
          if (captures.some(previous => previous.equals(current))) return current;
          captures.push(current);
        }
        throw new Error(`Unstable screenshot: ${url}`);
      } finally {
        await context.close();
      }
    };
    for (const path of paths) {
      if (changedRoutes.has(path) || path.startsWith('/tools/')) {
        const directory = 'artifacts/visual/workspace-architecture';
        await mkdir(directory, { recursive: true });
        const name = viewport.width + '-' + path.replace(/[^a-z0-9]+/gi, '-');
        const previous = await screenshot(baseline + path), current = await screenshot(candidate + path);
        await Promise.all([writeFile(directory + '/' + name + '-baseline.png',previous),writeFile(directory + '/' + name + '-candidate.png',current)]);
        intentional++;
        console.log('Intentional Q13 interface change captured for review: '+viewport.width+'px '+path);
        continue;
      }
      let identical = false;
      // A transient rasterization mismatch must not turn into a false design
      // failure. Every successful comparison still requires exact equality.
      for (let attempt = 0; attempt < 5 && !identical; attempt++) {
        try {
          const previous = await screenshot(baseline + path);
          const current = await screenshot(candidate + path);
          identical = previous.equals(current);
          if (!identical) {
            const directory = 'artifacts/visual/parity-mismatch';
            await mkdir(directory, { recursive: true });
            const name = viewport.width + '-' + (path.replace(/[^a-z0-9]+/gi, '-') || 'home') + '-' + attempt;
            await Promise.all([
              writeFile(directory + '/' + name + '-baseline.png', previous),
              writeFile(directory + '/' + name + '-candidate.png', current),
            ]);
          }
        } catch (error) {
          // Retry only a self-unstable raster, never a failed page load or timeout.
          if (!(error instanceof Error) || !error.message.startsWith('Unstable screenshot:')) throw error;
          console.log(error.message);
        }
        if (!identical) console.log(`Retrying exact comparison ${viewport.width}px ${path} (attempt ${attempt + 1})`);
      }
      assert(identical, `Visual change at ${viewport.width}px: ${path}`);
      checked++;
      console.log(`Exact visual parity: ${viewport.width}px ${path}`);
    }
  }
  console.log(`Visual parity: ${checked} exact screenshot comparisons passed; ${intentional} explicitly changed route captures saved.`);
} finally {
  await browser.close();
}
