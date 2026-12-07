# QBP03 — Advanced import wizard
Stage: Q02
Implementation: Explicit local file/sheet/header choices, bounded preview and provenance; preserve inherited format limits.
Dependencies: Q01 and relevant preceding roadmap gates. Apply normative contracts and inherited safeguards.
Acceptance requirements:
- QBP03-AC01: CSV with preamble and proposed header → Show candidate and ignored row count; explicit selection.
- QBP03-AC02: XLSX multiple supported sheets → Require explicit sheet selection, obey caps.
- QBP03-AC03: Duplicate or empty headers → Flag and require supported correction; no silent rename.
- QBP03-AC04: 001 vs 1 → Preserve distinct raw text values.
- QBP03-AC05: Malformed quoted or short record → Reject or expose inherited missing-cell semantics.
- QBP03-AC06: Unsupported encoding/archive/remote URL → Safe error; no new fetch or execution.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
