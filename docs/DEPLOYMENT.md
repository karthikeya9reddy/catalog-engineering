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

## Discoverability maintenance (2026-12-09)
Scope BP19, BP17, BP24: preserve all 21 current canonical public URLs, Studio noindex, all 16 tool paths and homepage visual identity. Improve indexed search titles and descriptions only; strengthen export checks for HTTPS/same origin, robots sitemap location, all 16 crawlable directory links and free/accountless metadata. No new runtime dependency, engine, route, tracking or hosting service. Prior production checkpoint `08cd74dcd9db865d24bb197d26aa5ee6eed3d1c9` (Cloudflare deployment `5677e597-072c-427f-95d6-a19953325c89`). Rollback using that deployment/commit if regressions occur. Full hosted validation, preview and production smoke are required for the new candidate. No fabricated search visibility or user figures.
Google Search Console sitemap resubmitted successfully on Dec 9, live sitemap inspection confirmed crawl allowed and successful fetch. Sitemap report still said Couldn't fetch with 0 discovered pages. Homepage was the only indexed URL (last indexing report Dec 4); live duplicate-SKU tool fetch passed but manual indexing quota rejected a request. Google controls processing and indexing. Do not retry beyond quota or claim indexing before reported. Use Search Console for organic impressions/clicks and hosting-side aggregate data if available.
Privacy decision: preserve the original first-party-only CSP **on every route**, including discovery pages. A third-party script on even the homepage would have same-origin access to potentially saved local settings or history; allowing a script solely to measure page visits conflicts with the browser-local privacy boundary. The existing Cloudflare Web Analytics dashboard may undercount because the injected runtime script is blocked. Do not relax CSP or add third-party scripts, tracking, endpoints or storage to count visits. Only consider a genuinely isolated-origin or server-side analytics design after separate privacy review and authorization. 

## Public-page aggregate request counts (V1.4, 2026-12-09)
BP19/BP24: founder explicitly authorized the narrowly scoped server-side aggregate-count approach, not user tracking. The static export remains unchanged in architecture; a single optional Cloudflare Pages Function passes the original public page request to its existing static ASSETS binding. No new dependencies, runtime services, custom endpoint, data storage, client code, logs, raw catalog data or identifiers. The exact sitemap routes only are included; Studio, static assets and crawler metadata bypass the function. Cloudflare's built-in invocation metrics count requests (including bots and reloads), not people, client-side navigation, or conversion events. No claim of unique visitors or complete coverage. Keep the original CSP and all seven security headers on every response; tests compare against the static _headers policy and assert no other bindings are used. Export verification matches the exact sitemap paths. Risks: shared Free Functions request quota, failure or unexpected routing, caching/headers differences. **Before promotion: verify Free tier, static fail-open runtime fallback on quota exhaustion, successful preview functions deployment, public and Studio smoke and strict response headers, full CI, and applicable independent security review.** The middleware requests the platform's static fallback on uncaught exceptions as well. No paid upgrade or CSP relaxation; if any gate cannot be met, retain the prior static-only production release. Once verified, use Metrics > Production > request counts; the legacy browser beacon remains blocked and should be disabled if safe. Rollback to the known-good static-only deployment `0c6782a0-05b7-4182-a4c7-b4fb84d8fd84` / commit `e2f7392977f9b326cb6435c5baade193099eb4a2`. This narrowly authorized request-count exception does not authorize tracking or any other runtime processing.


## V1.5 release build preparation (2026-12-12)
Existing documented Pages command `npm run build`, output `out/`, production branch `main`: repository build wrapper now uses the documented Cloudflare `CF_PAGES=1` and `CF_PAGES_BRANCH=main` environment to enable the five full release feature flags without needing a separate dashboard change. Explicit contrary flags fail closed instead of uploading a partial release. Shopify adapter is OFF for this build, as required absent inherited independent test-store proof. Local/CI and other branches preserve their original flag behavior. Full production-path static preflight requires 20 tools, exact 25 public routes, Operations Review and version label. CI simulates the actual Pages branch environment and exercises the enabled candidate; no new paid service, token, credential, schedule, or deployment hook. This is a build configuration change on experiment, not a public deployment. It relies on the existing authenticated Pages project actually being connected to main and still using the documented command; that cannot be confirmed from GitHub alone. After a gate-approved promotion, `CE_LIVE_EXPECTED_TOOLS=20 python3 scripts/check-live.py` is mandatory for hosted verification. Default read-only audit accepts only exact known 16- or 20-tool route allowlists; explicit 20 must never accept the prior release. Confirm the actual Pages deployment SHA before claiming a completed release. Preserve prior deployment for rollback. Source: https://developers.cloudflare.com/pages/configuration/build-configuration/ (system branch variables).