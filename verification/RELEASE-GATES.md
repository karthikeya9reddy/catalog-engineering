# Release gates — initially NOT RUN
Record commit, environment, command, results, fixture hashes, reviewer, limitations and rollback. Never mark a gate passed without actual evidence.

| Gate | Evidence required | Initial status |
|---|---|---|
| G0 Foundation | Static-compatible scaffold, pinned stack ADR, worker/XLSX spike, CI | Not run |
| G1 Data | BP01–03/07/20 tests, bounds, typed money, cancellation, archive safety | Not run |
| G2 Core | BP04–06/08–10/12, golden fixtures, deterministic diffs, no unsafe export | Not run |
| G3 Workflow | BP11/13–16/23, real-file Studio, stale approval, profile and network tests | Not run |
| G4 Shopify | BP21 verified adapter and authorized test-store round trip; flag off otherwise | Blocked pending store access |
| G5 Public | T01–T10, BP17/19, accessibility, SEO, network and limits | Not run |
| G6 Local lifecycle | BP18/22, accountless access, reset/delete, portable recovery, cross-tab and network checks | Not run |
| G7 Production | BP24, independent security review, performance, static hosting headers, rollback, privacy/terms, support, customer validation or recorded override | Blocked pending evidence |

Public launch: all mandatory tests pass or affected functionality excluded by approved scope change; critical/high issues resolved; Shopify flag verified or excluded with honest UI; local storage disclosures/deletion tested; static asset and privacy review; founder approval recorded. No payment or account prerequisites. Customer interviews, repeat-use pilots and competitor testing remain open. Private alpha synthetic only until data handling reviewed. Rollback triggers: unintended catalog changes, data leakage, stale approvals, critical errors. Disable feature or rollback static deployment; never modify live merchant data.

## 2026-12-03 verified local preview
Environment: Node 24.22.3, npm 11.19.1, Next 16.5.0, Vitest 5.1.2, Playwright 1.65.2, Chromium 158.0.0 from @sparticuz/chromium (temporary runner, not an application dependency). Implementation branch implementation-v1.

- npm run lint: passed.
- npm run typecheck: passed.
- npm test: 21 tests passed. Independent CSV and XLSX fixtures; malformed CSV, formula rejection, leading zeroes, exact money, threshold/absolute delta, crosswalk, contradictory IDs, conflicts, exclusions, stale approvals, profile schema, tools.
- NEXT_TELEMETRY_DISABLED=1 npm run build: passed, 21 static pages generated.
- python3 scripts/check-export.py: passed, 15 canonical URLs, ten tools, internal links, sitemap, Studio noindex and host headers checked.
- PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium npm run e2e -- --grep 'Studio synthetic': 1 passed. Demo, review, staging download, stale-review block, settings save/restore/delete, observed no off-origin browser requests.
- PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium npm run e2e -- --grep 'public tools': 1 passed. Real CSV upload, duplicate SKU tool, mobile 360px, all tool URLs, sitemap and noindex.
- Initial Chromium install from Playwright CDN denied (403); recovered with temporary npm package. The environment's single-process Chromium cannot reuse its process between browser contexts, so scenarios were run separately.
- npm audit --omit=dev --json: zero vulnerabilities reported at execution time (not a security certification).

Gate status: G0/G1/G2/G3/G5/G6 partial implementation evidence, not yet fully certified against every blueprint acceptance case. Remaining: exhaustive malformed ZIP/XLSX/performance and cancellation tests, expanded custom policy/lineage tests, multi-tab adversarial recovery and independent accessibility/privacy/security review. G4 blocked, Shopify-ready adapter deliberately disabled. G7 blocked pending independent review, production release evidence and authenticated hosting. No production claim or store write. Rollback: previous local git commit or last verified static artifact. Google Search Console URL-prefix verification and sitemap submission await a real deployed hostname.
