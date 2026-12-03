# Cloudflare Pages free preview and Google Search Console

No hosting plan purchase, domain purchase, billing SDK, accounts or database is needed. The Next.js application is a static export.

## Build and verify

- Node.js 24, npm ci, npm run lint, npm run typecheck, npm test, npm run build, python3 scripts/check-export.py, npm run e2e.
- Set NEXT_PUBLIC_SITE_URL to the assigned public Cloudflare hostname before building; NEXT_TELEMETRY_DISABLED=1.
- The output directory is out/ and includes _headers. No secrets belong in public environment variables.
- A public preview is for synthetic evaluation only. The independent privacy/legal/security review and Shopify test-store release gate are outstanding; do not claim production readiness or enable Shopify import.

## GitHub integration

Create a dedicated private repository, not an existing AuraCalc or practice repository. Push the implementation branch preserving history; designate it as the production branch only for the clearly labeled preview. CI validates each push. Connect only this repository to Cloudflare Pages. Select the free tier; do not add paid services.

## Pages settings

- Framework: Next.js (Static HTML Export)
- Build command: npm run build
- Build directory: out
- Node version: 24
- Production environment: NEXT_PUBLIC_SITE_URL=https://<assigned-project>.pages.dev, NEXT_TELEMETRY_DISABLED=1
- Verify HTTPS, all public paths, static assets, CSP, no-store-data network calls and private Studio noindex before declaring preview live.
- A direct-upload ZIP is an alternative preview mechanism, but a Git-connected Pages project is preferred for future commit-driven builds.
- Rollback to a last known-good Pages deployment if a release introduces a safety defect; leave Shopify adapter disabled.

## Google Search Console

After deployment, add a URL-prefix property for the exact Pages HTTPS hostname. Verify ownership via the HTML meta tag (set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Pages and redeploy) or Google's HTML verification file at the static root. Submit sitemap.xml; inspect homepage, tools index and a few individual tool pages using URL Inspection. Google decides when and whether to index; submission does not guarantee indexing. Studio is intentionally excluded from the sitemap and has noindex; this is not a security boundary. No tracking script required. Ensure canonical/sitemap/robots point to the actual deployed hostname.
