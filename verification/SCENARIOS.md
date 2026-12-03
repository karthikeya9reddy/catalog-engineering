# Benchmark and golden fixture plan
Codex creates fixtures and expected results independently before implementing engines. Synthetic only. Use header aliases defined in test adapter; Shopify golden uses official sample and actual test-store export.

| Scenario | Input | Expected |
|---|---|---|
| G01 exact match | baseline A001 cost 20.00; supplier trusted A001 23.00 USD | +300 minor units, +15%, test threshold 1500 bps PASS |
| G02 threshold | same baseline, cost 23.01 | +15.05%, BLOCK at 1500 bps |
| G03 conflict | A001 supplier A 22, B 23 | two alternatives, no auto-choice, block until selection |
| G04 protected | same cost update plus changed barcode/option | BLOCK; no import file |
| G05 identity | SKU points A001, GTIN points A002 | ambiguous/contradiction, BLOCK |
| G06 unknown | unmatched supplier SKU | explicit exclusion possible with reason; no new product |
| G07 absence | baseline A002 absent from supplier | baseline preserved; no deletion |
| G08 schema drift | price USD changed to EUR header | pause/reconfirm; no implicit conversion |
| G09 zero | 0 to 1.00 with percentage rule | BLOCK; no division by zero |
| G10 CSV | BOM, quoted multiline, 00123; malformed and ragged variants | preserve valid; invalid file blocked |
| G11 XLSX | text ID, numeric identity, formula/cached value, oversized compressed archive | text preserved, unsafe cases reject |
| G12 XSS/formula | header script payload, formula-like string | text only; unsafe machine export rejected |
| G13 stale approval | approve then modify rule/source | revision increments, output invalidated |
| G14 profiles | save config, reload with changed supplier | remap/reconfirm; no stale decisions |
| G15 Shopify | test-store default and multi-variant cost-only fixture | before/after only permitted cost changes; variant IDs unchanged |
| G16 local lifecycle | fresh browser, project switch, malformed backup, clear-all with two tabs | all features open; no stale approval; safe restore rejection and clear |
| G17 resource | 1k/10k/50k/100k records, wide rows, duplicates | measured times/memory, bounded behavior, cancellation |
| G18 privacy | run every file operation while intercepting network | no catalog bytes/metadata leave processing boundary |

Competitive validation (not executed): test Matrixify, RowMapper, PriceListPilot, ImportProof, MicroPIM with supported equivalent cases, record plan/date/feature availability, elapsed hands-on time, errors missed, incorrect matches, steps to repeat and report quality. Unsupported is not a failure if out of product scope; no claims of superiority without measured evidence. Use authorized test accounts only. Interview workflow and repeat-use interest; willingness to pay is optional future research.
