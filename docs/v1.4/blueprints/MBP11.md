# MBP11 — Analysis projection
Stage: M05
Implementation: Produce explicit non-native diagnostic projection only; source/order preserved, reparse and safe serialization.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP11-AC01: Projection after mapping → CE_ANALYSIS columns, manifest and NON-IMPORT label.
- MBP11-AC02: Unrepresented field → Loss declared, source retains value.
- MBP11-AC03: Formula-like value → Refuse unsafe projection; diagnostics available.
- MBP11-AC04: Attempt platform-native header/order or upload → Reject; no native export.
- MBP11-AC05: Changed source or map after preview → Reject stale output.
- MBP11-AC06: Reparse projection → Row count/order and mapped values match verified preview.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
