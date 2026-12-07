# Market research and official evidence (2026-12-07)
| Source | Verified behavior | Design implication |
|---|---|---|
| Shopify official product CSV guide | Overwriting matches by handle; blank fields and omitted dependencies can harm data/variants | Keep prior narrow cost-only guard; show dependency risks, do not generate new Shopify uploads |
| WooCommerce core importer/exporter | Maps CSV columns, updates by ID/SKU and version-specific variation behavior | Distinguish exporter dialects and store-local IDs; no assumption of safe update |
| Google Merchant Center product data spec | Attribute and context-specific requirements; landing page, policy, shipping and other external requirements | Local subset checks only, explicitly mark external/unsupported obligations unknown |
| DataFeedWatch feed review | Detects missing, duplicate and invalid product data; channel mapping | Provide merchant-friendly channel gap reports and remapping |
| Matrixify migration guidance | Dry-run conversion/report before actual import | Rehearse migration locally, make actual import separate and unverified |

Official URLs:
- https://help.shopify.com/en/manual/products/import-export/import-products
- https://woocommerce.com/document/product-csv-importer-exporter/
- https://support.google.com/merchants/answer/7052112
- https://support.google.com/merchants/answer/6324507
- https://www.datafeedwatch.com/blog/feed-review
- https://matrixify.app/tutorials/migrate-products-from-magento-to-shopify/

Do not assert these competitors lack our features or that our software is objectively superior. Free, local preparation with conservative evidence and no third-party credentials is our positioning hypothesis. Test with five consenting merchants using synthetic/sanitized data: first successful check, time to find appropriate tool, remap success, correctly naming limitations, migration gap understanding, willingness to return. No fabricated interviews, adoption claims or traffic forecasts. Maintain a dated source-to-rule registry and independently verify official docs again at implementation, including version/context constraints.
