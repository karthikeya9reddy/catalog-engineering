# QBP17 — Security and privacy audit
Stage: Q08
Implementation: Hostile data, storage race, dependency review, network checks and static headers.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP17-AC01: Malformed archive or oversized JSON → Reject under applicable caps.
- QBP17-AC02: Nested constructor/prototype key → Reject safely, no pollution.
- QBP17-AC03: HTML/script/URL in raw data → Render text, no execution/fetch.
- QBP17-AC04: Unique merchant-data sentinel in browser network/logs → No leak.
- QBP17-AC05: Clear all across tabs → Clear or explicitly report blocked deletion.
- QBP17-AC06: Storage quota/revision race → Atomic failure; previous records intact.
- QBP17-AC07: Dependency and headers review → Evidence and resolved mandatory findings.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
