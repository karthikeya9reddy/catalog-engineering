import {evaluatePolicies} from '../intelligence/policy';
import {canonical,digest,fail,type Table} from '../data';
import {safeQualityJson,validateSchema,validateQualitySuite,type QualitySchema,type QualitySuite} from './schema';
import {candidateExport,validateDraft,type Draft} from './repair';
export type References=Record<string,{table:Table;columns:string[]}>;
type Options={table:Table;schema:QualitySchema;suite:QualitySuite;draft?:Draft;references?:References;candidate?:boolean;warningsConfirmed?:boolean;detail?:{ruleId:string;page:number;consent:boolean}};
const error=(s:string):never=>fail('QUALITY_REPORT',s);
export async function createQualityReport(q:Options){
 const schema=validateSchema(q.schema),suite=validateQualitySuite(q.suite,schema);
 if(q.draft){await validateDraft(q.draft,schema);if(canonical(q.table)!==canonical(q.draft.current))error('Current draft required')}
 if(q.detail&&(!q.detail.consent||typeof q.detail.ruleId!=='string'||!Number.isSafeInteger(q.detail.page)||q.detail.page<0||q.detail.page>=50))error('Explicit bounded detail consent required');
 if(q.candidate){if(!q.draft)error('Candidate requires a draft');await candidateExport(q.draft!,schema,suite,true,q.warningsConfirmed===true,q.references)}
 const analysis=evaluatePolicies({kind:'DATASET',table:q.table,schema,suite,references:q.references,detailRule:q.detail?.ruleId});
 const selected=q.detail?analysis.checks.find(c=>c.ruleId===q.detail!.ruleId):undefined;
 if(q.detail&&!selected)error('Unknown detail rule');
 const sourceCoordinates=q.table.sourceCoordinates,logicalDataRows=selected&&q.detail?selected.rows.slice(q.detail.page*1000,(q.detail.page+1)*1000):[];
 const detail=selected&&q.detail?{ruleId:selected.ruleId,page:q.detail.page,pageSize:1000,totalRows:selected.rows.length,logicalDataRows,coordinate:'ONE_BASED_AFTER_CONFIRMED_HEADER' as const,...(sourceCoordinates?{sourceCoordinate:sourceCoordinates.coordinate,sourceHeaderRecord:sourceCoordinates.headerRecord,sourceRecordNumbers:logicalDataRows.map(row=>sourceCoordinates.dataRecords[row-1])}:{})}:undefined;
 return {schemaVersion:1 as const,kind:'CE_QUALITY_REPORT' as const,status:q.candidate?'DRAFT_CANDIDATE_VALIDATED':q.draft?'DRAFT_DIAGNOSTIC':'SOURCE_DIAGNOSTIC',sourceDigest:q.table.hash,currentDigest:q.draft?.draftDigest??await digest({headers:q.table.headers,rows:q.table.rows,sheet:q.table.sheet??null,numeric:q.table.numeric??null,...(sourceCoordinates?{sourceCoordinates}:{})}),schemaId:schema.id,schemaRevision:schema.revision,suiteId:suite.id,suiteRevision:suite.revision,coverage:{rows:q.table.rows.length,columns:q.table.headers.length,status:analysis.coverage},checks:analysis.checks.map(({rows,rowPreviewTruncated,...rest})=>{void rows;void rowPreviewTruncated;return rest}),blocked:analysis.blocked,warnings:analysis.warnings,eventCount:analysis.eventCount,affectedRows:analysis.affectedRows,approvedPatchCount:q.draft?.undo.reduce((n,d)=>n+d.cells.length,0)??0,limitations:['Local diagnostics only; never a store import or approval','Row coordinates refer to data records after confirmed header; no raw cells in reports'],...(detail?{detail}:{})};
}
const obj=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const integer=(v:unknown,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max;
const str=(v:unknown,max=120):v is string=>typeof v==='string'&&v.length>0&&v.length<=max;
const fields=(v:unknown,required:string[],optional:string[]=[]):v is Record<string,unknown>=>obj(v)&&required.every(k=>Object.hasOwn(v,k))&&Object.keys(v).every(k=>required.includes(k)||optional.includes(k));
/** Reports are untrusted display-only metadata, never accepted by repair or workflow gates. */
export function importQualityReport(text:string){
 if(new TextEncoder().encode(text).byteLength>1024*1024)error('Report exceeds 1 MiB');let v:unknown;try{v=JSON.parse(text)}catch{error('Malformed report')}
 safeQualityJson(v,1024*1024);
 if(!fields(v,['schemaVersion','kind','status','sourceDigest','currentDigest','schemaId','schemaRevision','suiteId','suiteRevision','coverage','checks','blocked','warnings','eventCount','affectedRows','approvedPatchCount','limitations'],['detail']))return error('Invalid report');
 if(v.schemaVersion!==1||v.kind!=='CE_QUALITY_REPORT'||!['SOURCE_DIAGNOSTIC','DRAFT_DIAGNOSTIC','DRAFT_CANDIDATE_VALIDATED'].includes(String(v.status))||![v.sourceDigest,v.currentDigest].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))||!str(v.schemaId)||!str(v.suiteId)||!integer(v.schemaRevision)||v.schemaRevision===0||!integer(v.suiteRevision)||v.suiteRevision===0||typeof v.blocked!=='boolean'||typeof v.warnings!=='boolean'||!integer(v.eventCount)||!integer(v.affectedRows,50000)||!integer(v.approvedPatchCount,200000)||!Array.isArray(v.limitations)||v.limitations.length>20||v.limitations.some(x=>!str(x,500)))return error('Invalid report metadata');
 const c=v.coverage;if(!fields(c,['rows','columns','status'])||!integer(c.rows,50000)||!integer(c.columns,100)||!['FULL','PARTIAL'].includes(String(c.status))||v.affectedRows>c.rows)return error('Invalid coverage');
 if(!Array.isArray(v.checks)||v.checks.length>500)return error('Invalid checks');
 const ids=new Set<string>();for(const r of v.checks){if(!fields(r,['ruleId','severity','status','count','numerator','denominator'],['groups','reason'])||!str(r.ruleId,150)||ids.has(r.ruleId)||!['BLOCK','WARN','INFO'].includes(String(r.severity))||!['PASS','FAIL','NA'].includes(String(r.status))||!integer(r.count,50000)||!integer(r.numerator,50000)||!integer(r.denominator,50000)||r.numerator>r.denominator||r.groups!==undefined&&!integer(r.groups,50000)||r.reason!==undefined&&!str(r.reason,500))return error('Invalid diagnostic');ids.add(r.ruleId)}
 if(v.detail!==undefined){const d=v.detail;if(!fields(d,['ruleId','page','pageSize','totalRows','logicalDataRows','coordinate'],['sourceCoordinate','sourceHeaderRecord','sourceRecordNumbers'])||!str(d.ruleId,150)||!ids.has(d.ruleId)||!integer(d.page,49)||d.pageSize!==1000||!integer(d.totalRows,50000)||d.coordinate!=='ONE_BASED_AFTER_CONFIRMED_HEADER'||!Array.isArray(d.logicalDataRows)||d.logicalDataRows.length>1000||d.logicalDataRows.some(x=>!integer(x,c.rows as number)||x===0)||new Set(d.logicalDataRows).size!==d.logicalDataRows.length)return error('Invalid detail');if(d.sourceCoordinate!==undefined||d.sourceHeaderRecord!==undefined||d.sourceRecordNumbers!==undefined){if(!['CSV_LOGICAL_RECORD','XLSX_PHYSICAL_ROW'].includes(String(d.sourceCoordinate))||!integer(d.sourceHeaderRecord,1048576)||d.sourceHeaderRecord===0||!Array.isArray(d.sourceRecordNumbers)||d.sourceRecordNumbers.length!==d.logicalDataRows.length||d.sourceRecordNumbers.some((x,i)=>!integer(x,1048576)||x<=(i?(d.sourceRecordNumbers as number[])[i-1]:d.sourceHeaderRecord as number)))return error('Invalid source coordinates')}}
 return {verification:'IMPORTED_UNVERIFIED' as const,report:structuredClone(v)};
}
