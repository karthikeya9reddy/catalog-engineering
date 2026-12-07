import {SHOPIFY_ADAPTER_ENABLED} from '../../engine/shopify-release-flag';
import { publicMetadata } from '../seo';
import InfoPage from "../../components/InfoPage";
export const metadata = publicMetadata('/legal/', 'Terms and limitations', 'Free preview terms and limitations.');
export default function Page(){return <InfoPage eyebrow="ABOUT / PREVIEW" title="Terms and limitations" lead="Understand the scope and limits of this free development preview." sections={[
{title:'Free preview',body:<> This software is available without an account or payment. It provides diagnostic and staging assistance, not a guarantee of correctness, store compatibility, or merchant outcomes. Review all outputs and retain original files. </>},
{title:'Use synthetic data',body:<> The project is an unreviewed preview. Do not rely on it for production merchant operations. {SHOPIFY_ADAPTER_ENABLED?'A narrow cost-only CSV profile has passed synthetic Shopify round-trip verification; no direct store writes or guarantee of compatibility are provided.':'No live store writes or verified Shopify-ready exports are supported.'} Independent legal, privacy and security review is still required before production launch. </>}
]}/> }
