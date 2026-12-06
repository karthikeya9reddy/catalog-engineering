import type {Table} from '../engine/data';
export type Handoff={kind:'CE_WORKFLOW_HANDOFF';tables:[Table,Table];mapping:{baselineKey:string;supplierKey:string;baselineCost:string;supplierCost:string;currency:string}};
export function validateHandoff(value:unknown):Handoff{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Unsupported handoff');
 const h=value as Handoff;
 if(h.kind!=='CE_WORKFLOW_HANDOFF'||Object.keys(h).length!==3||!Array.isArray(h.tables)||h.tables.length!==2||!h.mapping||Object.keys(h.mapping).length!==5)throw Error('Unsupported handoff');
 for(const t of h.tables){
  if(!t||!Array.isArray(t.headers)||!t.headers.length||t.headers.length>100||t.headers.some(k=>typeof k!=='string'||!k||k.length>65536)||new Set(t.headers).size!==t.headers.length||!Array.isArray(t.rows)||t.rows.length>25000||t.rows.some(r=>!Array.isArray(r)||r.length!==t.headers.length||r.some(c=>typeof c!=='string'||c.length>65536))||!/^\p{ASCII_Hex_Digit}{64}$/u.test(t.hash)||!Number.isSafeInteger(t.byteLength)||t.byteLength!<0||t.byteLength!>10*1024*1024)throw Error('Unsupported parsed table; reselect source files in Studio');
  if(t.numeric&&(!Array.isArray(t.numeric)||t.numeric.length!==t.rows.length||t.numeric.some(r=>!Array.isArray(r)||r.some(i=>!Number.isInteger(i)||i<0||i>=t.headers.length))))throw Error('Invalid cell metadata');
 }
 const m=h.mapping;
 if(!['USD','EUR','GBP','INR'].includes(m.currency)||!h.tables[0].headers.includes(m.baselineKey)||!h.tables[1].headers.includes(m.supplierKey)||!h.tables[0].headers.includes(m.baselineCost)||!h.tables[1].headers.includes(m.supplierCost)||m.baselineKey===m.baselineCost||m.supplierKey===m.supplierCost)throw Error('Unsupported cost/identity mapping');
 if(h.tables.reduce((n,t)=>n+(t.rows.length+1)*t.headers.length,0)>2_000_000)throw Error('Input cell limit exceeded');
 return h;
}
/** Explicit same-origin document handoff, not a SPA transition or persisted payload. */
export function sendWorkflowHandoff(data:Handoff,notify:(s:string)=>void){
 const payload=validateHandoff(data),child=window.open('/studio/#workflow-studio','_blank');
 if(!child){notify('Allow the Studio window or reselect your files manually.');return}
 const cleanup=()=>{window.removeEventListener('message',receive);window.clearTimeout(timer)};
 const receive=(e:MessageEvent)=>{
  if(e.source!==child||e.origin!==window.location.origin||e.data?.kind!=='CE_WORKFLOW_READY')return;
  cleanup();child.postMessage(payload,window.location.origin);notify('Input sent to the local Studio draft. Confirm mappings there.');
 };
 const timer=window.setTimeout(()=>{cleanup();notify('Studio handoff was unavailable. Rebind your files manually.')},15000);
 window.addEventListener('message',receive);
 return cleanup;
}
