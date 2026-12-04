# V1.1 delta registry
Inherited V1 blueprints remain applicable.

| ID | Module | New dependencies | Inherited references |
|---|---|---|---|
| [I01](I01.md) | Baseline protection and compatibility | none | BP19,BP23,BP24 |
| [I02](I02.md) | Explainable candidate matching | I01 | BP04,BP20 |
| [I03](I03.md) | Verified crosswalk confirmation | I02 | BP03,BP04,BP13 |
| [I04](I04.md) | Advanced offer conflicts and batch review | I01 | BP05,BP09,BP23 |
| [I05](I05.md) | Schema drift intelligence | I01 | BP01,BP03,BP13 |
| [I06](I06.md) | Variant relationship diagnostics | I01 | BP08,BP12 |
| [I07](I07.md) | Detailed field lineage | I03,I04 | BP06,BP09,BP11 |
| [I08](I08.md) | Reusable advanced test suites | I06,I07 | BP10,BP12,BP14 |
| [I09](I09.md) | Reviewed-run local history | I07,I08 | BP14,BP16,BP22 |
| [I10](I10.md) | Studio intelligence integration | I03,I04,I05,I06,I07,I08,I09 | BP18,BP23 |
| [I11](I11.md) | Export and privacy integration | I10 | BP15,BP16,BP21,BP22 |
| [I12](I12.md) | Upgrade release verification | I11,T11,T12,T13,T14,T15,T16 | BP24 |
| [T11](T11.md) | Schema Drift Comparator | I05 | BP17,BP19 |
| [T12](T12.md) | Product Identity Inspector | I02,I03 | BP17,BP19 |
| [T13](T13.md) | Supplier Conflict Analyzer | I04 | BP17,BP19 |
| [T14](T14.md) | Cost Change Risk Scanner | I08 | BP17,BP19 |
| [T15](T15.md) | Variant Relationship Inspector | I06 | BP17,BP19 |
| [T16](T16.md) | Catalog Quality Report | I07,I08,I06 | BP17,BP19 |
