# Release gates — initially NOT RUN
Record commit, environment, command, results, fixture hashes, reviewer, limitations and rollback. Never mark a gate passed without actual evidence.

| Gate | Evidence required | Initial status |
|---|---|---|
| G0 Foundation | Static-compatible scaffold, pinned stack ADR, worker/XLSX spike, CI | Not run |
| G1 Data | BP01–03/07/20 tests, bounds, typed money, cancellation, archive safety | Not run |
| G2 Core | BP04–06/08–10/12, golden fixtures, deterministic diffs, no unsafe export | Not run |
| G3 Workflow | BP11/13–16/23, real-file Studio, stale approval, profile and network tests | Not run |
| G4 Shopify | BP21 verified adapter and authorized test-store round trip; flag off otherwise | Blocked pending store access |
| G5 Public | T01–T10, BP17/19, accessibility, SEO, network and limits | Not run |
| G6 Local lifecycle | BP18/22, accountless access, reset/delete, portable recovery, cross-tab and network checks | Not run |
| G7 Production | BP24, independent security review, performance, static hosting headers, rollback, privacy/terms, support, customer validation or recorded override | Blocked pending evidence |

Public launch: all mandatory tests pass or affected functionality excluded by approved scope change; critical/high issues resolved; Shopify flag verified or excluded with honest UI; local storage disclosures/deletion tested; static asset and privacy review; founder approval recorded. No payment or account prerequisites. Customer interviews, repeat-use pilots and competitor testing remain open. Private alpha synthetic only until data handling reviewed. Rollback triggers: unintended catalog changes, data leakage, stale approvals, critical errors. Disable feature or rollback static deployment; never modify live merchant data.
