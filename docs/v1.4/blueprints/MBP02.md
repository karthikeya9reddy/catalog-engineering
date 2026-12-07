# MBP02 — Engine boundaries
Stage: M01
Implementation: Use typed shared adapters and one active worker; immutable source handles and cancellation.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP02-AC01: Read same file via existing and readiness path → Parser and canonical identity/money parity.
- MBP02-AC02: Unknown worker operation → Reject without execution.
- MBP02-AC03: Input edited while check runs → Cancel and ignore old response.
- MBP02-AC04: New features disabled → Old flows remain unchanged.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
