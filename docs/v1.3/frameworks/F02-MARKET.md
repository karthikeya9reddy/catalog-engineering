# Competitive evidence and validation plan
Official docs checked during preparation. Competitor features are documented, not independently benchmarked; absence is not asserted.
| Reference | Observed capability | V1.3 decision |
|---|---|---|
| OpenRefine | Facets to explore values and interactive clustering with approval | Use exact facets and conservative suggestions; approve supplier metadata edits individually or as an explicitly scoped patch |
| Great Expectations | Organizes data expectations into reusable suites | Extend our existing typed rule system, with transparent denominators and versioned evidence |
| Frictionless Table Schema | Describes field constraints and key structures | Add a CE-native schema contract, text identity preservation and exact composite uniqueness; no claim of Frictionless interoperability |
| Soda | Contract-driven testing and quality metric trends | Compare manually captured, comparable local summaries; no cloud or real-time monitoring claims |
Sources:
- https://openrefine.org/docs/manual/facets/
- https://openrefine.org/docs/manual/cellediting/
- https://docs.greatexpectations.io/docs/core/define_expectations/organize_expectation_suites/
- https://specs.frictionlessdata.io/table-schema/
- https://docs.soda.io/

Differentiation hypothesis: free, accountless browser-local quality + deterministic commerce review and reusable workflows. Validate with at least five consenting merchants using synthetic or appropriately sanitized files. Observe repeated import, wrong header detection, issue triage, safe repair and understanding of diagnostic versus store-import files. Record actual task completion, time to remediate, false-positive and missed anomalies, understanding, requests and repeat-use intent. No fabricated demand, ranking, claimed exclusive feature, or certification.
