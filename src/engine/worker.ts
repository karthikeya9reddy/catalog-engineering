import {readCSV,fail} from './data';
import {readXLSX} from './xlsx';
import {runStudio,staging,runTool,type StudioInput,type ToolInput} from './operations';
type Parse={buffer:ArrayBuffer;format:string;sheet:string;delimiter:string;studio:boolean};
type Req={requestId:string;runId:string;revision:number}&({operation:'parse';payload:Parse}|{operation:'studio';payload:StudioInput}|{operation:'tool';payload:ToolInput}|{operation:'export';payload:Parameters<typeof staging>[0]});
self.onmessage=async(e:MessageEvent<Req>)=>{const q=e.data;const base={requestId:q.requestId,runId:q.runId,revision:q.revision};try{let value;switch(q.operation){case 'parse':{const p=q.payload;value=p.format==='xlsx'?await readXLSX(p.buffer,p.sheet,p.studio):await readCSV(p.buffer,p.delimiter,p.studio);break}case 'studio':value=await runStudio(q.payload);break;case 'tool':value=runTool(q.payload);break;case 'export':value=await staging(q.payload);break;default:fail('OPERATION','Unknown operation')}self.postMessage({...base,type:'result',value})}catch(error){self.postMessage({...base,type:'error',code:'PROCESSING',safeMessage:error instanceof Error?error.message:'Processing failed'})}};
