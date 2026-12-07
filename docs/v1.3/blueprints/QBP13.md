# QBP13 — Workflow integration
Stage: Q06
Implementation: Optional typed QUALITY_CHECK after MAP_FIELDS in recipe v2; existing worker gates.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP13-AC01: V1 recipe schemaVersion 1 → Compile/run unchanged.
- QBP13-AC02: Valid v2 quality step → Checks before reconcile using pinned schema/suite.
- QBP13-AC03: Missing ref, duplicate step, or wrong placement → Compile rejects.
- QBP13-AC04: Blocking rule FAIL/NA → Stop before reconcile, diagnostics available.
- QBP13-AC05: WARN acknowledged then suite revised → Fresh acknowledgment required.
- QBP13-AC06: Recipe attempts automatic repair or imported execution → Reject unknown step.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
