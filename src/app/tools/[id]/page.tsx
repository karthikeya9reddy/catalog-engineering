import Link from '../../../components/DocumentLink';
import {notFound} from 'next/navigation';
import Tool from '../../../components/Tool';
import {toolPresentation} from '../../../components/tool-presentation';
import {content} from '../../../engine/tool-content';
import type {ToolId} from '../../../engine/operations';
export function generateStaticParams(){return Object.keys(content).map(id=>({id}))}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;const v=content[id as ToolId];if(!v)return {};return {title:v.title,description:v.description,alternates:{canonical:'/tools/'+id+'/'}}}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;const v=content[id as ToolId];if(!v)notFound();return <><header className="page-head tool-head" data-tone={toolPresentation[id as ToolId].tone}><Link href="/tools/">← All free tools</Link><p className="eyebrow">{toolPresentation[id as ToolId].category} · FREE TOOL</p><h1>{v.title}</h1><p className="lead">{v.description}</p><div className="trust-row"><span>✓ No account</span><span>✓ Local file processing</span><span>✓ Downloadable results</span></div></header><Tool id={id as ToolId}/><section className="section"><h2>How to use {v.title}</h2><p>{v.example}</p><ol><li>Choose the CSV or XLSX file (up to 10 MiB and 25,000 records per file).</li><li>Select the relevant columns and file options. For XLSX, enter the exact visible worksheet name.</li><li>Run analysis, review the results and download a report if needed.</li></ol><p>Files are processed in the browser; source files are not modified. Output is generic and not a verified Shopify import.</p><Link className="button" href="/studio/">Continue in Engineering Studio →</Link></section></>}
