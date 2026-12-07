# QBP08 — Repair apply and rollback
Stage: Q04
Implementation: Atomic patch validation and apply, undo/redo deltas, revalidation and revision invalidation.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP08-AC01: Approve row 1 TRIM and row 3 collapse → Two exact approved edits; all other cells unchanged.
- QBP08-AC02: Source changes after preview → Reject stale patch.
- QBP08-AC03: One operation invalid in a multi-cell plan → No partial commit.
- QBP08-AC04: Undo then redo → Restore and reapply exact values; new revisions.
- QBP08-AC05: Undo then different edit → Redo branch discarded with notice.
- QBP08-AC06: Undo budget reached → Explicit discard/new session required; no silent history loss.
- QBP08-AC07: Apply successful patch → Re-run affected rules; invalidate current evidence.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
