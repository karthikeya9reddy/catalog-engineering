# MBP06 — Semantic field mapping
Stage: M03
Implementation: Explicit source roles and per-channel maps; preserve exact source values, reasoned suggestions only.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP06-AC01: Two aliases for target field → Ambiguous, require explicit selection.
- MBP06-AC02: Supplier cost mapped to retail price → Require correct semantic field, no automatic substitution.
- MBP06-AC03: SKU 001 and 1 → Preserve distinct identity text.
- MBP06-AC04: Missing currency or availability meaning → Unmapped/unknown until explicitly resolved.
- MBP06-AC05: Mapping edits after completed check → Invalidate result and report.
- MBP06-AC06: Unsupported value transformation → Reject without source change.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
