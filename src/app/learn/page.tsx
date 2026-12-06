import InfoPage from '../../components/InfoPage';
import Link from '../../components/DocumentLink';
import { publicMetadata } from '../seo';

export const metadata = publicMetadata(
  '/learn/',
  'Catalog engineering guide: CSV, SKU, GTIN and supplier data',
  'A practical guide to checking product catalog spreadsheets, Shopify CSV structure, duplicate SKUs, GTINs, variants, supplier costs and schema changes before staging updates.',
);

export default function LearnPage() {
  return (
    <InfoPage
      eyebrow="LEARN / CATALOG ENGINEERING"
      title="A practical guide to catalog engineering."
      lead="Turn product spreadsheets into reviewable evidence: understand the file, verify identity, compare changes and prepare a deliberate update."
      sections={[
        {
          title: 'Start with a readable catalog file',
          body: <>A CSV is a text table, while an XLSX workbook may contain multiple worksheets, formulas and formatting. Keep the original file unchanged. Use the <Link href="/tools/csv-inspector/">CSV Inspector</Link> to check headers, record counts and blank fields, or the <Link href="/tools/xlsx-to-csv/">XLSX to CSV Converter</Link> to convert a supported visible worksheet. A quoted multiline description is one record, not several. Use the <Link href="/tools/csv-cleaner/">CSV Cleaner</Link> for deliberate whitespace normalization in nonidentity fields and the <Link href="/tools/missing-data-detector/">Missing Data Detector</Link> for blanks in required columns. Zero is a value, not missing data.</>,
        },
        {
          title: 'Understand SKU and barcode identity',
          body: <>A SKU is a merchant-defined stock identifier; a GTIN identifies a trade item under a standardized numbering system. Preserve case and leading zeros: SKU 001 and SKU 1 are not automatically identical. The <Link href="/tools/duplicate-sku-finder/">Duplicate SKU Finder</Link> reports repeated and empty values without deleting records. The <Link href="/tools/barcode-validator/">Barcode Validator</Link> checks GTIN check digits, which can detect some typing errors but cannot establish authenticity. The <Link href="/tools/product-identity-inspector/">Product Identity Inspector</Link> surfaces contradictory evidence and possible matches for review; a similar product title alone is not proof of identity.</>,
        },
        {
          title: 'Validate Shopify product and variant structure',
          body: <>A product handle groups related variants. An ordered combination of option values identifies a variant within that group. A Size M variant on two different handles is not a duplicate. Use the <Link href="/tools/shopify-csv-validator/">Shopify CSV Validator</Link> for supported product CSV structure and the <Link href="/tools/variant-checker/">Variant Checker</Link> or <Link href="/tools/variant-relationship-inspector/">Variant Relationship Inspector</Link> to review repeated combinations and incompatible option layouts. These are local diagnostic tools, not a guarantee of Shopify import acceptance.</>,
        },
        {
          title: 'Compare catalogs and spot schema drift',
          body: <>Use a verified unique key to match records across two versions. The <Link href="/tools/catalog-comparison/">Catalog Comparison</Link> tool highlights additions, missing records and changed fields; a missing record is not automatically a deletion. If a supplier renames a column, adds a currency field or changes the unit of measure, use the <Link href="/tools/schema-drift-comparator/">Schema Drift Comparator</Link> before applying an old mapping. Review potential renames explicitly rather than assuming headers mean the same thing.</>,
        },
        {
          title: 'Review supplier costs and conflicts',
          body: <>Compare costs in an explicitly declared shared currency and unit. A change from 20.00 to 23.00 is a 15% increase; a zero baseline does not have a meaningful percentage increase. The <Link href="/tools/supplier-price-comparator/">Supplier Price Comparator</Link> calculates cost differences, the <Link href="/tools/supplier-conflict-analyzer/">Supplier Conflict Analyzer</Link> separates conflicting offers and available quantities, and the <Link href="/tools/cost-change-risk-scanner/">Cost Change Risk Scanner</Link> evaluates explicit thresholds. Supplier availability is not merchant inventory and cost comparisons are not automatic purchase decisions.</>,
        },
        {
          title: 'Make quality checks and prepare a reviewed update',
          body: <>Use the <Link href="/tools/catalog-quality-report/">Catalog Quality Report</Link> to evaluate distinct checks such as blanks, repeated identifiers, barcode validity and supported variant structure. Review each check rather than relying on a universal score. For larger workflows, the <Link href="/studio/">Engineering Studio</Link> reconciles a baseline with supplier offers and prepares generic staging after explicit review. Files remain local to the browser. Preserve source data, re-run checks after changing mappings and follow the <Link href="/help/">workflow guide</Link> before exporting. Do not import the generic staging output into Shopify.</>,
        },
      ]}
    />
  );
}
