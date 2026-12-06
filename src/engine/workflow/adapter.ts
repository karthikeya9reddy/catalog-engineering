/** Thin, versioned boundary around the existing local engine. */
import {fail,readCSV} from '../data';
import {readXLSX} from '../xlsx';
import {runStudio,staging,type StudioInput} from '../operations';

export const WORKFLOW_ENGINE_VERSION = 1;
export const WORKFLOW_ADAPTER_VERSION = 1;
export type ParseInput = {buffer:ArrayBuffer;format:'csv'|'xlsx';sheet:string;delimiter:string};
export type StudioResult = Awaited<ReturnType<typeof runStudio>>;
export type ExportInput = Parameters<typeof staging>[0];
export type AdapterRequest =
 | {kind:'parse';input:ParseInput}
 | {kind:'reconcile';input:StudioInput}
 | {kind:'export-staging';input:ExportInput};

export function workflowParse(input:ParseInput){
 if(input.format==='csv')return readCSV(input.buffer,input.delimiter,true);
 if(input.format==='xlsx')return readXLSX(input.buffer,input.sheet,true);
 return fail('FORMAT','Unsupported workflow input format');
}
export const workflowReconcile = runStudio;
export const workflowExport = staging;
export async function invokeWorkflowAdapter(request:AdapterRequest){
 switch(request.kind){
  case 'parse':return workflowParse(request.input);
  case 'reconcile':return workflowReconcile(request.input);
  case 'export-staging':return workflowExport(request.input);
  default:return fail('OPERATION','Unknown workflow engine command');
 }
}
