import {fail,digest,type Table} from '../data';
import {readXLSX,listXLSXSheets,inspectXLSXRows} from '../xlsx';
import {inspectCSV,confirmCSV,profileTable,previewRecords} from './profile';
import {qualityChecks,type QualitySchema,type QualitySuite} from './schema';
import {createDraft,planRepair,applyRepair,moveRepair,candidateExport,type Draft,type RepairRequest,type RepairPlan} from './repair';
import {relationshipReport,relationshipCycles} from './history';
type Input={buffer:ArrayBuffer;format:'csv'|'xlsx';sheet:string;delimiter:string};
export type QualityRequest=
 |{kind:'inspect';input:Input}
 |{kind:'confirm';input:Input;headerIndex:number;confirmed:boolean}
 |{kind:'profile';table:Table;identities:string[]}
 |{kind:'checks';table:Table;schema:QualitySchema;suite:QualitySuite}
 |{kind:'draft';table:Table;schema:QualitySchema}
 |{kind:'plan';draft:Draft;schema:QualitySchema;request:RepairRequest}
 |{kind:'apply';draft:Draft;schema:QualitySchema;plan:RepairPlan;approved:boolean}
 |{kind:'history';draft:Draft;schema:QualitySchema;direction:'undo'|'redo'}
 |{kind:'candidate';draft:Draft;schema:QualitySchema;suite:QualitySuite;explicit:boolean;warningsConfirmed:boolean}
 |{kind:'relationships';child:Table;parent:Table;childColumns:string[];parentColumns:string[]}
 |{kind:'cycles';table:Table;keyColumn:string;parentColumn:string}
 |{kind:'report';table:Table;schema:QualitySchema;suite:QualitySuite;draft?:Draft};
export async function invokeQuality(q:QualityRequest){
 switch(q.kind){
  case 'inspect':{
   const p=q.input;if(p.format==='csv')return {sheets:[],preview:inspectCSV(p.buffer,p.delimiter)};
   if(p.format!=='xlsx')fail('FORMAT','Unsupported format');
   const sheets=await listXLSXSheets(p.buffer,true);
   if(!p.sheet)return {sheets,preview:null};
   const rows=await inspectXLSXRows(p.buffer,p.sheet,true);return {sheets,preview:{...previewRecords(rows.rows),logicalRows:rows.logicalRows}};
  }
  case 'confirm':{
   if(q.confirmed!==true)fail('CONFIRM','Confirm source selection and skipped rows');
   const p=q.input;if(p.format==='csv')return confirmCSV(p.buffer,p.delimiter,q.headerIndex,true);
   if(p.format==='xlsx')return readXLSX(p.buffer,p.sheet,true,q.headerIndex);
   return fail('FORMAT','Unsupported format');
  }
  case 'profile':return profileTable(q.table,q.identities);
  case 'checks':return qualityChecks(q.table,q.schema,q.suite);
  case 'draft':return createDraft(q.table,q.schema);
  case 'plan':return planRepair(q.draft,q.schema,q.request);
  case 'apply':return applyRepair(q.draft,q.schema,q.plan,q.approved);
  case 'history':return moveRepair(q.draft,q.schema,q.direction);
  case 'candidate':return candidateExport(q.draft,q.schema,q.suite,q.explicit,q.warningsConfirmed);
  case 'relationships':return relationshipReport(q.child,q.parent,q.childColumns,q.parentColumns);
  case 'cycles':return relationshipCycles(q.table,q.keyColumn,q.parentColumn);
  case 'report':{
   const analysis=qualityChecks(q.table,q.schema,q.suite);
   return {schemaVersion:1,kind:'CE_QUALITY_REPORT',status:q.draft?'DRAFT_DIAGNOSTIC':'SOURCE_DIAGNOSTIC',sourceDigest:q.table.hash,currentDigest:await digest({headers:q.table.headers,rows:q.table.rows}),schemaRevision:q.schema.revision,suiteRevision:q.suite.revision,coverage:{rows:q.table.rows.length,columns:q.table.headers.length},checks:analysis.checks.map(({rows,...rest})=>{void rows;return rest}),blocked:analysis.blocked,warnings:analysis.warnings,eventCount:analysis.eventCount,affectedRows:analysis.affectedRows,limitations:['Diagnostic only; not an approval or store import file']};
  }
  default:return fail('OPERATION','Unknown quality command');
 }
}
