# Native glide hardening (BP17; F08/F13; V1)

Scope: public homepage decorative motion, native scrollbar, and regression tests. No catalog engine, workflow, data/security policy, routing, or visual assets change. No new dependencies. Preserve native scrolling, responsive layout, reversible scenes, reduced motion and the existing palette.

Stage plan:
- Share a demand-driven frame clock across controllers; deduplicate scrollbar writes.
- Replace the ScrollTrigger decorative scrub with bounded, reversible native scroll progress; preserve scene ranges, cubic card easing, static fallback and desktop train.
- Isolate the price-scene color updates from unrelated page descendants; maintain manual transition and body diagnostic.
- Test cancellation, idle behavior, frame pacing, visual state, motion preferences and the complete existing tool/browser suite before promotion.

Risk: scene geometry after resize, responsive breakpoint transitions, scroll anchoring and color interpolation. Compare against existing acceptance tests and add explicit regression checks. Rollback: revert this scoped commit on experiment; never promote a failed candidate. Production maintains the previous verified commit until checks pass.

## Verified release evidence (2026-12-07 IST)
- Production commit 2c0397c795b0fe27da3f6e374ef19a0d5d740f36, tree ec80da0d49f2afb2f7086dbc34bc869fbbdc18c0. Previous production: 7cb0b2f58e3c0db0da82dc0c9ad31f55c707034f.
- Node v24.22.3; lint, typecheck, both workflow-flag builds, static export validation, initial and five additional full Vitest runs all passed (175 tests per run). No catalog engine, asset, dependency, routing, CSP, or tool implementation changes.
- Identical visible SSR markup/attributes across 25 HTML routes; all 38 image/font assets identical by content. Initial homepage script payload 780,897 to 739,402 raw bytes; 249,596 to 234,170 gzip bytes (6.18% reduction). CSS gzip 51,601 to 51,675 bytes. These are matching local flag-on builds, not network transfer measurements.
- GitHub Actions run 47685905415/job 146197239366 passed: 175 unit, 68 full Chromium, 6 Firefox/WebKit, 10 workflow preview, 3 preflight and 2 motion/experience checks; conditional default skips exercised separately where applicable. Audit reported zero known vulnerabilities. Normal scroll test p95 16.7–16.8 ms, hero p95 16.8 ms; video/trace capture p95 33.3–33.4 ms. Baseline normal scroll p95 16.7–16.8 ms, so no measured universal FPS improvement is asserted. Video/trace capture is instrumented; real device performance remains unverified.
- Local static preview stress: 3,000 GETs across 34 paths, 12 concurrent clients, all response, SHA-256 body and security-header checks passed; 4.51s elapsed, p95 13.5ms. Not a public CDN or billion-user load test.
- Cloudflare preview 1a7053c3 and production deployment 00f5eaf2-d91e-4351-9aaf-f2a95990941c succeeded. Live homepage active native field and editorial scene drivers, 16 gallery tool links, no horizontal overflow or page-origin console errors in smoke check. Live Duplicate SKU Finder synthetic example returned expected SKU 001 at source rows 2 and 3.
- The previous successful Cloudflare deployment 925cd59d-5d53-4f08-97f8-82dbbbfc8c7b remains the rollback reference. No force pushes, new branches, or external production load tests.
