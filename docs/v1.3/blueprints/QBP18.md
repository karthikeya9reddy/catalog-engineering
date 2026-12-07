# QBP18 — Release and rollback
Stage: Q08
Implementation: Full inherited + delta verification, staging, flags, independent review and authorized deploy.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP18-AC01: All mandatory evidence → Record commit, command, expected/actual, fixture hash and result.
- QBP18-AC02: Failed mandatory gate → Block affected release; safe tested flag-off only for optional features.
- QBP18-AC03: Rollback static build → Previous features/config accessible; no destructive migration.
- QBP18-AC04: Shopify proof unavailable → Cost-only adapter OFF; no new import claims.
- QBP18-AC05: No authorization for target → No deployment.
- QBP18-AC06: Applicable authorization plus passed gates → Deploy target and verify smoke checks.
- QBP18-AC07: Independent security review unavailable → Do not claim release-ready; report blocker.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
