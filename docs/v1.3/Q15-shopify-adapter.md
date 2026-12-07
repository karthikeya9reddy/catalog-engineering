# Q15 — Shopify cost-only adapter engineering checkpoint
- Scope: BP21, SHOPIFY-EXPORT contract, QBP18 release verification. No live-store API, credentials, network, public UI or dependency changes.
- Evidence: Shopify current product CSV documentation rechecked 2026-12-07: https://help.shopify.com/en/manual/products/import-export/using-csv. Existing variant option dependencies and destructive overwrite semantics require actual disposable-store verification.
- Founder confirmed there is no development store yet. Public import-ready export remains OFF. A synthetic-only, unpublished candidate generator and acceptance fixtures are independent reversible work; the exact store-export profile remains subject to real export evidence.
- Files: isolated engine trial module, independent fixture CSVs, trial unit/integration tests, this record. Preserve existing staging, diagnostic and all visual routes. Rollback: revert this checkpoint without touching production.
- Risks: omission and sparse-row semantics, variant deletion, title/option changes, zero/blank cost, stale approval, formula cells, row structure, byte limit. Validate local projection and source integrity; never claim local reparse proves Shopify import behavior.
- Release requirements: actual fresh full export from authorized disposable synthetic store; validate exact dialect and profile; verify before/after every protected field and IDs, all supported shapes, size boundaries, fresh approval/context and review per contract. No production connection until that evidence and release gates pass.

## Local verification (Node 24.22.3, 2026-12-07)
- `npx vitest run tests/shopify-cost-trial.test.ts`: 17/17 passed.
- `npm run lint`, `npm run typecheck`, `npm test` (237/237, 29 files), `npm run build` (27 static pages): passed.
- Targeted Chromium 158 browser tests (guarded Studio staging/no external requests, diagnostic-only Shopify validator, demo isolation): three passed across runs. First system Chromium launcher was missing its binary; alternate Chromium passed two tests and aborted one browser context on launch; individual retry of the Shopify diagnostic test passed. No broad E2E or cross-browser recertification claimed at this checkpoint.
- Static bundle search: trial export marker absent from `out`. No new public routes, public worker messages, runtime dependencies or network requests.
- BP21-A01/A02/A03: local trial evidence only, not production certification. BP21-A04: BLOCKED (no authorized disposable store currently exists). BP21-A05: trial code performs no writes and is not public. Production traceability unchanged, QBP18-AC04 still satisfied by release gate OFF.

## Trial round-trip evidence to collect
1. Create an isolated free development store, never a live merchant shop; use only disposable synthetic items.
2. Seed identifiable draft/default and multi-option products with unique SKUs, nonempty protected fields, images and inventory. Record exact fresh export, product and variant IDs, image IDs and per-location quantities, store/currency and timestamp. Derive supported profile from real exported headers/row roles, not the synthetic CSV.
3. Recompute and review intended cost changes; import only a small synthetic candidate manually with matching handles and overwrite, then retrieve fresh exports and IDs. Compare all protected data and identities, not just the cost column.
4. Exercise blank/omitted dependencies, zero/no-op, multiple variants, unsupported shapes, size rejection and repeated imports. Reject any profile with unintended changes. Approval and fresh-baseline context must be bound in the production path before release.

## Disposable store provisioning checkpoint
Founder explicitly authorized a free development store and synthetic-only import verification. The Catalog Engineering Adapter QA store was created under the founder's Partner organization using the free Basic dev configuration, with Shopify-generated test data. The admin visibly marked the store as dev and listed 17 generated synthetic products. No live merchant store or payment was touched.
The initial controlled seed CSV was prepared; two browser file-chooser attempts terminated with transport loss and neither upload was verified. After reconnection the original 17 sample products were still listed. No real cost-only import or before/after identity evidence has been captured. BP21-A04 and public enablement remain blocked; the next step is seeding via the admin import dialog, followed by a genuine export and verification. The synthetic fixture must never be uploaded to a production store.
