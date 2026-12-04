# New independent synthetic fixtures
Create fixture inputs and expected outputs before implementing. These are test requirements, not executed tests.
| ID | Case | Expected |
|---|---|---|
| H01 | Unmatched offer title USB C Cable 2m, baseline same normalized title, no brand/model | score 70, suggestion only |
| H02 | H01 plus exact brand and model | score 100, still unmatched until confirmed |
| H03 | Same title, contradictory verified valid identifiers | cannot accept; preserve hard blocker |
| H04 | Two identical scored candidates | stable canonical order, no auto-accept |
| H05 | 10k common-token candidates and cancel | bounded scan, incomplete label, no stale mutation |
| H06 | Two offers cost 22.00 vs 24.00, qty 10 vs 20 | two alternatives; no sum; explicit keep or selection |
| H07 | Header Cost_USD -> Cost_EUR, declared currency change | block on declared mismatch, no conversion |
| H08 | Header reorder, unique case/spacing rename, type sample 200 rows | separate drift types; no auto-remap |
| H09 | Variant tuples across two handles; duplicate within first | only within first duplicate blocked |
| H10 | 4 eligible variants, one changed | count=1, 2500 bps; 2499 limit fails |
| H11 | No eligible variants | share NA, required BLOCK not passed |
| H12 | Zero old cost, positive new cost | percentage rule cannot pass |
| H13 | New cost 23.00 after 20.00 baseline | threshold 15% passes, 23.01 fails |
| H14 | Change cost with missing source reference | lineage blocks release |
| H15 | Save historical summary then compare detail | missing detail not deletion; no approval reuse |
| H16 | 21st saved record with cap 20 | reject without eviction |
| H17 | Malicious JSON/unknown schema/overlimit bundle | reject atomically |
| H18 | Clear history with two tabs and blocked transaction | invalidate runs, report incomplete until success |
| H19 | Change source/rule after approval | invalidate both approval and pending exports |
| H20 | Restore V1 config in new version and rollback | old V1 profiles usable, history isolated |
| H21 | Intercept requests during all new operations | no user file, metadata, history or hashes transmitted |
| H22 | Threat payloads in titles, headers and saved reports | render as text, no execution, unsafe import rejected |
