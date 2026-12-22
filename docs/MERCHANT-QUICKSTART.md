# Try Catalog Engineering with synthetic files

These three short exercises use invented product records. Download each linked CSV from this repository (use GitHub's Download raw file option), select it in the linked free browser tool, and run the analysis. Use the files directly so a spreadsheet application does not transform identifiers such as `001` into `1`.

No account is required. Keep the original files unchanged. Reports help review inputs, but they do not certify Shopify imports or authorize changes to a live store. Use synthetic or non-sensitive data until independent privacy and security review is complete.

## 1. Find duplicate SKUs without changing their text

- Open the [Duplicate SKU Finder](https://catalog-engineering.pages.dev/tools/duplicate-sku-finder/).
- Select [duplicate-skus.csv](../tests/fixtures/merchant-quickstart/duplicate-skus.csv), choose `SKU` as the identity column and run analysis.
- Expect two groups: `001` is duplicated on CSV rows 2 and 3, and row 5 has a blank SKU. The value `1` on row 4 is a separate identifier and is not a duplicate.
- Review the source records to determine whether the duplicate was intended, and correct or assign missing identifiers in the original system. Do not automatically delete either duplicate.

## 2. Diagnose a missing Shopify CSV column

- Open the [Shopify CSV Validator](https://catalog-engineering.pages.dev/tools/shopify-csv-validator/).
- Select [shopify-structure.csv](../tests/fixtures/merchant-quickstart/shopify-structure.csv) and run analysis.
- Expect one diagnostic issue for the header row: missing `Cost per item` in the supported legacy heading subset.
- Use your current original store export to check its headings and layout before making corrections. A missing-field finding is useful evidence, but even a zero-issue result is not an import-readiness guarantee. This deliberately incomplete sample must never be imported into a store.

## 3. Compare supplier costs in one currency

- Open the [Supplier Price Comparator](https://catalog-engineering.pages.dev/tools/supplier-price-comparator/).
- Select [supplier-before.csv](../tests/fixtures/merchant-quickstart/supplier-before.csv) first and [supplier-after.csv](../tests/fixtures/merchant-quickstart/supplier-after.csv) second.
- Choose `SKU` for both identity fields, `Cost` for both cost fields, and USD as the declared currency for these synthetic files. Run analysis.
- Expect these exact common-item results:

| SKU | Before (USD) | After (USD) | Change (USD) | Change |
| --- | ---: | ---: | ---: | ---: |
| `001` | 20.00 | 23.00 | +3.00 | +15% |
| `1` | 15.00 | 14.50 | -0.50 | -3.33% |

The comparator reports common keys only. It does not treat `002` as a deletion or `003` as an automatic addition. Use the [Catalog Comparison tool](https://catalog-engineering.pages.dev/tools/catalog-comparison/) when you need to inspect added or missing keys. Do not compare different currencies without converting upstream and verifying identical units; the tool does not convert currencies or decide which price to accept.

## Review and move forward

Use [all 20 tools](https://catalog-engineering.pages.dev/tools/) to find the next relevant diagnostic, or read the [website's workflow guide](https://catalog-engineering.pages.dev/help/). Keep review and live-store decisions separate. These examples are independently checked by `tests/merchant-quickstart.test.ts` when the repository's unit tests run.
