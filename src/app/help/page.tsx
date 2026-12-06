import { publicMetadata } from '../seo';
import InfoPage from "../../components/InfoPage";
import Link from '../../components/DocumentLink';
export const metadata = publicMetadata('/help/', 'Help & workflow guide', 'Learn how to use catalog tools and the Engineering Studio.');
export default function Page(){return <InfoPage eyebrow="QUICK START / WORKFLOW" title="Help &amp; workflow guide" lead="Learn how to prepare a catalog update and resolve common blockers." sections={[
{title:'Start with a demo',body:<> Open the <Link href="/studio/">Engineering Studio</Link>, load the synthetic demo, review the mapping, and reconcile. Review the proposed cost changes and approve only the exact run. Download staging and its manifest; never import the staging file into Shopify. </>},
{title:'File formats and limits',body:<> Use strict UTF-8 CSV with comma, semicolon or tab delimiter. XLSX requires a visible sheet name; formulas, active content and unsupported identity formatting are rejected. Tools accept up to 10 MiB and 25k records per file; Studio up to 20 MiB and 50k per file, 100k total records and five suppliers. </>},
{title:'Resolve a blocker',body:<> For practical examples and the right tool for each task, read the <Link href="/learn/">catalog learning guide</Link>. Correct structural errors or mapping, resolve conflicting offers, and re-run analysis after every change. Keep baseline when an offer is unsuitable. For unmatched supplier rows, explicitly exclude with a reason or correct their identity. </>}
]}/> }
