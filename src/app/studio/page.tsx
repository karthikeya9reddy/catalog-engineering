import "../quality.css";
import Studio from '../../components/Studio';
import QualityStudio from '../../components/QualityStudio';
import WorkflowStudio from '../../components/WorkflowStudio';
export const metadata={title:'Engineering Studio',description:'Local catalog reconciliation and guarded staging workspace.',robots:{index:false,follow:true}};
export default function Page(){return <div className="studio-shell" data-workflow-enabled={process.env.NEXT_PUBLIC_CE_WORKFLOW === 'true'}><Studio/>{process.env.NEXT_PUBLIC_CE_QUALITY==='true'&&<QualityStudio/>}{process.env.NEXT_PUBLIC_CE_WORKFLOW === 'true'&&<WorkflowStudio/>}</div>}
