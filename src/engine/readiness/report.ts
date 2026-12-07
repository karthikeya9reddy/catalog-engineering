import {fail} from '../data';
import {safeQualityJson} from '../quality/schema';
import {type ReadinessResult} from './evaluate';
import {type MigrationResult} from './migration';
export function readinessReport(result:ReadinessResult,revision:number,detail:boolean,migration?:MigrationResult){
 if(result.revision!==revision)fail('READINESS_REPORT','Inputs changed; run checks again');
 const report={schemaVersion:1,kind:'CE_CHANNEL_READINESS_REPORT',label:'CE_DIAGNOSTIC_NOT_FOR_IMPORT',runDigest:result.runDigest,ruleEvidenceVersion:result.ruleEvidenceVersion,coverage:{rows:result.rows,columns:result.columns},profiles:result.results.map(r=>({...r,checks:r.checks.map(c=>({...c,rows:detail?c.rows:[],detailScope:detail?'First 1000 failing record references only':'Summary only'}))})),mappingCoverage:result.mappingCoverage,...(migration?{migrationSummary:{counts:migration.counts,sourceRows:migration.sourceRows,destinationRows:migration.destinationRows,limitation:migration.limitation}}:{}),limitations:['Local selected checks only; external approval not verified','No platform import or authorization','No raw cells or file names; optional record references bounded'],generatedAt:new Date().toISOString()};
 const data=JSON.stringify(report,null,2);if(new TextEncoder().encode(data).length>10*1024*1024)fail('READINESS_REPORT','Report exceeds 10 MiB; disable detail or select fewer profiles');return data;
}
export function importReadinessReport(text:string){
 if(new TextEncoder().encode(text).length>10*1024*1024)fail('READINESS_REPORT','Report exceeds 10 MiB');const r=JSON.parse(text);safeQualityJson(r,10*1024*1024);if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!['schemaVersion','kind','label','runDigest','ruleEvidenceVersion','coverage','profiles','mappingCoverage','migrationSummary','limitations','generatedAt'].includes(k))||r.schemaVersion!==1||r.kind!=='CE_CHANNEL_READINESS_REPORT'||r.label!=='CE_DIAGNOSTIC_NOT_FOR_IMPORT'||!Array.isArray(r.profiles)||r.profiles.length>3)fail('READINESS_REPORT','Invalid report');
 // Never expose arbitrary imported fields as approvals, URLs, executable data or trusted results.
 return {verification:'IMPORTED_UNVERIFIED' as const,summary:'Imported diagnostic evidence only. Run local checks on fresh files; imported reports cannot authorize any export.'};
}
