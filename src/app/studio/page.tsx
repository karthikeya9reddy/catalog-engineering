import Studio from '../../components/Studio';
import WorkflowStudio from '../../components/WorkflowStudio';
export const metadata={title:'Engineering Studio',description:'Local catalog reconciliation and guarded staging workspace.',robots:{index:false,follow:true}};
export default function Page(){return <><Studio/>{process.env.NEXT_PUBLIC_CE_WORKFLOW === 'true'&&<WorkflowStudio/>}</>}
