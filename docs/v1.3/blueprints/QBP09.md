# QBP09 — Candidate export gate
Stage: Q04
Implementation: Diagnostic output versus safe derived supplier candidate; explicit local download; inherited export checks.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP09-AC01: Source bytes after repair → Identical source hash.
- QBP09-AC02: Blocking schema/rule or structural failure → Diagnostics only.
- QBP09-AC03: Protected field changed or row removed → Reject candidate even if custom rules pass.
- QBP09-AC04: Formula-like metadata value → Inherited unsafe-cell guard rejects candidate.
- QBP09-AC05: Clean validated candidate → Filename and manifest clearly NOT_FOR_STORE_IMPORT.
- QBP09-AC06: Attempt Shopify route or automatic input promotion → Reject; separate fresh user-selected input required.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
