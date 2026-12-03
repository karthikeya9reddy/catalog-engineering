# Implementation log
S01 planned: fresh branch, static Next/React/TS, pinned dependency lock, worker and XLSX spike, CI, independent fixtures. Risk: network/package access, browser-only APIs; rollback to framework commit. 
S02 planned: parsing, money, mapping, diagnostic and worker modules; no new dependencies after lock; test malformed inputs, typed money, caps. Rollback stage commit.
S03 planned: identity, reconciliation, transformation, variants, diff, tests and protected fields; golden independent fixtures, fail-closed. Rollback stage commit.
S04 planned: studio, lineage, approval, reports, profiles, drift; risks stale review and local leakage; worker revision tests and browser tests. Rollback stage commit.
S05 planned: diagnostic-only Shopify profile; release adapter globally off without test store; rollback stage commit.
S06 planned: unique tool routes shared engines and accessible UI; test each adapter; rollback stage commit.
S07 planned: local projects, persistence/backup/reset/cross-tab; strict schema and no raw rows, rollback stage commit.
S08 planned: static builds, security headers, audit, acceptance evidence; no deployment or founder signoff. 

S03–S04 implementation: BP04–06/08–16/23. Engine and worker, Studio and core acceptance tests. No new dependency. Risk: ambiguity, stale export, raw data. Fail closed; rollback individual stage commits.

## 2026-12-03 implementation checkpoint
- S03: 7b66dff shared core, exact identifiers, conflict analysis, protected proposed-cost-only output, decimal transforms and review-bound digests.
- S04: cf7243c real-file and synthetic Studio workflow, explicit mapping and selection, worker-delivered reconciliation and staging.
- S05–S06: 1bd13b8 public tools, help/security/legal, disabled Shopify import, static site/SEO.
- S07: a374713 settings-only IndexedDB projects, validation, backup, explicit schema-match and crosswalk confirmation, cross-tab reset, tests.
- S08: static export, headers, verification, CI and deployment plan. No authenticated provider actions performed. Founder requested Cloudflare deployment and GitHub pushes, but external accounts require sign-in; independent review and test-store gate not satisfied. Treat build as a preview, not production merchant software.
