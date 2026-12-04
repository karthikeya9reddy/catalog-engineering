import {decimal,fail} from '../data';
import type {StudioInput,runStudio} from '../operations';
type Run=Awaited<ReturnType<typeof runStudio>>;
export function conflictRows(run:Run,filter:{supplier?:string;status?:string;sort?:'cost'|'delta'|'key';minDelta?:string}={}){
 const rows=run.reviews.flatMap(r=>r.offers.map(o=>({key:r.key,sku:r.sku,status:r.status,selected:r.selected===o.id,offer:o.id,source:o.source,row:o.row,cost:o.cost,before:r.before,delta:(BigInt(o.cost)-BigInt(r.before)).toString(),quantity:o.quantity,currency:run.rules.currency}))).filter(r=>(!filter.supplier||r.source===filter.supplier)&&(!filter.status||r.status===filter.status)&&(!filter.minDelta||BigInt(r.delta)>=BigInt(filter.minDelta)));
 const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0;
 return rows.sort((a,b)=>{if(filter.sort==='cost'||filter.sort==='delta'){const field=filter.sort,d=BigInt(a[field])-BigInt(b[field]);if(d!==0n)return d<0n?-1:1}return cmp(a.key,b.key)||cmp(a.offer,b.offer)}).map(r=>({...r,costDisplay:decimal(r.cost),deltaDisplay:decimal(r.delta)}));
}
export function batchPreview(run:Run,kind:'keep'|'exclude',ids:string[]){
 const eligible=new Set(kind==='keep'?run.reviews.filter(r=>r.status==='conflict').map(r=>r.key):run.issues.filter(i=>i.code==='UNMATCHED').map(i=>JSON.stringify([i.source,i.row])));
 const selected=[...new Set(ids)];if(!selected.length||selected.some(id=>!eligible.has(id)))fail('BATCH','Only eligible conflicts or clean unmatched rows may be batch reviewed');
 return {digest:run.digest,kind,ids:selected,count:selected.length};
}
export function applyBatch(run:Run,input:StudioInput,preview:ReturnType<typeof batchPreview>,reason:string,confirmed:boolean){
 if(!confirmed||!reason.trim()||reason.length>1000||run.digest!==preview.digest)fail('BATCH','Fresh preview, confirmation and reason required');
 const checked=batchPreview(run,preview.kind,preview.ids);if(checked.count!==preview.count)fail('BATCH','Preview count changed');
 const prior={choices:{...input.choices},exclusions:{...input.exclusions}};const choices={...prior.choices},exclusions={...prior.exclusions};
 for(const id of checked.ids)if(checked.kind==='keep')choices[id]='keep';else exclusions[id]=reason;
 return {choices,exclusions,undo:prior,reason,previousDigest:run.digest};
}
