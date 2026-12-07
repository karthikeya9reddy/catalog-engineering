# MBP04 — Shopify and WooCommerce profiles
Stage: M02
Implementation: Reuse Shopify validator; version-scoped WooCommerce local checks only; no new native output.
Dependencies: M01 and relevant preceding roadmap gates; apply normative contracts and inherited safeguards.
Acceptance requirements:
- MBP04-AC01: Shopify known source dialect → Reuse validator and exact supported dependency evidence.
- MBP04-AC02: Shopify overwrite with blank protected field or missing option dependency → Flag risk; no new import file.
- MBP04-AC03: WooCommerce duplicate SKU/ID or parent conflict → Local diagnostic with row evidence.
- MBP04-AC04: WooCommerce unknown version → Version-specific checks UNKNOWN.
- MBP04-AC05: Different store-local IDs → No inferred identity cross-store.
- MBP04-AC06: Native platform output request → No new Shopify/WooCommerce import serializer.
Done requires actual acceptance evidence, inherited regression, reversible checkpoint and documented limitations.
