# Threat model and security verification
Assets: confidential supplier costs, product identity, correct release, local profile configurations. Boundaries: untrusted local files -> parser worker -> typed engine -> review -> downloaded file; browser -> static hosting for assets only. No raw data or project metadata crosses the network boundary. Threat owners: Codex implements, founder/human reviewer approves.

| Threat | Control | Required verification |
|---|---|---|
| Malicious XLSX/ZIP, oversized input | Bounded decompression, type checks, no formula/macro/link execution, worker termination | Bomb fixture and memory/cancel test |
| XSS in headers/cells/profile | Text-only rendering, schema validation, CSP, no HTML evaluation | Payload displayed as text, no network/DOM execution |
| CSV formula injection | Reject ambiguous machine output, safe human report; no silent identifier rewrite | =,+,-,@ and whitespace/control prefix fixture |
| Wrong identity/cost | Exact namespace/crosswalk, typed money, ambiguity block | Contradicting SKU/GTIN, zero cost, rounding |
| Stale run/approval | Revision/digest, worker cancellation, gate recheck | Edit after approval, late worker message |
| Supplier impersonation/schema drift | Confirm source identity and schema, no inferred semantics | Same headers different supplier, renamed columns |
| Catalog corruption | Allowlist cost-only, adapter flag, test-store round trip | Protected fields and variant IDs before/after |
| Raw file exfiltration | No processing network, no analytics/private scripts | Intercept all requests during file import/export |
| Local profile privacy | Opt-in, project scope, clear storage, no raw rows | Reset/delete/quota and shared-device disclosure |
| Cross-project contamination | Local project scope, revision checks, reset workers | Switch project and late worker reply tests |
| Malicious profile backup | Strict schema, bounded JSON, atomic restore | Invalid version and oversized backup tests |
| Unintended network or unsafe embed | Static hosting, CSP, frame-ancestors, no remote APIs | Inspect deployed headers and intercept requests |
| Supply chain | Pin lockfile, license/vulnerability review, no install scripts unreviewed | CI audit + human review |
| Logs/backup leakage | No application telemetry, disclose host access logs, local backup validation | Inspect network and backup, deletion evidence |

Residual risks: malicious browser extensions or device users, tampered client code, stale Shopify baseline, unmarked supplier unit changes, static host outage and unknown platform behavior. Disclose; do not promise perfect privacy or data safety. Release blocked for critical/high unmitigated safety/security issues. No real customer files until review.
