# MBP12 — Readiness reports
Stage: M06
Implementation: Versioned report with evidence, scopes, checked/unknown counts and optional consented detail.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP12-AC01: Complete local checks with external unknowns → Report scope and limits, no approval claim.
- MBP12-AC02: Incomplete run → Coverage and limitations visible.
- MBP12-AC03: Default summary → No raw source data or filenames.
- MBP12-AC04: Opted-in detail → Bounded escaped text and formula-safe serialization.
- MBP12-AC05: Edited inputs after report preview → Require rerun before download.
- MBP12-AC06: Imported report presented as approval → Reject approval; read-only unverified evidence.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
