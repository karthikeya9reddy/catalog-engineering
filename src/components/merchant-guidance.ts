import {FILE_UTILITIES_ENABLED,fileToolIds,type FileToolId} from '../engine/operations-review/file-content';
import type {PublicToolId} from './tool-presentation';

type Guide={goal:string;inputs:string;next:string};
const allGuidance:Record<PublicToolId,Guide>={
 "csv-merger":{"goal":"Merge two CSV files","inputs":"Select two CSVs with the same unique headers. The second file is appended below the first. Matching SKUs stay separate.","next":"Review the source counts and combined result."},
 "csv-splitter":{"goal":"Split a CSV into smaller parts","inputs":"One CSV and a maximum number of rows per part.","next":"Review each part count and group warning."},
 "csv-column-mapper":{"goal":"Map and rename CSV columns","inputs":"One CSV and a complete one-to-one target mapping.","next":"Review the exact target order and values."},
 "csv-to-excel":{"goal":"Convert a CSV into Excel","inputs":"One CSV within local file limits.","next":"Review the verified text-only workbook preview."},
 'csv-inspector':{goal:'See the rows and columns in my file',inputs:'One CSV or supported XLSX sheet; know the worksheet name if using Excel.',next:'Check the column names, row count and preview. If headers look wrong, check the delimiter or export settings and reopen the file.'},
 'csv-cleaner':{goal:'Remove extra spaces from product descriptions or other text',inputs:'One file and the non-identity text columns you intend to clean.',next:'Review the changed values before downloading a separate CSV. Keep the original; do not use this output as a store import.'},
 'xlsx-to-csv':{goal:'Convert an Excel sheet to CSV',inputs:'One supported XLSX file and its exact worksheet name.',next:'Download the separate CSV and inspect it before using another tool. Conversion is not platform import approval.'},
 'duplicate-sku-finder':{goal:'Find repeated or missing product codes',inputs:'One file and the SKU (product code) column.',next:'Review repeated and blank codes at the listed records; correct them in your source system or working copy, then rerun. Do not merge products merely because codes match.'},
 'barcode-validator':{goal:'Check whether barcodes have valid lengths and check digits',inputs:'One file and the barcode column (keep leading zeroes).',next:'Check invalid values against your original product identifiers. A valid check digit does not prove the barcode belongs to that product.'},
 'variant-checker':{goal:'Check product options such as size and colour',inputs:'One file with supported product and option headers.',next:'Review duplicated or missing option combinations. Verify product grouping before correcting the source; rerun after changes.'},
 'product-identity-inspector':{goal:'Check whether products in two files refer to the same item',inputs:'Two files; map verified identity columns. Optional matching evidence is not proof of identity.',next:'Review exact identities, conflicts and suggestions separately. Confirm any uncertain matches independently; do not automatically merge products.'},
 'variant-relationship-inspector':{goal:'Investigate complex product and variant relationships',inputs:'One file using supported Shopify-style product and option headers.',next:'Inspect conflicting schemas and affected product groups. Correct the source only after confirming the intended variant structure.'},
 'shopify-csv-validator':{goal:'Check the structure of a Shopify product CSV',inputs:'A product file with the Shopify CSV headers.',next:'Review reported structure issues and correct the working copy. A local diagnostic does not authorize an import; use Shopify preview and official guidance separately.'},
 'missing-data-detector':{goal:'Find blank product information',inputs:'One file; choose the columns that your process requires.',next:'Use the record references to find missing values. Confirm the correct values with your supplier or source system rather than guessing.'},
 'catalog-quality-report':{goal:'Run several quality checks on one catalog',inputs:'One file; optionally map identifier columns and select fields your process requires.',next:'Prioritize confirmed problems, review unknown checks and correct the working copy. Use Quality Studio for reusable rules and reviewed repairs if enabled.'},
 'catalog-comparison':{goal:'Find what changed between an old and new catalog',inputs:'Current and newer files, verified identity columns and common fields to compare.',next:'Review added, missing and changed records. Confirm intentional differences before using a separate working copy; missing records are not deletion instructions.'},
 'schema-drift-comparator':{goal:'Find changed spreadsheet headers or supplier file structure',inputs:'Two files and accurate supplier, currency and cost-unit declarations.',next:'Review header and type changes against the supplier specification. Reconfirm the mapping before processing the new file.'},
 'supplier-price-comparator':{goal:'Compare current costs with new supplier offers',inputs:'Choose your current catalog first and the supplier offer second. Select matching product keys and both price columns. Use one currency and unit. No currency conversion.',next:'Review cost differences. For a guarded update, use Engineering Studio and review every proposal before any manual staging.'},
 'supplier-conflict-analyzer':{goal:'Find different supplier offers for the same product',inputs:'Two offers; verified matching keys, cost columns, actual currencies and units.',next:'Investigate conflicting offers and confirm the supplier facts independently. The diagnostic does not choose a winner.'},
 'cost-change-risk-scanner':{goal:'Flag supplier cost increases outside my limits',inputs:'Two comparable files, verified keys, cost columns, currencies, units and your allowed increase.',next:'Review flagged increases and unknown comparisons. Confirm comparable currency and units; adjust a limit only if it reflects your actual policy.'}
};

