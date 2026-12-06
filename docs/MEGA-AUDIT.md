# Final maintenance audit

Baseline: production commit `80c70be410fff9fe3a215cef0ce0eb2738ffc594`.
Scope: BP01/BP17/BP20, I02/I03/I06, F08/F13. Preserve all public content,
paths, layout, motion choreography, successful tool outputs, and Studio gates.
No new dependencies, network calls or telemetry. Changes target dead stylesheet
selectors, frame scheduling and observer lifecycle, bounded diagnostic output
and repeated data operations. The previous production commit remains the
rollback reference; do not promote an unvalidated candidate.

Release gates: lint, strict TypeScript including unused declarations, unit
regressions, both static export builds, exact desktop/mobile static screenshots
against the immutable current production version, Chromium functional/motion
and Studio review tests, Firefox/WebKit compatibility, dependency audit and
production smoke check. Screenshot parity does not establish dynamic parity;
the existing browser motion and interaction tests separately cover that.
User devices and hosting capacity are not guaranteed by these tests.

## Verified release evidence — December 7, 2026 (IST)

- Production candidate: `462c4973ccea58d5b6ce34c9d52257d2bcfca2c8`
  (tree `70ff64d2369914378f3ae0f0eec27ba18c528a4a`).
- GitHub Actions run `47692337011`, job `146217430451`: success, all 29
  workflow steps passed. 181 unit tests, 69 Chromium tests, 6 Firefox/WebKit
  compatibility tests, 4 preflight, 10 workflow-preview and 2 additional
  experience checks; original and current visual captures passed.
- Exact static screenshots: 44 comparisons (22 sitemap/Studio routes at
  desktop 1440 and touch/mobile 390 widths) passed. Earlier self-unstable
  browser captures were retried with bounded waits, without allowing pixel
  differences. Functional suites separately exercised real JavaScript and both
  workflow configurations.
- Independent static export comparison: 25 identical page-body DOM trees,
  43 byte-identical public assets, 1,564 retained CSS rules with unchanged
  declarations, nesting and relative order. 650 retired selector alternatives
  removed. Compiled CSS decreased from 250,763 to 205,094 bytes (18.2%).
- All 16 tools produced exactly equal fixture results compared with stable;
  Studio review and staging export were also identical. New tests cover
  cancelled nested frames, long exact-money input and amplified report memory.
- Dependency audit: zero known vulnerabilities reported by npm during CI.
- Hero exit: successful run native main-thread average 2.52–2.77 ms/frame,
  script 0.17–0.18 ms/frame, p95 interval 16.7–16.8 ms on the 60 Hz test
  runner. Fallback main-thread 3.18–3.24 ms/frame. These are measured results,
  not universal refresh-rate or scalability guarantees.
- Cloudflare deployment `2f9e5a20-39f6-4df1-96b3-78490546cb1f` succeeded
  on main, with the existing workflow-enabled build configuration. Verified the
  public homepage loaded new CSS, all 16 tool links, native hero scroll, and no
  site-origin console errors. Live Duplicate SKU Finder synthetic example
  returned one group, SKU 001 at source rows 2 and 3.
- Previous successful deployment `82681c92-06aa-4b87-a122-685add2e4330`
  remains the explicit rollback reference. No hosting settings changed.
- Limits: no billion-user production load test, no claim of universal zero
  defects or guaranteed frame pacing on all devices, no independent human
  release audit.

### Recording-led follow-through and customer journeys (2026-12-07)
- BP19 / BP17 / BP23; production base 462c4973 (rollback). No new dependencies, layout, colors, text, navigation, tool logic or external processing.
- Two supplied 1918×1078 recordings are 30 FPS; their captured movement cannot establish 90/160 Hz presentation. Existing stamp geometry tracked raw scroll position with no follow-through. The replacement follows the same target along the same path with a bounded 90 ms time constant, interruption/reversal, exact endpoints, visibility and reduced-motion cancellation, and no animation-frame loop when settled.
- New browser acceptance: real wheel bursts, follow-through and idle mutation counts; all sixteen fresh user journeys (directory search, intentionally invalid upload, diagnostic export, independent files and settings, result evidence/CSV download, clear/revisit and practice). Existing Studio and workflow suites remain unchanged.
- Local lint, typecheck and 182 unit tests passed; the local Chromium launcher points to a missing executable, so browser validation is delegated to the repository CI before promotion. Real retention, independent human usability and physical high-refresh display verification remain separate from automated evidence.
- Candidate run 47695124671: 86 Chromium passes (13 flag/environment-dependent skips), 6 compatibility passes, four preflight, ten workflow-preview and two experience checks; hero native main-thread 2.25–2.43 ms/frame, fallback 2.85–2.91 ms/frame, p95 interval 16.8 ms. The final screenshot gate captured 29 exact comparisons but both builds self-varied on the touch/mobile duplicate-SKU route, not a demonstrated candidate mismatch. Independently rebuilt the actual current production source; all 25 body markups, two compiled CSS chunks and 43 public assets are byte-identical. Real live browser visits tested every tool with independent local fixtures, including malformed CSV, formula XLSX, currency mismatch, and revisit recovery; no website-origin browser errors. The screenshot harness is isolated per capture and software-rasterized for deterministic verification against the actual stable release, still requiring exact equality.
- A closer 6-samples/s view of the recording shows the reference tiles completing travel while the surrounding page has nearly stopped. The final implementation uses a small hysteretic threshold (16–72 px forward from the existing start, 4–24 px reverse), followed by a refresh-independent 120 ms easing constant. It completes without further scroll, reverses smoothly and still uses the same geometry, original design and native scrolling. Revised e2e test explicitly requires docking before the user reaches the original end coordinate, then reverse travel and idle. This is an original motion effect, not a reproduction of the reference site's assets or interface.

