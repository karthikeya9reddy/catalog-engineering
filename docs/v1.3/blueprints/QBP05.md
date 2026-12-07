# QBP05 — Schema designer
Stage: Q03
Implementation: Typed schema with local mapping and role protection, versioned configuration and explicit export/import.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP05-AC01: Composite tuple with delimiter-like characters → Canonical encoding avoids collision.
- QBP05-AC02: Identity field specified DECIMAL → Reject schema.
- QBP05-AC03: Protected field mislabeled metadata → Role registry prevents repair bypass.
- QBP05-AC04: Required field not mapped → Blocking diagnostic.
- QBP05-AC05: Duplicate field IDs or dangling key refs → Reject atomically.
- QBP05-AC06: Import valid portable schema → New draft local IDs, no raw data or approvals.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
