# QBP11 — Local version explorer
Stage: Q05
Implementation: Opt-in aggregate summaries, strict comparability, bounded persistence separate from reviewed history.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP11-AC01: Default profile run → No history persisted.
- QBP11-AC02: Save summary with consent → Aggregate counts only, no source rows/names/top values.
- QBP11-AC03: 1/5 invalid vs 2/10 invalid → 0 percentage-point difference; both denominators.
- QBP11-AC04: Changed schema or rule revision → Noncomparable, no trend.
- QBP11-AC05: Zero denominator → NA, no connecting trend line.
- QBP11-AC06: Import summary → New IDs, imported/unverified label, never approval.
- QBP11-AC07: Quota or count cap → Prior records intact, no silent eviction.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
