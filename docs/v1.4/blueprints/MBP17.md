# MBP17 — Release and rollback
Stage: M08
Implementation: Full regression, evidence, independent review, release flags and authorized deployment.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP17-AC01: All mandatory test records → Actual commands, commit, expected/actual and artifacts.
- MBP17-AC02: Mandatory failure or missing independent review → Block affected production release; no false certification.
- MBP17-AC03: Rollback old static build → Previous local config and routes preserved.
- MBP17-AC04: Profile disabled → Safe fallback, prior tools intact.
- MBP17-AC05: No Shopify test-store proof → Cost-only adapter OFF.
- MBP17-AC06: Applicable authorization plus passed gates → Deploy only approved target, smoke test; otherwise no deploy.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
