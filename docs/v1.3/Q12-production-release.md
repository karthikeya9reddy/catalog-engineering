# V1.3 production release — 2026-12-07

The founder explicitly authorized production deployment after the earlier release-hold discussion, again directed deployment now, and stated that the human review was successful. This is owner attestation, not an independent reviewer report, five-merchant consent log, or physical device evidence. The original 104/107 independently mapped acceptance statuses are not retroactively fabricated. The founder's release decision is recorded separately from the evidence gap. No store writes or Shopify import adapter were enabled.

## Released artifact and validation
- GitHub experiment audited commit `2b8286c21dad3276e3eef630b59d4853038ba1f3`; tree `26a98367a5ee29f86f560bac9c5bc3b6dceaa2a7`.
- CI run `47793585165` completed successfully, all 31 steps passed, including inherited browser suites, cross-browser checks, visual parity, and the flag-on V1.3 quality checks. Local 220/220 unit tests previously recorded in Q11.
- Cloudflare production: `NEXT_PUBLIC_CE_QUALITY=true`, existing workflow flag remains true; other settings unchanged. Fast-forward main from `ce73cfc09c95267f751c999c8081ae482eddbb3f` to exact audited commit above, no force. Production deployment ID `8ae96328-c373-49e0-879a-90ede06c9bbb`. Cloudflare build log explicitly reported assets published and site deployed, UTC 10:00:37. Static assets only; three valid header rules. No paid services.
- Live smoke, synthetic data only: `/studio/` Quality Workspace visible; load practice supplier, select header 1, confirm, import three immutable rows and three columns, profile exact three records, run configured quality checks: zero issue events with no additional rules configured. `/tools/` displayed 16 of 16 tools; actual Duplicate SKU Finder example returned one duplicate group, SKU 001 on rows 2 and 3, and report button available. No private file upload or external store action.
- Public functionality is V1.3; existing footer label remains V1.2 and conservative development-preview copy remains. No further source change was made during this exact-artifact promotion. Do not claim independent gate evidence from owner attestation alone.

## Rollback
Previous Cloudflare deployment `f50191fa-ad1e-4eb9-98b3-143dd781a127`, commit `ce73cfc09c95267f751c999c8081ae482eddbb3f`. If a blocking production problem is discovered, roll back to that deployment using the Cloudflare dashboard and verify stable tools. The quality flag may be disabled on subsequent builds without destructive migration; no history rewrite.
