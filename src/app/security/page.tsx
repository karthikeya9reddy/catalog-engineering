import {SHOPIFY_ADAPTER_ENABLED} from '../../engine/shopify-release-flag';
import { publicMetadata } from '../seo';
import InfoPage from "../../components/InfoPage";
export const metadata = publicMetadata('/security/', 'Privacy & security', 'How local processing, saved settings and export safeguards work.');
export default function Page(){return <InfoPage eyebrow="TRUST / LOCAL PROCESSING" title="Privacy &amp; security" lead="Understand how the application handles catalog files, settings and optional history." sections={[
{title:'Local processing',body:<> Catalog files are processed by browser workers. The application has no catalog upload endpoint, remote catalog database, account system, or payment system. Static hosting may log connection metadata. </>},
{title:'No application tracking',body:<> Catalog Engineering does not include application analytics or tracking scripts. Static hosting may retain connection metadata. The public release still requires hosting configuration review. </>},
{title:'Local project settings',body:<> Settings are saved only when requested. They are not encrypted by this application; anyone with access to the same browser profile may be able to inspect them. Raw source rows and reusable approvals are not intentionally saved. Optional reviewed-run history is separately opt-in; detailed evidence may contain merchant identifiers and costs. Use Clear all local data in Studio to remove saved settings and history; downloaded files remain on your device. </>},
{title:'Export safety',body:<> Staging output is not a Shopify import. Formula-like values are rejected in CSV exports. {SHOPIFY_ADAPTER_ENABLED?'A limited Shopify cost-only CSV export uses a verified draft-product profile, exact source checks and a fresh review. You must import manually and verify Shopify’s preview.':'The Shopify adapter is disabled.'} The preview has not received independent security or privacy review; use synthetic data until those gates are complete. </>}
]}/> }
