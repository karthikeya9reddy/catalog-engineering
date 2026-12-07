# MBP08 — Channel readiness evaluator
Stage: M04
Implementation: Shared typed rules, exact counts and applicability, scoped checked states and stale invalidation.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP08-AC01: All implemented checks pass → CHECKED_PASS scoped to local checks; prominent external unknowns.
- MBP08-AC02: Missing required mapping → INCOMPLETE with affected field.
- MBP08-AC03: Zero eligible rows → No overall passed readiness; explain empty scope.
- MBP08-AC04: Unsupported context or interrupted run → INCOMPLETE; coverage explicit.
- MBP08-AC05: Duplicate diagnostics same row → Distinct row count separate from event count.
- MBP08-AC06: Change profile version or context → Invalidate current results.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
