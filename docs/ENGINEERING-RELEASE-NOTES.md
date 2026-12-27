# Engineering notes: testing, performance and release readiness

Use this checklist when evaluating an experiment branch. Checking a box requires recorded evidence; none of these items is marked as passed by writing this document.

## Verification order

- [ ] Inspect branch and working tree; preserve unrelated local changes and the last verified production reference.
- [ ] Run `npm run lint`, `npm run typecheck` and `npm test` with the pinned project dependencies.
- [ ] Run `npm run build` and `python3 scripts/check-export.py`; verify exported pages, internal links, canonical metadata and discovery behavior for the intended configuration.
- [ ] Run `npm run e2e` and applicable compatibility scenarios. Cover desktop, touch/mobile, keyboard access, malformed input, retry, cancellation and stale-result rejection.
- [ ] Test representative synthetic CSV/XLSX files against independent expected outcomes. Verify boundary rejection, exact money, raw identities and unchanged protected fields.
- [ ] Check scoped local storage behavior and browser network activity; verify that synthetic examples do not replace selected files without permission.
- [ ] Record actual test counts, failed/skipped cases, command, environment, commit and limitations. Link the evidence to relevant acceptance IDs.

## Performance targets are not measured results

F13 specifies provisional standalone ceilings of 10 MiB and 25,000 data rows per file, and Studio ceilings of 20 MiB and 50,000 rows per file with cumulative caps. Check the relevant tool's tighter limits first; reject unsupported data early. Exercise representative normal, wide, duplicate-heavy and oversized fixtures.

Aim for bounded worker processing, responsive cancellation and indexed comparisons rather than unbounded nested loops. Public page targets are LCP at most 2.5 seconds, INP at most 200 milliseconds and CLS at most 0.1 at the 75th percentile. Local lab trials are regression evidence, not field percentile measurements.

## Release and rollback decisions

- Preserve the founder-approved visual baseline, free access and no-account workflow.
- Do not remove safeguards, change acceptance expectations or suppress failures to make a release appear green.
- A production promotion needs validated functionality and scope, unresolved-gate review and founder approval. Independent security and human usability reviews remain separate from automated results.
- Keep commerce activation gated by its own authorization and verified adapter evidence.
- When a serious regression appears, stop the affected release and use a reviewed revert or last verified static deployment; avoid force pushes and destructive resets.

References: [F11 QA](../frameworks/F11-TESTING.md), [F13 performance](../frameworks/F13-PERFORMANCE.md), [release gates](../verification/RELEASE-GATES.md), [V1.6 audit](https://github.com/karthikeya9reddy/catalog-engineering/blob/c59283e1400f29f245c6583d360e4028ebaa1e1c/docs/v1.6/audit.md), [deployment notes](DEPLOYMENT.md).
