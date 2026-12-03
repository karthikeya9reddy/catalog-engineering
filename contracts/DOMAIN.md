# Domain contract — normative
All serialized artifacts have schemaVersion, stable opaque ID, project scope and revision. IDs are strings; unknown fields rejected on untrusted imports. Canonical JSON digest SHA-256 over sorted keys, deterministic row ordering, excluding timestamps/random run IDs; include engine and adapter version, baseline and source content hashes, mapping/rule revisions, decisions and warnings. Never reuse a digest for changed data. No raw file hash sent to server.

| Record | Required fields / invariants |
|---|---|
| SourceSnapshot | id, supplierId (or baseline), contentHash, fileType, sheet, headerSignature, ordered raw rows; source row ordinal and cell type; immutable |
| MappingProfile | id, supplierId, revision, headerSignature, explicit field map, identity namespace/crosswalk, currency, unit, sheet selector; no raw rows |
| RawCell | sourceId, row (1-based physical/logical record documented), column, type, text; missing distinct from empty; numeric identity cannot be reconstructed by guess |
| Money | currency in supported set, minorUnits decimal integer string; exact parse, reject negative/overflow >10^12 minor units; round half away from zero only on explicit transform |
| BaselineVariant | local key = handle + ordered option tuple (canonical encoding not delimiter concatenation), merchantSku/gtin exact text, cost, original row ref, protected original values |
| Offer | supplierId, supplierSku, optional GTIN/crosswalk, currency, cost, optional availableQty, source row; scoped source key; no cross-supplier stock aggregation |
| IdentityResult | source row, matched variant key OR ambiguous/unmatched/invalid, candidate keys, reasons; no guessed match |
| Decision | runRevision, variantKey, selected offer key or keep baseline or explicit excluded row, reason, source hash; invalidate on input/mapping changes |
| Rule | id, revision, kind enum, scope, typed parameters; no JS/SQL expressions |
| Change | variantKey, field, before, after, decision ref, lineage refs, rule IDs; absence of row is never deletion |
| Diagnostic | code, severity BLOCK/WARN/INFO, stage, source/row/field, message key, safe evidence, remedy; stable sort |
| TestResult | policy ID/revision, run digest, result PASS/FAIL/NOT_APPLICABLE, severity, affected keys, evidence |
| Approval | run digest, adapter version, acknowledged warning IDs, selected scope, timestamp, local user; no stale reuse |
| ExportManifest | kind STAGING or SHOPIFY_COST, input and output digests, adapter version, row counts, exclusions, policy results and review reference |

Run state machine: EMPTY -> IMPORTED -> MAPPED -> RECONCILED -> TESTED -> REVIEWED -> EXPORTED. Any upstream edit increments revision, resets dependent states and aborts outstanding worker tasks. BLOCK prevents REVIEWED/EXPORTED, except diagnostics-only download; explicit exclusion of unmatched supplier rows allowed with reason, visible count, no impact to baseline. Structural parse failure, invalid baseline, identity contradiction or protected-field mutation cannot be waived. Any unresolved conflicts on included variants block release. Keep baseline is valid decision. WARN requires acknowledgment bound to digest. All input revisions, rules and policy changes recompute outputs. Cancellation resets pending state; stale messages ignored. Export worker rechecks gate and digest immediately before serialization.

Identity precedence: validate baseline unique variant keys; duplicate SKU/GTIN across candidates => ambiguous even if first match exists. SKU trusted only when explicitly verified same namespace or crosswalk to unique baseline. GTIN check digit valid and exact text; no silent zero-padding equivalence; if both present and disagree, block. Unknown supplier SKU may match unique verified GTIN only if no conflicting crosswalk. No approximate auto-match. Matching only establishes candidate; not authenticity. Preserve multiple supplier offers and require explicit selection for conflicting values, even if one is cheaper. For identical proposed values, use stable source ordering and retain all lineage; user can keep baseline.

Test kinds: REQUIRED(field); UNCHANGED(field); NONNEGATIVE(field); MAX_INCREASE_BPS(cost, threshold integer 0..100000); CURRENCY_EQUALS(run currency); MAX_ABSOLUTE_DELTA(cost, integer minor units); optional MIN/MAX supplier quantity informational only. System identity/blank protection and validity non-disableable. Compare percentage with exact integer cross multiplication; zero baseline produces BLOCK when percentage applies and new >0, otherwise PASS if zero unchanged. Transform operations limited to trim nonidentity text, field rename through map, explicit cost multiplier rational numerator/denominator or offset minor units; round once at final cost, overflow and invalid negative rejected. No automatic price/stock mutation.
