# QBP04 — Data profiler
Stage: Q02
Implementation: Column missing/blank/type counts and exact bounded facets and statistics; display coverage.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP04-AC01: Supplier category fixture → 4 nonblank,1 empty,4 distinct,0 missing.
- QBP04-AC02: Fixture cost column → min 0 max 23 sum 79 mean 15.8.
- QBP04-AC03: Identity 001 and 1 → Identity remains TEXT; no numeric conversion.
- QBP04-AC04: Missing vs empty vs spaces → Disjoint counts, or explicit unknown if parser cannot distinguish.
- QBP04-AC05: Constant numeric column → Single inclusive bin.
- QBP04-AC06: Distinct index budget exhausted → Distinct/top values unavailable, other metrics still valid.
- QBP04-AC07: Zero rows → NA ratios, no fabricated 100 percent.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
