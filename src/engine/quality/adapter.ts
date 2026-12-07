import {evaluatePolicies} from '../intelligence/policy';
import {fail,type Table} from '../data';
import {readXLSX,listXLSXSheets,inspectXLSXRows} from '../xlsx';
import {inspectCSV,confirmCSV,profileTable,previewRecords,assertQualityTable} from './profile';
import {type QualitySchema,type QualitySuite} from './schema';
import {createDraft,planRepair,applyRepair,moveRepair,candidateExport,validateDraft,metadataGroups,type Draft,type RepairRequest,type RepairPlan} from './repair';
import {inspectVariants} from '../intelligence/variants';
import {relationshipReport,relationshipCycles,identityConsistency} from './history';
import {createQualityReport,type References} from './report';
type Input={buffer:ArrayBuffer;format:'csv'|'xlsx';sheet:string;delimiter:string};
export type QualityRequest=
 |{kind:'inspect';input:Input}
 |{kind:'confirm';input:Input;headerIndex:number;confirmed:boolean}
 |{kind:'profile';table:Table;identities:string[];revision?:number}
 |{kind:'checks';table:Table;schema:QualitySchema;suite:QualitySuite;references?:References}
 |{kind:'draft';table:Table;schema:QualitySchema}
 |{kind:'plan';draft:Draft;schema:QualitySchema;request:RepairRequest}
 |{kind:'apply';draft:Draft;schema:QualitySchema;plan:RepairPlan;approved:boolean}
 |{kind:'apply-checked';draft:Draft;schema:QualitySchema;suite:QualitySuite;plan:RepairPlan;approved:boolean;references?:References}
 |{kind:'history-checked';draft:Draft;schema:QualitySchema;suite:QualitySuite;direction:'undo'|'redo';references?:References}
 |{kind:'history';draft:Draft;schema:QualitySchema;direction:'undo'|'redo'}
 |{kind:'candidate';draft:Draft;schema:QualitySchema;suite:QualitySuite;explicit:boolean;warningsConfirmed:boolean;references?:References}
 |{kind:'relationships';child:Table;parent:Table;childColumns:string[];parentColumns:string[]}
 |{kind:'cycles';table:Table;keyColumn:string;parentColumn:string}
 |{kind:'variants';table:Table}
 |{kind:'identity';table:Table;skuColumn:string;gtinColumn:string}
 |{kind:'groups';table:Table;schema:QualitySchema;fieldId:string}
 |{kind:'compare';draft:Draft;schema:QualitySchema;suite:QualitySuite;references?:References}
 |{kind:'report';table:Table;schema:QualitySchema;suite:QualitySuite;draft?:Draft;references?:References;candidate?:boolean;warningsConfirmed?:boolean;detail?:{ruleId:string;page:number;consent:boolean}};
export async function invokeQuality(q:QualityRequest){
 switch(q.kind){
  case 'inspect':{
   const p=q.input;if(p.format==='csv')return {sheets:[],preview:inspectCSV(p.buffer,p.delimiter)};
   if(p.format!=='xlsx')fail('FORMAT','Unsupported format');
   const sheets=await listXLSXSheets(p.buffer,true);
   if(!p.sheet)return {sheets,preview:null};
   const rows=await inspectXLSXRows(p.buffer,p.sheet,true);return {sheets,preview:{...previewRecords(rows.rows),logicalRows:rows.logicalRows,physicalRows:rows.physicalRows}};
  }
  case 'confirm':{
   if(q.confirmed!==true)fail('CONFIRM','Confirm source selection and skipped rows');
   const p=q.input;if(p.format==='csv'){const t=await confirmCSV(p.buffer,p.delimiter,q.headerIndex,true);return {...t,sourceCoordinates:{coordinate:'CSV_LOGICAL_RECORD' as const,headerRecord:q.headerIndex+1,dataRecords:t.rows.map((_,i)=>q.headerIndex+i+2),delimiter:p.delimiter}}}
   if(p.format==='xlsx')return readXLSX(p.buffer,p.sheet,true,q.headerIndex,true);
   return fail('FORMAT','Unsupported format');
  }
  case 'profile':return profileTable(q.table,q.identities,250000,q.revision??1);
  case 'checks':return evaluatePolicies({kind:'DATASET',table:q.table,schema:q.schema,suite:q.suite,references:q.references});
  case 'draft':return createDraft(q.table,q.schema);
  case 'plan':return planRepair(q.draft,q.schema,q.request);
  case 'apply':return applyRepair(q.draft,q.schema,q.plan,q.approved);
  case 'apply-checked':{const draft=await applyRepair(q.draft,q.schema,q.plan,q.approved);return {draft,checks:evaluatePolicies({kind:'DATASET',table:draft.current,schema:q.schema,suite:q.suite,references:q.references})}}
  case 'history-checked':{const draft=await moveRepair(q.draft,q.schema,q.direction);return {draft,checks:evaluatePolicies({kind:'DATASET',table:draft.current,schema:q.schema,suite:q.suite,references:q.references})}}
  case 'history':return moveRepair(q.draft,q.schema,q.direction);
  case 'candidate':return candidateExport(q.draft,q.schema,q.suite,q.explicit,q.warningsConfirmed,q.references);
  case 'relationships':return relationshipReport(q.child,q.parent,q.childColumns,q.parentColumns);
  case 'cycles':return relationshipCycles(q.table,q.keyColumn,q.parentColumn);
  case 'variants':{assertQualityTable(q.table);const r=inspectVariants(q.table);return {supported:r.supported,variantCount:r.graph.length,issueCount:r.issues.length,issues:r.issues.slice(0,100).map(x=>({code:x.code,row:typeof x.row==='number'&&x.row>=2?x.row-1:null,severity:x.severity})),previewLimited:r.issues.length>100}}
  case 'identity':return identityConsistency(q.table,q.skuColumn,q.gtinColumn);
  case 'groups':return metadataGroups(q.table,q.schema,q.fieldId);
  case 'compare':await validateDraft(q.draft,q.schema);return {source:evaluatePolicies({kind:'DATASET',table:q.draft.source,schema:q.schema,suite:q.suite,references:q.references}),draft:evaluatePolicies({kind:'DATASET',table:q.draft.current,schema:q.schema,suite:q.suite,references:q.references})};
  case 'report':return createQualityReport(q);
  default:return fail('OPERATION','Unknown quality command');
 }
}
