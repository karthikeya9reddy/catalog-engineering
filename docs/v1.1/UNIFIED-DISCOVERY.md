# V1.1 discovery correction
Scope: BP17/BP19 and T11–T16 presentation only. Use a shared typed public-tool registry for the directory, previews, gallery and homepage instrument ring; retain all routes, categories, processing and gates. Preserve the former intelligence anchor as a compatibility anchor for existing links. No dependencies, network behavior, engine or Shopify changes. Risks: stale counts, unhandled new preview/cover, incorrect category, mobile overflow, carousel keyboard paths. Validate all 16 routes and explicit discovery/search/preview/gallery/keyboard coverage plus existing lint, typecheck, tests, build, static export and Chromium suites. Rollback: revert this isolated checkpoint without rewriting history.

## Evidence — 2026-12-04
- Node 24.22.3; lint and typecheck passed; Vitest: 106 passed across 13 files.
- Static Next.js build and check-export passed (21 canonical URLs, 16 tools, links, sitemap, Studio noindex and headers).
- Chromium 158.0.8127.0: all 22 scenarios passed across the full run and isolated reruns (single-process runner closes after a test, requiring fresh processes). Includes actual retained V1 export rollback and new mobile discovery checks for six tools, all gallery covers, selection and filtering. Corrected a malformed test selector and reran that scenario successfully.
- Existing public evaluation preview classification, independent review and Shopify gate unchanged.
