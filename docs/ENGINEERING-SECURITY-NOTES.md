# Engineering notes: privacy, security and validation

These are maintainer review reminders, not independent security certification. Consult the normative security and domain contracts before changing safety behavior.

## Trust boundaries

| Boundary | Required behavior |
| --- | --- |
| Imported CSV/XLSX and local profile JSON | Treat content as hostile; validate the schema, cell types and limits; reject unsupported or ambiguous structures. |
| Worksheet and archive processing | Check actual decompressed resource consumption, unsupported formulas and active content. Never trust extension or MIME alone. |
| Worker requests and responses | Use explicit operation names, request IDs and revisions; discard stale results and release resources on completion or cancellation. |
| UI and downloadable reports | Render data as text; avoid executable spreadsheet cells, unescaped markup and unsafe filenames. |
| Local storage | Opt-in settings and profiles only as permitted; disclose browser-profile access and provide explicit clearing controls. |
| Export | Revalidate the current digest, requested scope, protected identity and approval immediately before serialization. |

## Common failure scenarios

- SKU values like 000123 must retain their original text. A leading zero or change in case is not an automatic equality rule.
- Do not execute or silently interpret cells beginning with formula characters. Machine artifacts and human-readable reports have different requirements.
- A duplicate or contradictory identity match blocks inclusion until resolved through an approved explicit procedure.
- Missing rows, negative prices, incompatible currency and ambiguous numeric identity must not become automatic catalog changes.
- Closing or switching a run must invalidate outstanding work; denied storage must not prevent unrelated supported local tasks.
- Report, staging and Shopify adapter outputs must be labeled distinctly. A report is not a verified store import.

## Practical privacy checks

Use synthetic fixtures when reviewing with other people. Inspect browser requests during file selection, parsing, review and download; check that commercial contents, local filenames, identifiers and digests are not placed in URLs or sent to remote services. Verify production security headers and check that preview indexing is restricted as specified.

Do not treat browser storage as encrypted or account-isolated unless those guarantees are separately implemented and verified. A local clear action cannot retrieve or delete files already downloaded by the user.

## Release boundary

A feature flag or a passing automated check is not independent certification. Record actual test evidence, open findings and the intended rollback. The Shopify adapter has a separate release flag and evidence requirements; do not enable or expand commerce output based on this note.

References: [F10 security](../frameworks/F10-SECURITY.md), [threat model](../verification/THREATS.md), [persistence contract](../contracts/API-PERSISTENCE.md), [Shopify export contract](../contracts/SHOPIFY-EXPORT.md), [BP24](../blueprints/BP24.md).