/** Map only known diagnostic codes; preserve original evidence and never guess the cause. */
export function merchantRecovery(error:string):string{
 if(/worker|processing timed out|start local file processing/i.test(error))return 'Retry once with the current selection. If processing still fails, reload this page and select your files again.';
 if(/File exceeds size limit/.test(error))return 'Choose a file up to 10 MiB. Split a working copy at a complete record boundary and keep related records together.';
 const code=error.match(/^(?:Error: )?([A-Z_]+):/)?.[1];
 switch(code){
  case 'HEADER_MISMATCH':return 'Compare both header rows. Map each source column to one distinct target before merging. Reopen both corrected files.';
  case 'HEADER':return 'Open a copy of the file and check that the first row contains distinct, nonblank column names. For Excel, confirm the exact worksheet. Export the corrected copy and try again.';
  case 'RAGGED':return 'Review the indicated record for extra or missing separators. Export a consistent table with the same columns in every record.';
  case 'CSV_QUOTE':return 'Check the indicated record for unclosed or misplaced quotation marks. Export again from the original spreadsheet app instead of editing CSV syntax by hand.';
  case 'DIALECT':return 'Choose the delimiter actually used by the exported file (comma, semicolon or tab), then reopen the file.';
  case 'FILE_LIMIT':return 'Choose a file up to 10 MiB. Keep related rows together in each smaller file.';
  case 'ROW_LIMIT':return 'Use at most 25,000 records per tool input. Preserve the header row in each part and keep related items together.';
  case 'TABLE_LIMIT':case 'CELL_LIMIT':case 'REPORT_LIMIT':return 'Use a smaller working copy or process separate, appropriate portions. Keep identity groups intact and do not interpret partial checks as whole-catalog coverage.';
  case 'COLUMN':return 'Select an existing column with the correct meaning. If the expected column is absent, correct the export rather than guessing.';
  case 'IDENTITY':return 'Review blank or repeated product identifiers with your supplier or source system before comparing. Do not merge or discard records automatically.';
  case 'FORMULA':return 'Use the diagnostic report to investigate the value. Do not enable spreadsheet formulas or circumvent export protections.';
  case 'FORMAT':return 'Open a supported file type from the input list. Renaming an extension does not convert its contents.';
  case 'ENCODING':return 'Export a new UTF-8 CSV from the original file and select that copy.';
  default:return 'Review the reported reason and the file or settings. If unsure, try the practice example or consult the workflow guide before retrying.';
 }
}

export const merchantGuidance=Object.fromEntries(Object.entries(allGuidance).filter(([id])=>FILE_UTILITIES_ENABLED||!fileToolIds.includes(id as FileToolId))) as Record<PublicToolId,Guide>;
