import "../../workspace-dashboard.css";
import { publicMetadata } from '../../seo';
import { publicToolIds, publicToolContent, type PublicToolId } from '../../../components/tool-presentation';
import Link from '../../../components/DocumentLink';
import {notFound} from 'next/navigation';
import Tool from '../../../components/Tool';
import {toolPresentation} from '../../../components/tool-presentation';
import {content} from '../../../engine/tool-content';
import IntelligenceTool from '../../../components/intelligence/IntelligenceTool';
import {intelligenceContent} from '../../../engine/intelligence/content';
import type {IntelligenceId} from '../../../engine/intelligence/tools';
import type {ToolId} from '../../../engine/operations';
export function generateStaticParams(){return publicToolIds.map(id => ({ id }))}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;const v=publicToolContent[id as PublicToolId];if(!v || !publicToolIds.includes(id as PublicToolId))return {};return publicMetadata(`/tools/${id}/`, v.title, v.description)}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const intelligence=intelligenceContent[id as IntelligenceId];if(intelligence)return <><header className="page-head tool-head" data-tone={intelligence.tone}><Link href="/tools/">← All free tools</Link><h1>{intelligence.title}</h1><p className="lead">{intelligence.description}</p></header><IntelligenceTool id={id as IntelligenceId}/><section className="section"><h2>How to use</h2><p>{intelligence.example}</p><ol><li>Choose the supported input files (up to 10 MiB and 25,000 records each).</li><li>Confirm the relevant columns, declarations and settings.</li><li>Run analysis and download diagnostics. No merchant import file is created.</li></ol><Link className="button" href="/studio/">Continue in Engineering Studio →</Link></section></>;const v=content[id as ToolId];if(!v)notFound();return <><header className="page-head tool-head" data-tone={toolPresentation[id as ToolId].tone}><Link href="/tools/">← All free tools</Link><h1>{v.title}</h1><p className="lead">{v.description}</p></header><Tool id={id as ToolId}/><section className="section"><h2>How to use</h2><p>{v.example}</p><ol><li>Choose the CSV or XLSX file (up to 10 MiB and 25,000 records per file).</li><li>Select the relevant columns and file options. For XLSX, enter the exact visible worksheet name.</li><li>Run analysis, review the results and download a report if needed.</li></ol><p>Files are processed in the browser; source files are not modified. Output is generic and not a verified Shopify import.</p><Link className="button" href="/studio/">Continue in Engineering Studio →</Link></section></>}
