# QBP06 — Quality rules
Stage: Q03
Implementation: Extend shared evaluator with enumerated kinds; exact parameters, applicability and coverage.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP06-AC01: Category required fixture → One missing row failure.
- QBP06-AC02: Unique SKU fixture → 2 affected rows,1 duplicate group.
- QBP06-AC03: Threshold equals boundary → Inclusive exact result.
- QBP06-AC04: Invalid share 1/5 at 2000 bps → Exact PASS at inclusive maximum.
- QBP06-AC05: Zero denominator or missing required reference → NA; blocking NA stops.
- QBP06-AC06: Unknown rule or user regex/code → Reject.
- QBP06-AC07: Mandatory rule downgrade attempt → Reject; system rule intact.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
