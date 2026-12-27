# V1.6 release candidate

**Hold production.** Owner deployment approval received. Local production simulation used CF_PAGES=1 and CF_PAGES_BRANCH=main. No main update, external search submission or commerce activation. The release build emitted 20 tools and 25 discovery routes.

## Blockers

The 128-case Chromium run on the full configuration had 88 passes, 27 failures and 13 skips. See browser.txt. Some tests explicitly require a 16-tool layout, disabled modules or a sample transfer that V1.6 isolates. Motion timing and other failures still require investigation. An isolated hero pass at 66.6 ms p95 followed failures at 83.3 ms against an 80 ms limit. Cross-engine verification remains incomplete. Firefox failed to launch locally. Independent safety review, genuine human task studies and full inherited signoff are outstanding. Keep the commerce adapter disabled. Roll back by reverting the V1.6 candidate on experiment to its parent after checking for newer work.

## Local evidence

- GIT. Preserved clean experiment b8ad3cb, production main unchanged. Candidate c59283e. No third-party runtime dependencies added.
- TOOLS. Run node scripts/verify-adoption.mjs after the full build. See lab.txt for local Chromium results and expected summaries. Each of 20 pages was loaded directly, activated via Enter, checked for output, off-origin traffic and canonical tags, then bookmarked and removed.
- SEO. CF_PAGES=1 CF_PAGES_BRANCH=main node scripts/check-discovery.mjs passed 25 canonical documents, tool headings, links, robots and private marker scan. The registry excludes Studio. Production uses the approved Pages origin. Local missing path responded 404. Live host status outstanding.
- PREVIEW. Experiment build with workflow, quality and readiness enabled had noindex on 16 of 16 enabled tool HTML files. Actual hosted preview inspection outstanding.
- GUIDE. Directory task selector, merchant-guidance.ts and public page disclosures identify inputs, limits and next actions. Merger appends rows while comparison uses explicit identities. No automatic transfer.
- UNIT. 354 tests in 49 Vitest suites passed plus edge header and routing checks. TypeScript clean. ESLint zero errors and two hook cleanup warnings. Tests/adoption.test.ts exercises bad paths, bytes, favorite schema and preview flags.
- SAMPLES. Synthetic inputs remain local. See src/components/synthetic-manifest.json and verified-example.ts. Browser assertions exercise workers and check summaries or preparation counts. Deeper oracle and all cancellation cases still need review.
- PRIVACY. Inspector synthetic upload, private query and fragment, malformed local state, declined replacement and denied clipboard checks passed. See lab.txt. Direct public link used approved origin with no session data.
- STORAGE. Chromium touch run returned via directory favorites, cleared only favorites, denied browser storage and ran inspector successfully. See scripts/verify-adoption.mjs storageChecks.
- LAB. Local Windows Chromium inspector, four 390px touch trials with cache disabled and 4x CPU slowdown. LCP 776–1708 ms with observed CLS 0. Three warm desktop trials after primer. See lab.txt. These are short local lab observations, not field data. Keep local LCP below 2500 ms and CLS below 0.1 as regression targets.
- SEARCH. Unknown. For a future authorized report record dates, property, source, page, query, impressions, clicks, CTR, position, index state and limitations. Missing counts remain unknown.
- GATE. Release checks require separate independent review and all outstanding mandatory controls. Production remains on the prior version.

## Coverage

coverage.csv indexes all seven supplied matrices by version and ID. The original matrices retain the framework author's initial status. NOT_RUN means the exact obligation has no full signed-off execution in this review. The 354 automated tests and browser cases cannot be counted as inherited requirement passes without scenario-level verification. No previous release pass was carried forward automatically.
