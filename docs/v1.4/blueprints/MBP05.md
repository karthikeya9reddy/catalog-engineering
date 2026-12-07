# MBP05 — Google Merchant Center profile
Stage: M02
Implementation: Validate scoped online product data subset; track missing and external conditions.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP05-AC01: g1 synthetic record → Implemented basic checks pass, external requirements remain unknown.
- MBP05-AC02: g2 missing title and javascript URL → Local failure and no URL execution.
- MBP05-AC03: g3 missing image link and mismatched currency → Local failure when scoped requirements verified.
- MBP05-AC04: Conditional variant/category requirements unclear → UNKNOWN with reason.
- MBP05-AC05: Duplicate item ID or parent-group ambiguity → Exact diagnostic, no normalization.
- MBP05-AC06: Request image/landing-page verification → External unknown, zero network fetch.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
