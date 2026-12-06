import type {StudioResult} from './adapter';
export type Diagnostic={code:string;severity:'BLOCK'|'WARN'|'INFO';stage:string;source?:string;row?:number;remedy?:string};
const order={BLOCK:0,WARN:1,INFO:2};
export function healthSummary(diagnostics:Diagnostic[],coverage:{evaluatedRows:number;totalRows:number;truncated:boolean}){
 const groups=new Map<string,{code:string;severity:Diagnostic['severity'];stage:string;events:number;rows:Set<string>;unavailable:number;example?:{source:string;row:number};remedy?:string}>();
 const all=new Set<string>();
 for(const d of diagnostics){
  const key=JSON.stringify([d.code,d.severity,d.stage]);
  const g=groups.get(key)??{code:d.code,severity:d.severity,stage:d.stage,events:0,rows:new Set<string>(),unavailable:0,remedy:d.remedy};
  g.events++;
  if(d.source&&Number.isSafeInteger(d.row)&&d.row!>0){const row=JSON.stringify([d.source,d.row]);g.rows.add(row);all.add(row);g.example??={source:d.source,row:d.row!}}else g.unavailable++;
  groups.set(key,g);
 }
 const compare=(a:string,b:string)=>a<b?-1:a>b?1:0;
 return {events:diagnostics.length,distinctRows:all.size,coverage,denominator:'Distinct source ID + logical record number; groups overlap. Missing source references are not counted as rows.',groups:[...groups.values()].sort((a,b)=>order[a.severity]-order[b.severity]||compare(a.code,b.code)||compare(a.stage,b.stage)).map(({rows,...g})=>({...g,distinctRows:rows.size}))};
}
export function runHealth(run:StudioResult,sourceRecords=run.counts.total){
 const issues:Diagnostic[]=run.issues.map(i=>({code:i.code,severity:i.severity,stage:i.code.startsWith('CUSTOM_')||i.code.startsWith('MAX_')?'RUN_POLICIES':'RECONCILE',source:i.source,row:i.row,remedy:i.message}));
 // INFO outcomes are not inherited blocking issues; preserve explicit coverage without inventing row coordinates.
 for(const p of run.intelligence?.policies??[])if(p.severity==='INFO'&&p.status!=='PASS')issues.push({code:p.kind,severity:'INFO',stage:'RUN_POLICIES',remedy:p.remedy});
 return healthSummary(issues,{evaluatedRows:sourceRecords,totalRows:sourceRecords,truncated:false});
}
type Count={currency:string;eligible:number;changed:number;unchanged:number;excluded:number;unresolved:number;comparable:number;increases:number;decreases:number;before:bigint;after:bigint};
const percentage=(delta:bigint,before:bigint)=>{
 if(before===0n)return null;const sign=delta<0n?-1n:1n,abs=delta*sign;
 return (sign*((2n*abs*10000n+before)/(2n*before))).toString();
};
export function simulate(run:StudioResult,choices:Record<string,string>={}){
 const g:Count={currency:run.rules.currency,eligible:run.reviews.length,changed:0,unchanged:0,excluded:0,unresolved:0,comparable:0,increases:0,decreases:0,before:0n,after:0n};
 for(const r of run.reviews){
  if(choices[r.key]==='keep'){g.excluded++;continue}
  if(r.status==='blocked'||r.status==='conflict'||r.after===null||!/^\d+$/.test(r.before)||!/^\d+$/.test(r.after)){g.unresolved++;continue}
  const before=BigInt(r.before),after=BigInt(r.after);
  g.comparable++;g.before+=before;g.after+=after;
  if(after===before)g.unchanged++;else {g.changed++;if(after>before)g.increases++;else g.decreases++}
 }
 const delta=g.after-g.before;
 return {kind:'HYPOTHETICAL_COSTS' as const,runDigest:run.digest,groups:[{...g,before:g.comparable?g.before.toString():null,after:g.comparable?g.after.toString():null,delta:g.comparable?delta.toString():null,percentageBps:g.comparable?percentage(delta,g.before):null,missing:g.eligible-g.comparable}],excludedSupplierRows:run.issues.filter(i=>i.code==='EXCLUDED').length,limitation:'Only comparable selected costs in one declared currency; blocked, unresolved and explicitly kept rows are excluded. No quantity, revenue, profit or live change.'};
}
