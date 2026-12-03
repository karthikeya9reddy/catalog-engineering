# Blueprint registry

All proposed; no application implementation in this package. Dependencies are blueprint prerequisites; shared framework contracts apply globally.

| ID | Feature/module | Dependencies |
|---|---|---|
| [BP01](BP01.md) | CSV/XLSX ingestion | none |
| [BP02](BP02.md) | Schema normalization | BP01 |
| [BP03](BP03.md) | Column mapping | BP01 |
| [BP04](BP04.md) | Identity resolution | BP02,BP03 |
| [BP05](BP05.md) | Multi-supplier reconciliation | BP04 |
| [BP06](BP06.md) | Transformations | BP02,BP05 |
| [BP07](BP07.md) | Validation/diagnostics | BP01,BP02,BP03 |
| [BP08](BP08.md) | Variant engineering | BP02,BP04 |
| [BP09](BP09.md) | Changesets | BP05,BP06,BP08 |
| [BP10](BP10.md) | Catalog test engine | BP09,BP12 |
| [BP11](BP11.md) | Field-level lineage | BP03,BP05,BP06,BP09 |
| [BP12](BP12.md) | Protected field policy | BP08 |
| [BP13](BP13.md) | Schema drift | BP01,BP03 |
| [BP14](BP14.md) | Profiles/workflow persistence | BP03,BP10,BP13 |
| [BP15](BP15.md) | Export gate and staging | BP09,BP10,BP11,BP12 |
| [BP16](BP16.md) | Audit report | BP09,BP10,BP11 |
| [BP17](BP17.md) | Shared public tools shell | BP01,BP07 |
| [BP18](BP18.md) | Accountless workspace lifecycle | BP14,BP23 |
| [BP19](BP19.md) | Public site/SEO | BP17 |
| [BP20](BP20.md) | Worker orchestration | BP01 |
| [BP21](BP21.md) | Shopify release adapter | BP08,BP15 |
| [BP22](BP22.md) | Local recovery and privacy controls | BP18 |
| [BP23](BP23.md) | Studio UI | BP05,BP09,BP10,BP14,BP15,BP20 |
| [BP24](BP24.md) | Security/operations release | BP18,BP19,BP20,BP21,BP22,BP23 |
| [T01](T01.md) | CSV inspector | BP01,BP07,BP17 |
| [T02](T02.md) | Shopify CSV validator | BP07,BP08,BP17,BP21 |
| [T03](T03.md) | Duplicate SKU finder | BP01,BP17 |
| [T04](T04.md) | Barcode validator | BP01,BP17 |
| [T05](T05.md) | CSV cleaner | BP01,BP17 |
| [T06](T06.md) | XLSX to CSV | BP01,BP17 |
| [T07](T07.md) | Catalog comparison | BP01,BP17 |
| [T08](T08.md) | Supplier price comparator | BP02,BP17 |
| [T09](T09.md) | Missing data detector | BP01,BP17 |
| [T10](T10.md) | Variant checker | BP08,BP17 |
