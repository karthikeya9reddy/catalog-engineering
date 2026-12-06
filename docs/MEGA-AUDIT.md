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
