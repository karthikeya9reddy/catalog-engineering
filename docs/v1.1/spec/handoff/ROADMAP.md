# Upgrade execution plan (U01–U08)
| Stage | Work | Dependencies |
|---|---|---|
| U01 | I01: repository baseline and compatibility audit | actual V1 repo |
| U02 | I02/I03: suggestion engine and explicit crosswalk | U01 |
| U03 | I04/I05/I06: conflicts, drift, variants | U01 |
| U04 | I07/I08: detailed lineage and policy suites | U02,U03 |
| U05 | I09: local reviewed-run history | U04 |
| U06 | I10/I11: integrated Studio, export and privacy safeguards | U05 |
| U07 | T11–T16: additional free public tools | relevant engine modules |
| U08 | I12: complete release/readiness review | U06,U07 |
Execute autonomously in dependency order with real checkpoints and full V1 regression after each stage. If external gate unavailable, keep only affected feature disabled and continue independent work. No runtime code in this package. Reuse current repository stack and designs. Do not create a new application.
