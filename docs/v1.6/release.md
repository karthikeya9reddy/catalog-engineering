# V1.6 release candidate

**Hold production.** Owner deployment approval received. Local production simulation used CF_PAGES=1 and CF_PAGES_BRANCH=main. No main update, external search submission or commerce activation. The release build emitted 20 tools and 25 discovery routes.

## Blockers

The release candidate has a passing run for each of the original 27 failed checks. The two serial Chromium runs differed. The headless shell passed 26/27 and failed pointer pacing at 116.6 ms. Full Chrome for Testing passed 25/27, including pointer pacing at 17.1 ms p95 against the unchanged 80 ms ceiling. Its wheel restoration differed by one pixel and the classic scroll thumb failed to return to the top. Both scrolling checks passed in the headless shell. A separate headless scrollbar retry passed. These results cannot be combined into a single clean run. No cinematic timing or performance threshold was relaxed.

The original broad run was 88 passed, 27 failed and 13 skipped. A separate exploratory 16-tool build from the Windows harness stopped at case 56 with 25 failures. Flag-specific rollback fixtures, outstanding browser discrepancies, independent security review, real-user task studies and inherited verification remain open. Keep the native adapter disabled. Independent store proof is required before activation. Do not deploy with open mandatory gates.

## Local evidence

The candidate source is GitHub commit c532a93. Production simulation used an isolated 20-tool static export. The later Windows-only Playwright launcher change keeps normal multi-process behavior for explicitly selected Chromium executables. The headless shell remains available. The original homepage, cursor physics, animation durations and release thresholds are preserved.

- **Regression reconciliation** — [27 original cases](regression-27.csv) and [rerun evidence](reruns.txt). The browser logs list the exact spec and candidate line for reproduction. The two runs used one worker, all file utilities, workflow and quality enabled. The release configuration must set CE_FILE_UTILITIES_EXPECTED=true. The original aggregate run in browser.txt is a baseline.
- **Compatibility** — Three Chromium compatibility cases and twelve Chromium file and review cases passed. After confirming that the Windows sandbox restricted Firefox startup, rerunning with native browser processes gave six compatibility and 24 file and review passes across Firefox and WebKit. The previous failed launch is an environment issue.
- **Discovery** — Additional pre-hydration DOM checks with scripting off and a native disclosure click matched hydrated pages for all 20 titles, descriptions, headings and canonical addresses. All had a public directory link and an explanation of the local processing requirement. See scripts/check-discovery.mjs for the export scan.
- **Candidate performance** — The Chromium app build has no homepage layout changes. In the gallery all four file tools previously reused the spreadsheet scene. They now have distinct visuals and reuse the same reduced-motion policies. The bookmark index and worker actions continue to operate without a login.
- **Reproduction** — Use the locked dependency tree, run node scripts/check-release-env.mjs, then node scripts/build-release.mjs with CF_PAGES=1 and CF_PAGES_BRANCH=main. Use node scripts/check-discovery.mjs with the same environment, then node scripts/verify-adoption.mjs. Run Playwright with one worker and CE_WORKFLOW_EXPECTED, CE_QUALITY_EXPECTED and CE_FILE_UTILITIES_EXPECTED set to true. Use the rerun_line values as tests/e2e.spec.ts line filters. On Windows select the full Chromium executable via PLAYWRIGHT_CHROMIUM_EXECUTABLE. The independent file tests use playwright.v15.config.ts and compatibility uses playwright.compat.config.ts.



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

[Coverage](coverage.csv) contains exactly 761 unique IDs: 664 inherited and 97 current. The inherited review compares the 664 IDs against the previous framework audit and the current test titles. It distinguishes 154 cases named explicitly in passing test assertions, four repository checks, 505 unverified cases and one blocked assessment. [Individual inherited evidence](inherited-review.csv) preserves expected outcomes, older mappings, current direct assertions and outstanding evidence. A suite pass alone cannot establish every clause of an inherited requirement.

For V1.6 there are 40 passes, 52 unverified requirements and five blockers. Historical fixture matrices retain their original initial status. Independent reviews need actual dated reviewer evidence. Owner deployment authorization is already recorded. The local rollback target for this update is the remote parent adfbab0. Revert the candidate changes on experiment if necessary. No production metadata or hosting was changed.
