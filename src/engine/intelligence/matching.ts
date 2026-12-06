import {col,fail,reportBudget,type Table} from '../data';
import {runStudio,type Source,type StudioInput} from '../operations';

export type TextMapping={title:string;brand?:string;model?:string;option?:string};
export type Candidate={key:string;sku:string;gtin:string;title:string;brand:string;model:string;option?:string;row:number};
export type Budget={visits:number;scores:number};
const order=(a:string,b:string)=>a<b?-1:a>b?1:0;
export function tokens(s:string){const all=[...new Set(s.normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean))].sort(order);return {values:[...new Set(all.slice(0,32).map(s=>s.slice(0,128)))],truncated:all.length>32||all.some(x=>x.length>128)}}
const norm=(s:string)=>s.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
const contradiction=(a:Candidate,b:Candidate)=>!!(a.gtin&&b.gtin&&a.gtin!==b.gtin);
export class CandidateIndex{
 private postings=new Map<string,Candidate[]>();
 private indexed=new Map<string,ReturnType<typeof tokens>>();
 constructor(candidates:Candidate[]){for(const b of [...candidates].sort((a,b)=>order(a.key,b.key))){const t=tokens(b.title);this.indexed.set(b.key,t);for(const token of t.values){const list=this.postings.get(token)??[];list.push(b);this.postings.set(token,list)}}}
 find(offer:Candidate,budget:Budget={visits:0,scores:0}){
  const title=tokens(offer.title),found=new Map<string,Candidate>();let visits=0,scored=0,truncated=title.truncated;
  outer:for(const token of title.values){for(const c of this.postings.get(token)??[]){if(visits>=500||budget.visits>=2_000_000){truncated=true;break outer}visits++;budget.visits++;if(contradiction(offer,c))continue;if(!found.has(c.key)&&found.size>=100){truncated=true;continue}found.set(c.key,c)}}
  const offered=new Set(title.values);
  const candidates=[];
  for(const c of [...found.values()].sort((a,b)=>order(a.key,b.key))){if(budget.scores>=250_000){truncated=true;break}budget.scores++;scored++;const t=this.indexed.get(c.key)!;truncated||=t.truncated;const intersection=t.values.filter(x=>offered.has(x)).length,union=new Set([...t.values,...offered]).size;const titleScore=union?Math.floor(70*intersection/union):0;
   const brand=norm(offer.brand),model=norm(offer.model),brandScore=brand&&brand===norm(c.brand)?15:0,modelScore=model&&model===norm(c.model)?15:0,score=titleScore+brandScore+modelScore;
   if(score>=30)candidates.push({key:c.key,row:c.row,sku:c.sku,gtin:c.gtin,title:c.title,brand:c.brand,model:c.model,option:c.option??'',score,evidence:{intersection,union,titleScore,brandScore,modelScore,brandAvailable:!!(brand&&c.brand),modelAvailable:!!(model&&c.model),optionCaution:!!(offer.option&&c.option&&norm(offer.option)!==norm(c.option))}});
  }
  candidates.sort((a,b)=>b.score-a.score||order(a.key,b.key));
  return {candidates:candidates.slice(0,5),candidateCount:candidates.length,visits,scored,truncated};
 }
}
function text(t:Table,r:string[],column:string|undefined){return column?r[col(t,column)]??'':''}
function candidate(s:Source,i:number,key:string,map:TextMapping):Candidate{const r=s.table.rows[i];return {key,row:i+2,sku:text(s.table,r,s.mapping.sku),gtin:text(s.table,r,s.mapping.gtin),title:text(s.table,r,map.title),brand:text(s.table,r,map.brand),model:text(s.table,r,map.model),option:text(s.table,r,map.option)}}
export async function studioSuggestions(input:StudioInput,mappings:Record<string,TextMapping>){
 const run=await runStudio(input);
 if(run.issues.some(i=>i.source===input.baseline.id&&['IDENTITY','GTIN','DUPLICATE'].includes(i.code)))fail('BASELINE','Resolve invalid baseline identity before suggestions');
 const bm=mappings[input.baseline.id]??{title:''},idx=new CandidateIndex(run.reviews.map((r,i)=>candidate(input.baseline,i,r.key,bm)));
 const unmatched=run.issues.filter(i=>i.code==='UNMATCHED'),budget={visits:0,scores:0};
 const sources=new Map(input.suppliers.map(s=>[s.id,s]));
 const reserve=reportBudget();const rows=unmatched.slice(0,2000).map(i=>{const s=sources.get(i.source)!;const o=candidate(s,i.row-2,JSON.stringify([s.id,i.row]),mappings[s.id]??{title:''});const row={source:s.id,sourceHash:s.table.hash,sourceRow:i.row,offer:o,...idx.find(o,budget)};reserve(row);return row});
 return {schemaVersion:1,candidateSetVersion:1,digest:run.digest,rows,totalUnmatched:unmatched.length,truncated:unmatched.length>2000||rows.some(r=>r.truncated),budget};
}
export type ConfirmRequest={input:StudioInput;mappings:Record<string,TextMapping>;digest:string;source:string;row:number;key:string;verified:boolean;reason:string;save:boolean};
export async function confirmCrosswalk(q:ConfirmRequest){
 if(q.verified!==true||!q.reason.trim()||q.reason.length>1000)fail('CONFIRM','Explicitly verify product and variant identity and provide reason');
 const result=await studioSuggestions(q.input,q.mappings);
 if(result.digest!==q.digest)fail('STALE','Stale run; recompute suggestions');
 const row=result.rows.find(r=>r.source===q.source&&r.sourceRow===q.row),c=row?.candidates.find(c=>c.key===q.key),s=q.input.suppliers.find(s=>s.id===q.source);
 if(!row||!c||!s||!row.offer.sku||!c.sku)fail('CONFIRM','Unique supplier and baseline SKU required');
 const skuCol=col(s.table,s.mapping.sku);
 if(s.table.rows.filter(r=>r[skuCol]===row.offer.sku).length!==1)fail('CONFIRM','Supplier identifier must be unique');
 const existing=Object.entries(s.crosswalk??{});
 if(existing.some(([k,v])=>k===row.offer.sku&&v!==c.sku||k!==row.offer.sku&&v===c.sku))fail('CROSSWALK','Conflicting one-to-one crosswalk');
 const crosswalk=Object.fromEntries([...existing,[row.offer.sku,c.sku]]);
 const check=await runStudio({...q.input,choices:{},exclusions:{},suppliers:q.input.suppliers.map(x=>x.id===s.id?{...x,crosswalk}:x)});
 if(!check.reviews.some(r=>r.key===c.key&&r.offers.some(o=>o.source===s.id&&o.row===q.row))||check.issues.some(i=>i.source===s.id&&i.row===q.row&&i.severity==='BLOCK'))fail('CONFIRM','Identity revalidation failed');
 return {schemaVersion:1,source:s.id,sourceHash:s.table.hash,baselineHash:q.input.baseline.table.hash,crosswalk,reason:q.reason,save:q.save===true,previousDigest:q.digest};
}
