# QBP14 — Quality reporting
Stage: Q06
Implementation: Versioned report with status/coverage, safe serialization and optional detail.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP14-AC01: Blocked source → SOURCE_DIAGNOSTIC status.
- QBP14-AC02: Valid derived draft → DRAFT_CANDIDATE_VALIDATED only after gate, not Shopify-ready.
- QBP14-AC03: Summary report → No raw data or confidential examples by default.
- QBP14-AC04: Opted detail → Correct provenance and escaped text; no script or unsafe formula.
- QBP14-AC05: Import forged report → Read-only unverified evidence; never approval.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
