/** O05 — normalized, explicitly scoped reconciliation evidence. Never an export gate. */
import {currency,decimal,money,fail,type Currency} from '../data';
import type {runStudio} from '../operations';
export type ImpactRow={identity:string;outcome:'changed'|'unchanged'|'ambiguous'|'unmatched'|'excluded'|'unknown';currency?:string|null;baseline?:string;candidate?:string;unit?:string;candidateUnit?:string};
export function summarizeImpact(rows:readonly ImpactRow[]){
 if(rows.length>100000)fail('IMPACT_LIMIT','Narrow the selected scope');
 const byIdentity=new Map<string,ImpactRow|null>();
 for(const row of rows){if(!row.identity||byIdentity.has(row.identity))byIdentity.set(row.identity,null);else byIdentity.set(row.identity,row)}
 const counts={changed:0,unchanged:0,ambiguous:0,unmatched:0,excluded:0,unknown:0};
 const groups=new Map<string,{currency:Currency;unit:string;records:number;baseline:bigint;candidate:bigint}>();
 let monetaryUnknown=0;
 for(const row of byIdentity.values()){
  if(!row){counts.ambiguous++;continue}
  counts[row.outcome]++;
  if(row.outcome!=='changed'&&row.outcome!=='unchanged')continue;
  try{
   if(!row.currency||!row.unit||row.unit!==row.candidateUnit||row.baseline===undefined||row.candidate===undefined)throw Error('Not comparable');
   const c=currency(row.currency),a=money(row.baseline),b=money(row.candidate);
   if((row.outcome==='changed')===(a===b))throw Error('Inconsistent comparison');
   const key=JSON.stringify([c,row.unit]),g=groups.get(key)??{currency:c,unit:row.unit,records:0,baseline:0n,candidate:0n};
   g.records++;g.baseline+=a;g.candidate+=b;groups.set(key,g);
  }catch{monetaryUnknown++}
 }
 return {counts,monetaryUnknown,groups:[...groups.values()].map(g=>({currency:g.currency,unit:g.unit,records:g.records,baseline:decimal(g.baseline),candidate:decimal(g.candidate),delta:decimal(g.candidate-g.baseline)})),limitation:'Selected verified comparisons only; totals are matched-row cost sums, not inventory value, revenue, or creation/deletion instructions.'};
}
export type Impact=ReturnType<typeof summarizeImpact>;
/** Use existing reconciliation, without treating unresolved offers or absent records as changes. */
export function reconciliationImpact(r:Awaited<ReturnType<typeof runStudio>>,baselineId:string,declaredUnit:string,otherUnit:string){
 const blocked=new Set(r.issues.filter(i=>i.source===baselineId&&i.severity==='BLOCK').map(i=>i.row));
 const rows:ImpactRow[]=r.reviews.map(x=>({identity:x.key,outcome:blocked.has(x.row)||x.status==='blocked'||x.status==='conflict'||x.offers.length>1?'ambiguous':!x.offers.length?'unmatched':x.after===null?'unknown':x.status==='ready'?'changed':'unchanged',currency:r.rules.currency,baseline:decimal(x.before),candidate:x.after===null?undefined:decimal(x.after),unit:declaredUnit,candidateUnit:otherUnit}));
 return {baseline:summarizeImpact(rows),supplierDiagnostics:{unmatched:r.issues.filter(i=>i.source!==baselineId&&i.code==='UNMATCHED').length,excluded:r.issues.filter(i=>i.source!==baselineId&&i.code==='EXCLUDED').length,invalid:r.issues.filter(i=>i.source!==baselineId&&i.code==='SOURCE').length},limitation:'Baseline identity counts and supplier diagnostic counts have different denominators and must not be added.'};
}
