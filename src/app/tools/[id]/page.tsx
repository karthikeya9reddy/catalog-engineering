import FilePreparationTool from '../../../components/FilePreparationTool';
import {fileToolIds,fileContent,type FileToolId} from '../../../engine/operations-review/file-content';
import "../../workspace-dashboard.css";
import { publicMetadata } from '../../seo';
import { publicToolIds, publicToolContent, type PublicToolId } from '../../../components/tool-presentation';
import Link from '../../../components/DocumentLink';
import {notFound} from 'next/navigation';
import {merchantGuidance} from '../../../components/merchant-guidance';
import ToolBookmarks from '../../../components/ToolBookmarks';
import Tool from '../../../components/Tool';
import {toolPresentation,categoryToolLink} from '../../../components/tool-presentation';
import {content} from '../../../engine/tool-content';
import IntelligenceTool from '../../../components/intelligence/IntelligenceTool';
import {intelligenceContent} from '../../../engine/intelligence/content';
import type {IntelligenceId} from '../../../engine/intelligence/tools';
import type {ToolId} from '../../../engine/operations';
// Search-facing titles describe the actual free operation; visible tool names stay unchanged.
const searchTitles:Record<PublicToolId,string>={
 "csv-merger":"Free CSV Merger",
 "csv-splitter":"Free CSV Splitter",
 "csv-column-mapper":"Free CSV Column Mapper",
 "csv-to-excel":"Free CSV to Excel Converter",
 'csv-inspector':'Free CSV File Inspector & Column Viewer',
 'shopify-csv-validator':'Free Shopify Product CSV Validator',
 'duplicate-sku-finder':'Free Duplicate SKU Finder for CSV & XLSX',
 'barcode-validator':'Free GTIN, UPC & EAN Barcode Validator',
 'csv-cleaner':'Free CSV Cleaner for Product Text',
 'xlsx-to-csv':'Free Excel XLSX to CSV Converter',
 'catalog-comparison':'Free Product Catalog Comparison Tool',
 'supplier-price-comparator':'Free Supplier Cost & Price Comparator',
 'missing-data-detector':'Free Missing Data & Blank Field Detector',
 'variant-checker':'Free Product Variant Checker',
 'schema-drift-comparator':'Free CSV Schema & Header Comparator',
 'product-identity-inspector':'Free Product SKU & GTIN Identity Inspector',
 'supplier-conflict-analyzer':'Free Supplier Offer Conflict Analyzer',
 'cost-change-risk-scanner':'Free Supplier Cost Increase Risk Scanner',
 'variant-relationship-inspector':'Free Shopify Variant Relationship Inspector',
 'catalog-quality-report':'Free Product Catalog Quality Report',
};
const nextTool:Partial<Record<PublicToolId,PublicToolId>>={
 'csv-inspector':'missing-data-detector',
 'supplier-price-comparator':'cost-change-risk-scanner',
 'product-identity-inspector':'duplicate-sku-finder',
 'csv-merger':'duplicate-sku-finder',
 'csv-column-mapper':'schema-drift-comparator',
 'shopify-csv-validator':'variant-checker',
 'variant-checker':'variant-relationship-inspector',
 'catalog-comparison':'schema-drift-comparator',
 'supplier-conflict-analyzer':'supplier-price-comparator'
};
function ToolOptions({id}:{id:PublicToolId}){
 const related=nextTool[id]??'csv-inspector';
 return <><details className="studio-disclosure"><summary>Inputs and next steps</summary>
<p>{merchantGuidance[id].inputs} Up to 10 MiB and 25,000 records per file.</p>
<p>{merchantGuidance[id].next}</p>
<p>JavaScript is required for local processing. To continue in another tool, select your file there.</p>
<Link href={'/tools/'+related+'/'}>{publicToolContent[related].title} →</Link>
</details><ToolBookmarks id={id}/></>;
}
export function generateStaticParams(){return publicToolIds.map(id => ({ id }))}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;const v=publicToolContent[id as PublicToolId];if(!v || !publicToolIds.includes(id as PublicToolId))return {};return publicMetadata(`/tools/${id}/`, searchTitles[id as PublicToolId], v.description+' Free, browser-local; no account required.')}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!publicToolIds.includes(id as PublicToolId))notFound();if(fileToolIds.includes(id as FileToolId)){const tool=fileContent[id as FileToolId];return <><header className="page-head tool-head" data-tone={toolPresentation[id as PublicToolId].tone}><nav className="tool-breadcrumb" aria-label="Tool navigation"><Link href="/tools/">← All free tools</Link></nav><h1>{tool.title}</h1><p className="lead">{tool.description}</p><ToolOptions id={id as PublicToolId}/></header><FilePreparationTool id={id as FileToolId}/></>;}const intelligence=intelligenceContent[id as IntelligenceId];if(intelligence)return <><header className="page-head tool-head" data-tone={intelligence.tone}><nav className="tool-breadcrumb" aria-label="Tool navigation"><Link href="/tools/">← All free tools</Link><span aria-hidden="true">/</span><Link href={categoryToolLink(id as PublicToolId)}>{toolPresentation[id as PublicToolId].category} tools</Link></nav><h1>{intelligence.title}</h1><p className="lead">{intelligence.description}</p><ToolOptions id={id as PublicToolId}/></header><IntelligenceTool id={id as IntelligenceId}/><section className="section"><h2>How to use</h2><p>{intelligence.example}</p><ol><li>Choose the supported input files (up to 10 MiB and 25,000 records each).</li><li>Confirm the relevant columns, declarations and settings.</li><li>Run analysis and download diagnostics. No merchant import file is created.</li></ol><Link className="button" href="/studio/">Continue in Engineering Studio →</Link></section></>;const v=content[id as ToolId];if(!v)notFound();return <><header className="page-head tool-head" data-tone={toolPresentation[id as ToolId].tone}><nav className="tool-breadcrumb" aria-label="Tool navigation"><Link href="/tools/">← All free tools</Link><span aria-hidden="true">/</span><Link href={categoryToolLink(id as PublicToolId)}>{toolPresentation[id as PublicToolId].category} tools</Link></nav><h1>{v.title}</h1><p className="lead">{v.description}</p><ToolOptions id={id as PublicToolId}/></header><Tool id={id as ToolId}/><section className="section"><h2>How to use</h2><p>{v.example}</p><ol><li>Choose the CSV or XLSX file (up to 10 MiB and 25,000 records per file).</li><li>Select the relevant columns and file options. For XLSX, enter the exact visible worksheet name.</li><li>Run analysis, review the results and download a report if needed.</li></ol><p>Files are processed in the browser; source files are not modified. Output is generic and not a verified Shopify import.</p><Link className="button" href="/studio/">Continue in Engineering Studio →</Link></section></>}
