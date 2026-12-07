# QBP16 — Performance and cancellation
Stage: Q07
Implementation: Profile/index in existing worker, enforce optional budgets, measure baseline parity.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP16-AC01: Max supported file/row/cell fixture → Bounded processing, honest coverage, no silent truncation.
- QBP16-AC02: Cancel active profile/index → Target UI <=1s; stale responses excluded.
- QBP16-AC03: Five warmed baseline comparison → Resolve or explicitly accept >20% median regression.
- QBP16-AC04: Distinct budget exhaustion → Only optional metrics stopped; original workflows intact.
- QBP16-AC05: Low-memory/hidden-tab/offscreen → Release temporary handles; no needless animation work.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
