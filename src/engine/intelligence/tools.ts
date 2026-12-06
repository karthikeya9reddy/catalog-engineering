import {col,currency,decimal,duplicates,fail,gtin,money,qty,unique,reportBudget,boundedReport,type Table} from '../data';
import {CandidateIndex,type Candidate,type Budget} from './matching';
import {describe,compareSchema} from './drift';
import {inspectVariants} from './variants';
export const intelligenceIds=['schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner','variant-relationship-inspector','catalog-quality-report'] as const;
export type IntelligenceId=typeof intelligenceIds[number];
export type Columns={key:string;gtin:string;title:string;brand:string;model:string;cost:string;quantity:string};
export const emptyColumns:Columns={key:'',gtin:'',title:'',brand:'',model:'',cost:'',quantity:''};
export type IntelligenceInput={id:IntelligenceId;table:Table;other?:Table;first:Columns;second:Columns;trusted:boolean;keyKind:'SKU'|'GTIN';currency:string;otherCurrency:string;unit:string;otherUnit:string;thresholdBps:number;absoluteDelta:string;required:string[];supplierId:string;otherSupplierId:string};
type Row=Record<string,unknown>;
const result=(summary:string,rows:Row[],metadata:Row={})=>({schemaVersion:1,kind:'DIAGNOSTIC_NOT_FOR_IMPORT',summary,rows,metadata});
const get=(t:Table,r:string[],column:string)=>column?r[col(t,column)]??'':'';
function exactIndex(t:Table,field:string,keyKind:'SKU'|'GTIN'){
 if(!field)fail('IDENTITY','Explicit key column required');const i=col(t,field);if(t.numeric?.some(r=>r.includes(i)))fail('NUMERIC_ID','Numeric identity cannot preserve leading zeros');
 const m=unique(t,field);if(keyKind==='GTIN'&&[...m.keys()].some(k=>!gtin(k)))fail('GTIN','Invalid exact GTIN');return m;
}
function comparable(p:IntelligenceInput){currency(p.currency);currency(p.otherCurrency);if(p.currency!==p.otherCurrency||!p.unit.trim()||p.unit!==p.otherUnit)fail('DECLARATION','Declared currencies and units must match; no conversion');if(p.keyKind==='SKU'&&!p.trusted)fail('IDENTITY','Verify shared SKU namespace explicitly before comparison')}
function candidates(t:Table,m:Columns,keyKind:'SKU'|'GTIN'):Candidate[]{
 if(!t.rows.length)return [];
 const index=(name:string)=>name?col(t,name):-1;
 const keyIndex=index(m.key),gtinIndex=index(m.gtin),title=index(m.title),brand=index(m.brand),model=index(m.model);
 const identityIndexes=[keyIndex,gtinIndex].filter(i=>i>=0);
 return t.rows.map((r,i)=>{
  const key=r[keyIndex]??'',barcode=keyKind==='GTIN'?key:r[gtinIndex]??'';
  if(identityIndexes.some(c=>t.numeric?.[i]?.includes(c)))fail('NUMERIC_ID','Use text identity columns');
  return {key:JSON.stringify([key,barcode]),sku:keyKind==='SKU'?key:'',gtin:barcode,title:r[title]??'',brand:r[brand]??'',model:r[model]??'',row:i+2};
 });
}
function identityReport(p:IntelligenceInput,o:Table){
 if(!p.first.key||!p.second.key)fail('IDENTITY','Explicit key mapping required');
 const base=candidates(p.table,p.first,p.keyKind),offers=candidates(o,p.second,p.keyKind),sku=new Map<string,Candidate[]>(),bar=new Map<string,Candidate[]>(),sourceCounts=new Map<string,number>();
 for(const c of base){for(const [k,m] of [[c.sku,sku],[c.gtin,bar]] as const){if(k){const a=m.get(k)??[];a.push(c);m.set(k,a)}}}
 for(const c of offers){for(const k of [c.sku&&'sku:'+c.sku,c.gtin&&'gtin:'+c.gtin].filter(Boolean))sourceCounts.set(k,(sourceCounts.get(k)??0)+1)}
 const cleanBase=base.filter(c=>(c.sku||c.gtin)&&(!c.sku||sku.get(c.sku)?.length===1)&&(!c.gtin||gtin(c.gtin)&&bar.get(c.gtin)?.length===1));
 const validBase=new Set(cleanBase),index=new CandidateIndex(cleanBase),budget:Budget={visits:0,scores:0};let unmatched=0,truncated=false;
 const reserve=reportBudget();const rowFor=(c:Candidate)=>{const s=c.sku&&p.trusted?sku.get(c.sku):undefined,b=c.gtin?bar.get(c.gtin):undefined,origin={source:'second',row:c.row,sku:c.sku,gtin:c.gtin};
  if(c.gtin&&!gtin(c.gtin)||!c.sku&&!c.gtin)return {...origin,status:'INVALID identity'};
  if((s?.length??0)>1||(b?.length??0)>1||[c.sku&&'sku:'+c.sku,c.gtin&&'gtin:'+c.gtin].filter(Boolean).some(k=>(sourceCounts.get(k)??0)>1))return {...origin,status:'AMBIGUOUS duplicate identity'};
  const match=s?.[0]??b?.[0];if(s?.[0]&&b?.[0]&&s[0].key!==b[0].key||match&&c.gtin&&match.gtin&&c.gtin!==match.gtin)return {...origin,status:'CONTRADICTORY verified identities'};
  if(match&&!validBase.has(match))return {...origin,status:'INVALID baseline identity'};
  if(match)return {...origin,status:'EXACT',baselineRow:match.row,key:match.key};
  unmatched++;if(unmatched>2000){truncated=true;return {...origin,status:'UNMATCHED — suggestion cap reached'}}const found=index.find(c,budget);truncated||=found.truncated;return {...origin,status:found.candidates.length?'UNMATCHED — advisory suggestions':'UNMATCHED',...found};
 };const rows=offers.map(c=>{const row=rowFor(c);reserve(row);return row});
 return result(rows.length+' supplier records; advisory only, no match applied',rows,{truncated,unmatched,baselineInvalid:base.length-cleanBase.length,budget,limitation:'Score is not probability. Confirm identities independently in Studio.'});
}
export function runIntelligenceTool(p:IntelligenceInput){
 const t=p.table,o=p.other;if(!intelligenceIds.includes(p.id))fail('TOOL','Unknown intelligence utility');if(t.rows.length>25000||o&&o.rows.length>25000)fail('ROW_LIMIT','Tool limit 25,000 rows per file');
 if(p.id==='variant-relationship-inspector'){if(t.sheet)fail('FORMAT','Use original Shopify-style CSV');const v=inspectVariants(t);return result(v.supported?v.graph.length+' variant records · '+v.issues.length+' diagnostics':'Unsupported variant layout',v.issues,{graph:v.graph,supported:v.supported,remedy:'Review exact handle and ordered option tuples; no edits made.'})}
 if(p.id==='catalog-quality-report'){
  const report=boundedReport();const rows=report.rows;report.push({check:'Structure',status:'EVALUATED',count:t.rows.length,denominator:t.rows.length,remedy:'Strict parser accepted structure; no semantic guarantee'});
  for(const field of p.required){const i=col(t,field);const affected=t.rows.flatMap((r,n)=>r[i]===undefined||r[i]===''?[n+2]:[]);report.push({check:'Required '+field,status:'EVALUATED',count:affected.length,denominator:t.rows.length,affected,remedy:'Review blank/missing fields in original file'})}
  if(!p.required.length)report.push({check:'Required fields',status:'NOT_EVALUATED',remedy:'Select required fields'});
  for(const [kind,field] of [['SKU',p.first.key],['GTIN',p.first.gtin]]){if(!field){report.push({check:'Duplicate '+kind,status:'NOT_EVALUATED',remedy:'Map identity column'});continue}const groups=duplicates(t,field),affected=groups.filter(g=>g.issue==='duplicate').flatMap(g=>g.rows);report.push({check:'Duplicate '+kind,status:'EVALUATED',count:affected.length,denominator:t.rows.length,affected,groups,remedy:'Verify duplicate identities; no automatic deletion'})}
  if(p.first.gtin){const i=col(t,p.first.gtin),affected=t.rows.flatMap((r,n)=>gtin(r[i])&&!t.numeric?.[n]?.includes(i)?[]:[n+2]);report.push({check:'Barcode validity (not authenticity)',status:'EVALUATED',count:affected.length,denominator:t.rows.length,affected,remedy:'Check exact barcode text and source'})}else report.push({check:'Barcode validity (not authenticity)',status:'NOT_EVALUATED',remedy:'Map GTIN column'});
  const v=inspectVariants(t);report.push({check:'Variant relationships',status:v.supported?'EVALUATED':'NOT_EVALUATED',count:v.supported?v.issues.length:null,denominator:t.rows.length,issues:v.issues,remedy:'Inspect supported layout and option pairs'});
  return result(t.rows.length+' catalog records · independent checks, overlapping issue counts',rows,{denominator:t.rows.length,limitation:'Issue counts overlap; no universal quality score. No data mutation.'});
 }
 if(!o)fail('FILE','Select both files');
 if(p.id==='schema-drift-comparator'){const a=describe(t,p.supplierId,1,p.currency,p.unit),b=describe(o,p.otherSupplierId,2,p.otherCurrency,p.otherUnit),report=compareSchema(a,b,p.required);return result(report.rows.length+' schema diagnostics · '+(report.blocked?'declared mismatch / required field missing':'review advisory differences'),report.rows,{coverage:report.coverage,limitation:report.limitation,previous:a,current:b})}
 if(p.id==='product-identity-inspector')return identityReport(p,o);
 comparable(p);const a=exactIndex(t,p.first.key,p.keyKind),b=exactIndex(o,p.second.key,p.keyKind),ai=col(t,p.first.cost),bi=col(o,p.second.cost);
 if(p.id==='cost-change-risk-scanner'&&(!Number.isSafeInteger(p.thresholdBps)||p.thresholdBps<0||p.thresholdBps>100000||p.absoluteDelta&&!/^\d{1,13}$/.test(p.absoluteDelta)))fail('POLICY','Invalid exact risk limits');
 const report=boundedReport(),rows=report.rows;for(const key of [...new Set([...a.keys(),...b.keys()])].sort()){const x=a.get(key),y=b.get(key);if(!x||!y){report.push({key,status:'NOT_COMPARABLE — absent from one input'});continue}
  const left=money(x[ai]),right=money(y[bi]),delta=right-left;
  if(p.id==='supplier-conflict-analyzer'){const av=get(t,x,p.first.quantity),bv=get(o,y,p.second.quantity);report.push({key,firstCost:decimal(left),secondCost:decimal(right),firstAvailable:av?qty(av):null,secondAvailable:bv?qty(bv):null,currency:p.currency,status:left===right?'EQUAL_COST':'COST_CONFLICT',remedy:'Review both offers independently; no selection or stock merge'})}
  else{const blocked=delta>0n&&(left===0n||delta*10000n>left*BigInt(p.thresholdBps))||!!p.absoluteDelta&&(delta<0n?-delta:delta)>BigInt(p.absoluteDelta);report.push({key,before:decimal(left),after:decimal(right),delta:decimal(delta),percentage:left===0n?'NA':String(delta*10000n/left)+' basis points (display truncated)',currency:p.currency,status:blocked?'BLOCK':'PASS',remedy:blocked?'Review threshold or source values':'Review source values before any use'})}
 }
 return result(rows.length+' distinct keys · '+(p.id==='cost-change-risk-scanner'?'risk diagnostics, not financial advice':'separate supplier offers'),rows,{limitation:'Diagnostic only. No conversion, automatic selection, inventory aggregation or import output.'});
}
