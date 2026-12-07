# MBP07 — Reusable plans
Stage: M03
Implementation: Explicit config-only persistence; revision/version/dialect checks and portable imports.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP07-AC01: Save not consented → No persistence.
- MBP07-AC02: Export plan → No raw rows, filename, source hash or approvals.
- MBP07-AC03: Import compatible plan → New draft with remapped local IDs and confirmation.
- MBP07-AC04: Changed header signature → Require remap rather than auto apply.
- MBP07-AC05: Prototype key or unknown schema → Reject atomically.
- MBP07-AC06: Concurrent edit or quota cap → Prior records intact, no silent overwrite/eviction.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
