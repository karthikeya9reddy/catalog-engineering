# Decision record
2026-11-27: founder requested removal of paid feature and approved updating framework before Codex handoff. V1 free-first replaces former freemium scope. Preserve all planned functional tools, Studio and Guard; eliminate monetization and accounts.

| ADR | Decision | Status |
|---|---|---|
| D01 | All V1 functionality free; no signup, payments, subscriptions, ads or tracking | Revised baseline |
| D02 | Shopify existing-variant cost-only adapter | Test-store verification pending |
| D03 | Local-only raw data and opt-in profiles; no cross-device sync | Baseline |
| D04 | TS/Next static export/React/workers/IndexedDB candidate | S01 feasibility and pinning pending |
| D05 | Verified SKU namespace/crosswalk or exact valid GTIN | Baseline; no fuzzy matching |
| D06 | F13 capacity limits, one currency per run | Test and calibrate |
| D07 | No production deployment or live store writes | Founder approval required |
| D08 | Desktop-first Studio, responsive public tools | Baseline |
| D09 | Brand/domain placeholder | Founder chooses later |
| D10 | No backend accounts, billing or provider | Replaces previous payment ADR |
| D11 | Local config, not full catalog history | Baseline |
| D12 | Shopify export flag default OFF | Test-store evidence required |
| D13 | BP18 and BP22 repurposed for local lifecycle and recovery; same blueprint IDs, changed acceptance semantics | Supersedes old tests |
| D14 | Adoption via free tools and outreach; no in-app tracking, no direct V1 revenue | Hypothesis, validate repeat use |

Codex records date, alternatives, affected IDs, tests and approval for new ADRs. Routine implementation details within scope may be decided autonomously. Major scope, safety, spending or launch decisions require founder approval.

2026-12-03: founder expressly requested project completion, GitHub commits/push, Cloudflare free hosting and Google indexing. Selected Cloudflare Pages static export with free pages.dev URL; no spend or paid services. Existing repository is local only and no matching accessible GitHub repository exists; create a separate repository, retain local commit history and avoid modifying unrelated repositories. Final production data handling remains subject to independent review. Shopify cost adapter remains off. Public URL is provisional until Pages assigns a hostname.

2026-12-03: D15 original premium Catalog Engineering motion system, reviewed against representative frames from 18 references. Preserve local-only engine and non-motion usability; no dependency changes, no AuraCalc changes. D12 confirmed by founder: Shopify structural validator remains available; import gate remains closed until independent disposable test-store verification. Founder explicitly approved GitHub push and existing Cloudflare Pages deployment after checks. See docs/PREMIUM-MOTION.md for scope, limitations, verification and rollback.

2026-12-03: Founder requested Cloudflare traffic analytics. Permit the Cloudflare-managed Web Analytics beacon on the five informational pages only; retain strict CSP for file-processing tools and Studio. Full-document links prevent an analytics-enabled document from carrying its scripts into processing routes. Update public privacy notice. No catalog telemetry, accounts, user identification, or paid service added.

2026-12-03: Founder requested a more colorful, easier-to-use interface. F08/BP17/BP18 refinement: original multi-accent palette, task shortcuts, directory search/filter, synthetic examples through the existing worker, contextual upload/mapping guidance and clickable Studio steps. No new dependencies, backend, telemetry policy, raw file handling or Shopify gate changes. Risk: responsive overflow or accidental enablement of analysis before input is complete. Verify mobile/dark/reduced motion, real and synthetic files, worker isolation, existing review/staging tests. Roll back by reverting this UI commit.

2026-12-03: F08/F13/BP17/BP18 visual craftsmanship refinement. Improve the existing recording-inspired motion grammar with reversible scroll depth, staggered entry, pointer-local surface highlights, restrained control feedback, stronger hierarchy and contrast across every route. Keep removed visualization controls out; no change to processing, analytics isolation, scope, dependencies, or Shopify gate. Verify all routes in mobile/desktop light/dark, keyboard and reduced motion, motion cleanup, existing file/workflow/safety regressions. Rollback by reverting the visual commit.