### Final release — recording-led motion, December 7, 2026 IST
- Candidate `e65cb993c03dd25c543b4890aeb55cec3db7ce77`, tree `aba6415043396c6b19ab355c7e362c72c82bb997`. GitHub Actions run `47696542735`, job `146230805343`: success including lint, types, export, 182 unit tests, 86 Chromium passes, 6 compatibility passes, 4 preflight, 10 workflow-preview and 2 experience checks, and 44 exact static screenshot comparisons. Zero known npm audit vulnerabilities.
- Native hero exit main-thread cost 1.69–1.75 ms/frame, script 0.13–0.14 ms/frame, fallback 2.34–2.35 ms/frame; p95 interval 16.7–16.8 ms on the 60 Hz runner. Time-based motion unit checks span 30–160 Hz, not a physical high-refresh measurement.
- All 16 tools were exercised manually on production with independent inputs and practice examples. Studio real CSV reconciliation correctly showed A001 20.00 to 23.00, A002 unchanged, zero diagnostics, export disabled until fresh review. Repeat workflow also tested. Malformed headers, formula XLSX, currency mismatch, stale approval and revisit tested. Actual user retention remains unknown.
- Promoted via fast-forward of main only after the successful gate. Cloudflare production deployment `76107ad0-70cb-4982-9ce6-b522b79142d3` confirmed success with `NEXT_PUBLIC_CE_WORKFLOW=true`. Public homepage loaded and scrolled; all 16 tool links present. Post-release Duplicate SKU Finder practice returned SKU 001 at rows 2 and 3 and enabled report. Previous deployment `2f9e5a20-39f6-4df1-96b3-78490546cb1f` remains rollback reference. No hosting settings changed.

### Section 01 slower transfer — targeted follow-up
- BP19 / F08 / F13; only the decorative stamp flight timing in `StoryMotion.tsx` and its acceptance tests change. No dependencies, CSS, geometry, trigger thresholds, tool/data logic, or other animations change. Risk: travel may settle outside the viewport on fast scroll, which retains the existing offscreen snap. Rollback: current verified production `e65cb993c03dd25c543b4890aeb55cec3db7ce77`. Tests: fixed elapsed-time checks at 30–160 Hz, real wheel follow-through and idle, lint/typecheck/unit/build/export, full CI and exact static visual parity before promotion.
- Implemented easing time constant 400 ms (from 120 ms); browser test requires continuing motion at 650 ms and verifies forward/reverse endpoints, idle writes and reduced motion. Local and CI 182 unit tests passed, 86 Chromium, 6 compatibility, 4 preflight, 10 flag-on workflow, 2 experience, 44 exact static comparisons, zero known npm vulnerabilities. GitHub Actions run 47698082647 successful. Promoted `21e14de625a87a9eb7028b5340ab8be6b689bd34`; Cloudflare production `43f3c149-db5b-4b82-abf8-2a4d81969d6b` success with workflow flag true. Live homepage shows five motion clones and all 16 tools. Native page scrolling unchanged.

### Section 01 continuous card artwork
- BP19 / F08 / F13. Preserve 400 ms flight easing, geometry, existing film duration and phase offsets, color and hover behavior. `StoryMotion.tsx`, `reference-motion-rebuild.css`, browser acceptance and preflight only; no dependencies or tool changes. Keep synchronized films attached across the three visual representations while the section is visible; pause offscreen/reduced-motion. Risk: phase mismatch on handoff or offscreen paint; acceptance asserts film animation clocks continue through both directions, no stage-frame writes when idle, and static export remains unchanged. Rollback production `21e14de625a87a9eb7028b5340ab8be6b689bd34`.
- Continuous artwork release verified on main `ce73cfc09c95267f751c999c8081ae482eddbb3f`, deployment `f50191fa-ad1e-4eb9-98b3-143dd781a127`. Full experiment and main CI runs 47699846661 and 47700040917 subsequently succeeded, including 182 unit, 86 Chromium, 6 compatibility, 6 preflight, 10 workflow, 2 experience and 44 exact static screenshot comparisons; zero known vulnerabilities. Founder designated this final V1.2 visual baseline on Dec 7. Growth milestone plan and measured day-zero indexing/traffic recorded in `docs/GROWTH-LAUNCH.md`; application code unchanged.
