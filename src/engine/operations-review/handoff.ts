/** Explicit one-use in-memory inspector result handoff, not review completion. */
import {digest,fail,type Table} from '../data';
import {runTool,type ToolResult} from '../operations';
import {validateTable} from '../readiness/evaluate';
export type InspectorHandoff={kind:'CE_INSPECTOR_RESULT';schemaVersion:1;toolId:'csv-inspector';engineVersion:'v1';sourceRevision:number;role:'SOURCE';completeness:'COMPLETE';table:Table;result:ToolResult};
export async function verifyInspectorHandoff(h:InspectorHandoff){
 if(!h||h.kind!=='CE_INSPECTOR_RESULT'||h.schemaVersion!==1||h.toolId!=='csv-inspector'||h.engineVersion!=='v1'||h.role!=='SOURCE'||h.completeness!=='COMPLETE'||!Number.isSafeInteger(h.sourceRevision)||h.sourceRevision<0)fail('HANDOFF','Unsupported or expired inspection; rerun the original tool');
 validateTable(h.table);
 if(!/^[a-f0-9]{64}$/.test(h.table.hash)||!Number.isSafeInteger(h.table.byteLength)||h.table.byteLength!<0||h.table.byteLength!>10*1024*1024||h.table.rows.length>25000)fail('HANDOFF','Source limits or fingerprint could not be verified');
 const fresh=runTool({id:'csv-inspector',table:h.table,key:'',otherKey:'',columns:[],price:'',otherPrice:'',currency:'USD'});
 if(await digest(fresh)!==await digest(h.result))fail('HANDOFF','Result no longer matches original input; rerun');
 return {table:h.table,summary:fresh.summary};
}