2026-12-03: Founder rejected the pastel/glow aesthetic as generic and requested a real product visual system. F08/BP17/BP18: replace both polish layers with a coherent flat ink/navy + warm ivory + signal blue + ochre system, inspired by the previously supplied recording report (Table Tales, GSAP, Lusion, Sidejob, Butter). Restrained color roles, dark editorial hero split with synthetic instrument, compact tool indexes, crisp controls, only subtle motion; maintain all functionality, SEO, analytics and Shopify constraints. Risk: responsive overflow or contrast regressions. Test 16 routes, dark/light, keyboard, motion and engine regressions. No dependencies; rollback by reverting this visual commit.

2026-12-04: F08/F13/BP17/BP18 reference interaction program. Founder requests at least 200 individually identifiable design and motion details from 18 reference recordings. Implement original catalog-specific adaptations, not source artwork, code or exact interfaces. Keep functional controls stationary, no raw-data access in presentation layer, no new dependencies, no changes to Shopify gate, telemetry, domain logic or AuraCalc. Verify reference ledger against real implementation, desktop/mobile/reduced motion, keyboard, touch, static export, existing tests and privacy boundaries; rollback by reverting reference interaction commit.

2026-12-04: F08/F13/BP17/BP18 second reference-interaction pass. Founder escalated the requested count to 10,000. That is not a defensible count of distinct features extractable from the 18 recordings; do not inflate the count. Implement a bounded, original visual interaction batch, emphasizing a browsable gallery, explicit touch-friendly preview, comparison specimen, navigation progress and decorative scroll geometry. No new packages, remote services, domain logic, or safety gate changes. Tests: independently verify new interaction states, responsive and reduced-motion behavior, existing domain/policy/analytics/SEO regressions. Revert this commit to roll back.

## 2026-12-06 — Deep maintenance audit (BP17, BP19, BP20, BP23, BP24)
Founder explicitly authorized testing and deployment of verified fixes to the existing preview. Preserve original cinematic timing, train trajectory, current palette and export gate. Scope: scene frame scheduling, large result previews, input declaration and approval lifecycle. No dependency changes. Test new adversarial fixtures and browser cases, complete existing CI, static export and live smoke before reporting deployment. Rollback by reverting the maintenance commit to the prior production behavior (53b9a70); no history rewrite. Independent human review and Shopify test-store gate remain outstanding.

## 2026-12-06 — Code maintenance and public discoverability
- Scope: remove unreferenced presentation modules and centralize public route metadata. Exact screenshot verification identified cascade drift in stylesheet consolidation; retain the original stylesheet files and import order, and only update the native scrollbar tokens. Founder clarified that the learning instruction was for the assistant, not a new website page; preserve the existing route inventory. No engine, Studio, import gate, or active motion design changes.
- Dependencies: no new runtime packages; retain the current static Next.js export and security policy.
- Verification: production baseline static HTML/CSS screenshot comparisons (JS motion separately tested by browser behavior suite), lint, type checks, unit and browser suites, static export metadata/link checks, and deployment route checks.
- Risk: unintended cascade drift or misleading search metadata. Preserve live rules and compare screenshots; keep Studio excluded from indexing. Search engine submission is separate from indexing and ranking.
- Rollback: restore the previous production commit bb2e951 (or redeploy its Cloudflare Pages artifact).

## 2026-12-06 — Thumb-only page scrollbar (BP17)
Founder requested removal of the pale page scrollbar track, retaining the existing native thumb and scrolling. Scope: transparent root track and buttons, matching canvas over the dark opening; no layout, animation, nested rail or engine redesign. Verify native thumb/track and scroll behavior, lint, unit, browser and export checks. Rollback: revert this commit. Use only experiment for all changes, then promote to main after validation.

