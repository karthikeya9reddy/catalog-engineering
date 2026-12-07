# QBP10 — Relationship analyzer
Stage: Q05
Implementation: Shared exact indexes, parent/reference validation, diagnostics and bounded presentation, no automatic match.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP10-AC01: P999 child missing exact reference → One orphan with explicit binding.
- QBP10-AC02: Two parent rows same label different keys → Remain distinct, no merge.
- QBP10-AC03: Same SKU across separate suppliers → Not global duplicate without shared namespace.
- QBP10-AC04: Exact parent key duplicated → Ambiguous reference diagnostic.
- QBP10-AC05: Explicit parent cycle → Cycle reported without guessing or deleting.
- QBP10-AC06: Index/edge cap exceeded → Partial/unavailable declared; no full graph claims.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
