import "../quality.css";
import "../workspace-dashboard.css";
import WorkspaceNavigator from "../../components/WorkspaceNavigator";
import {SHOPIFY_PREFLIGHT_ENABLED} from '../../engine/shopify-release-flag';
import ShopifyPreflight from '../../components/ShopifyPreflight';
import Studio from '../../components/Studio';
import QualityStudio from '../../components/QualityStudio';
import WorkflowStudio from '../../components/WorkflowStudio';
export const metadata={title:'Engineering Studio',description:'Local catalog reconciliation and guarded staging workspace.',robots:{index:false,follow:true}};
export default function Page(){const workflow=process.env.NEXT_PUBLIC_CE_WORKFLOW==='true',quality=process.env.NEXT_PUBLIC_CE_QUALITY==='true';return <WorkspaceNavigator workflow={workflow} quality={quality}><div className="catalog-update-workspace"><Studio/>{SHOPIFY_PREFLIGHT_ENABLED&&<ShopifyPreflight/>}</div>{quality&&<QualityStudio/>}{workflow&&<WorkflowStudio/>}</WorkspaceNavigator>}