## 2026-12-06 — Remove the classic scrollbar gutter (BP17)
Founder still sees a white strip in Windows Chrome and wants an ordinary bar, not a themed design. Use the browser's own neutral scrollbar in a transparent fixed edge scroller synchronized with the real document; the document still scrolls natively. No custom-drawn thumb, no reserved gutter, no changed page/animation geometry contracts, no new dependencies. Keep native fallback for touch, forced colors and unavailable JS. Verify desktop actual scrollbar pixels versus the unobstructed page, thumb dragging, wheel/keyboard, resizing and cross-browser regressions. Rollback: revert this isolated change.

Follow-up: rendered native overlay passed pixel and drag checks but the secondary native scroller could interrupt the browser keyboard scroll animation. Replace the mirror with one plain GrayText handle that only tracks native document position via a transform; drag is the only interaction that programmatically scrolls the page. Keyboard, wheel, touch and forced colors keep native behavior. Same pixel, drag and keyboard tests remain mandatory.

## 2026-12-23 — Discoverability remediation (BP17/BP19/BP24)
Founder requested resolving search visibility and lack of visitors. Live Search Console reports one indexed page, 3 impressions and 0 clicks (through Dec 20); sitemap last read Dec 9, couldn't fetch, 0 discovered pages. Live Google Inspection Tool successfully fetched the 25-URL XML with crawling allowed; robots is valid. Crawl report through Dec 21: 24 requests, no host problems, three 404 responses (displayed examples /favicon.ico). The verified sitemap was resubmitted on Dec 23, still pending/error in the report; the tools-hub indexing request hit Google's quota. Do not retry beyond quota.
- Scope: shared public sitemap URLs, static text fallback, existing-brand ICO, share metadata and website identity, correcting outdated tool-count text, build/live validation and documented organic acquisition plan. No new user-facing routes, scripts for tracking, runtime dependencies, costs, account systems or processing changes. Studio remains noindex. No fabricated rankings, reviews or visitor metrics.
- Risks: alternative sitemap/URL/flag drift, metadata or image asset errors and unintended count/layout regressions. Check exact XML/text parity in both feature modes, assets, canonical/robots, static source links and browser visual regression (existing release gates). Keep external script policy intact. Rollback via revert of isolated experiment commit, prior main checkpoint 753031a8867e1f788980834a5841350587810956.
- Promotion only after validation and applicable release gates; Google processing cannot be forced. No marketing posts or tracking added without separate authorization.


## 2026-12-23 — Dual-favicon regression follow-up (BP19/BP24)
Founder authorized autonomous correction and promotion of the validated SEO release. CI run 51151134332: 95 Chromium browser tests passed, 32 conditionally skipped and one failed at tests/e2e.spec.ts:936 because the original SVG locator assumed exactly one icon; both SVG and the new crawler-compatible ICO are present. Scope: explicitly require each icon format and its own href, retain all existing visual/control assertions, and strengthen static/live discovery checks to verify both metadata formats and social-image references. No runtime code, design, safety policy, dependencies, or test gates change. Validate static output and the complete CI workflow on experiment; then fast-forward main only against its observed checkpoint. Rollback by reverting this isolated follow-up and the earlier SEO commit if necessary; no force-push, history rewrite, new analytics or external costs.

## 2026-12-23 — Reproducible first-use examples (BP19/F12)
Founder requested further genuine repository contributions. Add a GitHub-first merchant walkthrough, downloadable synthetic CSVs and tests for the exact documented outcomes. Correct the README's stale production tool count. No new public route, runtime code, style, engine logic, telemetry, package or hosting cost changes. Fixtures deliberately exercise duplicate identifiers with leading zeros, structural diagnostics for a supported Shopify heading subset, and exact same-currency comparisons. Validate the new fixture tests and TypeScript/lint; the existing release workflow remains unchanged. Risk: misleading claims or documentation drifting from engine output; test independent expected rows and preserve diagnostic-only boundaries. Rollback by reverting this isolated docs/test commit.
- Validation evidence for this contribution: three new targeted Vitest cases passed; ESLint of the new test passed, and repository typecheck passed. The prior SEO deployment and one-time text sitemap submission are recorded in docs/DISCOVERABILITY.md.
