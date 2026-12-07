# MBP16 — Security/privacy
Stage: M08
Implementation: Hostile files, URL handling, storage races, no leakage, dependencies/headers.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP16-AC01: Malformed CSV/XLSX/JSON or oversize → Reject under inherited/new caps.
- MBP16-AC02: Nested prototype or code → Reject; no execution/pollution.
- MBP16-AC03: Product link/image URL with malicious scheme/userinfo → Local failure; no automatic navigation/fetch.
- MBP16-AC04: Unique merchant data sentinel in requests/logs → No merchant leakage or external processing.
- MBP16-AC05: Cross-tab clear/plan revision race → Atomic result or explicit blocked state.
- MBP16-AC06: Dependency and header audit → Record and resolve mandatory findings.
- MBP16-AC07: Protected Shopify guard bypass request → Blocked; existing adapter unchanged.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
