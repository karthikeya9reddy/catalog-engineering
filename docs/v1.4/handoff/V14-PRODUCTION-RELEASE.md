# V1.4 production release record

Date: 2026-12-07 (IST). Cloudflare build log reported deployment success at 2026-12-07 17:23:39.773635 UTC.
Production URL: https://catalog-engineering.pages.dev/
Readiness: https://catalog-engineering.pages.dev/studio/#readiness-studio

## Provenance
- Exact audited code commit: 9a41b60558a26d0d6e6f8b77be848ef42061f2f7
- Tree: 92dc8cd110d718bae155ebc4fefbb332a574748e
- Main fast-forwarded from 58207507f80e97396d62262c1e3d17d41ddc0caa without force.
- Hosted Validate run 47868051355 completed successfully for exact code; main push rerun 47878023050 was in progress when checked.
- Founder Karthikeya approved production. Independent security review completion, no unresolved blocking security issues and approval were reported by founder for Manyatha; reviewer-authored report not independently obtained. See V14-INDEPENDENT-SECURITY-REVIEW.md.
- Cloudflare production NEXT_PUBLIC_CE_READINESS=true; existing WORKFLOW, QUALITY and SHOPIFY_ADAPTER flags remained true.
- Production deployment: 2ff78b7c-2fa3-4492-92f2-b3f6700b0450. Cloudflare logs show TypeScript, 27/27 static pages generated, 171 asset uploads considered and "Success: Your site was deployed!".

## Public browser smoke
- Tools directory displayed 16 of 16 tools in five categories: File preparation, Identity & variants, Data quality, Catalog comparison, Supplier costs & risk.
- Engineering Studio navigation showed Update, Quality, Workflow, and Merchant Readiness.
- Readiness synthetic example loaded 2 records / 7 columns; Google Merchant Center profile exact-header suggestions mapped the seven fields; explicit field semantics confirmation enabled local checks.
- Diagnostics completed: link-syntax FAIL (one failing record), price-format UNKNOWN (currency context not selected), multiple PASS CHECKED rules, coverage matrix and report download controls visible. This is a diagnostic exercise, not channel approval or verified import compatibility. No real merchant data or store modifications.
- Existing site footer still displays V1.3 and readiness is labelled LOCAL PREVIEW; these labels are retained in the tested code. Do not misrepresent them as fixed.
- This smoke is not a substitute for the prior full verification suite, nor a new independent security assessment.

## Rollback
Previous production deployment: 7555b06f-dd75-403c-ae54-ec7fd14d109f; previous main: 58207507f80e97396d62262c1e3d17d41ddc0caa.
If a blocking regression is identified, restore previous known-good production via Cloudflare Pages deployment rollback, then reconcile main with a reviewed revert rather than force-pushing. Disable the readiness production flag if necessary and confirm the subsequent build and public smoke. Keep this record on experiment so the production code remains the exact audited commit.
