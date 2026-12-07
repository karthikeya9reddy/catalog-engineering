# QBP02 — Shared engine adapter
Stage: Q01
Implementation: Reuse parser, diagnostic, policy, identity and worker contracts; typed allowlisted commands, revision-bound state.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP02-AC01: Same source existing tool vs new adapter → Canonical parse output matches.
- QBP02-AC02: Unsupported worker message → Reject without execution.
- QBP02-AC03: Edit source during profile worker → Abort old request and discard stale reply.
- QBP02-AC04: Optional feature disabled → Existing workflows unchanged.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
