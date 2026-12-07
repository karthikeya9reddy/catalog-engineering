# QBP07 — Repair suggestions and plan
Stage: Q04
Implementation: Allowlisted descriptive metadata ops on isolated draft, explicit before/after rows and collision warnings.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP07-AC01: TRIM category row 1 → Proposal only until explicitly approved.
- QBP07-AC02: SKU or cost patch request → Reject regardless of user role label.
- QBP07-AC03: Unknown/unmapped field → Ineligible.
- QBP07-AC04: Same normalized descriptive label → Explain grouping; no identity merge.
- QBP07-AC05: Plan over 10k cells or replacement bytes cap → Reject entire plan; no hidden subset.
- QBP07-AC06: Selected filter differs from planned scope → Show exact plan rows, do not mutate filter silently.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
