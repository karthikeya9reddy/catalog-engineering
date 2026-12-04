# U08 continuation — acceptance closure
Starting from a9cf906 on v1.1-integration. Preserve the baseline ledger as historical evidence; create current candidate ledger with direct case-specific evidence. No new dependencies, no design changes, no release or external accounts. Work: direct independent acceptance fixtures for BP01–BP16 and T01–T10, adversarial parser bounds and mapping/crosswalk safety, I02/I03/I05–I07/I09 closure, then browser lifecycle/rollback. Run full suite and static output checks; retain previous candidate for rollback. External test-store and independent reviewer remain blocked. Avoid claiming exhaustive coverage of all pathways.

## Delivered hardening
- Independent legacy acceptance fixtures: quoted/BOM parsing, actual formula archive and oversized ZIP declarations, minor-unit money, mapping constraints, identity matching, offers, protected-cost staging, default/distinct variants, no-op/count/digest, exact risk boundaries and all legacy report tools.
- Reject undeclared Studio input fields (price/barcode/options/inventory mutation attempts) rather than silently ignoring them. Reject duplicate profile source IDs and duplicate mapped columns before storage. Keep restored configuration mappings in backup until fresh inputs are chosen.
- Include relevant custom suite rule IDs in changed-field lineage, prevalidate suites, verify stale changed source evidence cannot be approved.
- New reports with >50 records mount a 12-row virtual window per navigable page with an overscan, sticky header, keyboard paging and expandable row evidence. Legacy Studio rendering remains the bounded original 100-row page. Exact report download retained.
- Browser evidence: history default database enumeration, actual backup restore, schema profile revision reimport, opt-in crosswalk export, mapping/reimport invalidation, local project isolation, malformed restore, storage-denied fallback, supplier reconfirmation, real same-origin V1 artifact upgrade and rollback, keyboard paging, hostile input and network interception. The same-origin rollback test fulfills requests using the preserved V1 static files, not a remote deployment.

## Final actual results
- Node 24.22.3, npm 11.19.1, Chromium 158.0.0 temporary local runner. No new application dependencies.
- npm run lint, npm run typecheck, npm test (106/106; 13 files), npm run build, python3 scripts/check-export.py (21 canonical URLs and all 16 tools), git diff --check passed. Each of the 21 browser scenarios passed individually; see evidence/U08-resume-final2.
- Real 100k combined-row fixture (50k+50k) generated only <=100 visible Studio review rows at any one time; keyboard next page checked exact ID100. Blocked diagnostic exported schemaVersion 1 and counts total=50000, ready=0, unchanged=49999, blocked=1, conflict=0. No off-origin traffic in scenario.
- Paired Node engine benchmark, optional intelligence off, same device, alternating order, 3 warmups per engine + 5 samples per size:
|Total rows|V1 median ms|Current V1.1 median ms|Delta|
|---:|---:|---:|---:|
|1,000|4.642|3.619|-22.04%|
|10,000|38.571|28.545|-25.99%|
|50,000|151.189|160.454|+6.13%|
|100,000|293.444|308.453|+5.12%|
All measured median regressions under 20%; not user-device/field measurements. Raw timings in evidence/U08-resume-final2/paired-timings.jsonl. Exact isolated tests; screenshots and prior baseline preserved.

## Acceptance accounting, not certification
The historical V1 baseline ledger stays unchanged (45 PASS, 91 NOT_RUN, 6 BLOCKED). Current V1 ledger (v1-current-acceptance.csv) has 127 PASS, 9 PARTIAL, 6 BLOCKED; updated V1.1 ledger has 89 PASS, 7 PARTIAL. Across the 238 requirements: 216 PASS, 16 PARTIAL, 6 BLOCKED. No remaining NOT_RUN statuses, but partials remain unclosed. Direct test references and limitations recorded per case. Partial legacy lineage reflects the optional new extension; no claim that V1 basic mode has expanded evidence. No blanket security or accessibility certification.
Remaining limitations: exact max-bound cancellation and all caps separately, independent adversarial/security review, idempotent re-delete of same profile, full no-fake-metrics audit, all keyboard controls/all network paths, actual 50 MiB IndexedDB quota transaction across projects, expanded screenshot coverage. No authorized Shopify test store, Shopify adapter remains OFF. No public deployment or push; founder and independent human reviewer still required.

Rollback: original V1 baseline and prior V1.1 candidate a9cf906 remain in Git history. Use a separate checkout or supplied static build, retain separate history namespace. No destructive restore/production update.
