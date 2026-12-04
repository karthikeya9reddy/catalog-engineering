import {col,currency,fail,type Table} from '../data';
import {tokens} from './matching';
export type Descriptor={schemaVersion:1;supplierId:string;revision:number;headers:string[];sheet:string;currency:string;unit:string;sampleSize:number;totalRows:number;types:Record<string,number[]>};
const kinds=['blank','numeric','text','ambiguous'] as const;
const category=(s:string)=>!s.trim()?0:/^\d+(\.\d+)?$/.test(s)?1:/^[+-]?\d|^\s*[=+@-]/.test(s)?3:2;
export function describe(t:Table,supplierId:string,revision:number,declaredCurrency:string,unit:string):Descriptor{
 currency(declaredCurrency);if(!supplierId.trim()||!unit.trim()||!Number.isSafeInteger(revision)||revision<1)fail('SCHEMA','Explicit supplier, unit and revision required');
 const sample=t.rows.slice(0,200),types=Object.fromEntries(t.headers.map((h,i)=>{const counts=[0,0,0,0];sample.forEach(r=>counts[category(r[i]??'')]++);return [h,counts]}));
 return {schemaVersion:1,supplierId,revision,headers:[...t.headers],sheet:t.sheet??'',currency:declaredCurrency,unit,sampleSize:sample.length,totalRows:t.rows.length,types};
}
const normalize=(s:string)=>tokens(s).values.join(' ');
export function compareSchema(previous:Descriptor,current:Descriptor,mapped:string[]=[]){
 const rows:Record<string,unknown>[]=[];const diagnostic=(kind:string,field:string,severity='INFO',evidence:unknown='')=>rows.push({kind,field,severity,evidence});
 if(previous.supplierId!==current.supplierId)diagnostic('SUPPLIER_MISMATCH','supplier','BLOCK');
 if(previous.currency!==current.currency)diagnostic('CURRENCY_MISMATCH','currency','BLOCK',[previous.currency,current.currency]);
 if(previous.unit!==current.unit)diagnostic('UNIT_MISMATCH','unit','BLOCK',[previous.unit,current.unit]);
 if(previous.sheet!==current.sheet)diagnostic('SHEET_MISMATCH','sheet','BLOCK',[previous.sheet,current.sheet]);
 const added=current.headers.filter(h=>!previous.headers.includes(h)),removed=previous.headers.filter(h=>!current.headers.includes(h));
 added.forEach(h=>diagnostic('ADDED',h));removed.forEach(h=>diagnostic('REMOVED',h,mapped.includes(h)?'BLOCK':'INFO'));
 const common=previous.headers.filter(h=>current.headers.includes(h)),next=current.headers.filter(h=>previous.headers.includes(h));
 if(common.some((h,i)=>h!==next[i]))diagnostic('REORDERED','headers','INFO',{before:common,after:next});
 for(const h of removed){const normalized=normalize(h);const hits=added.filter(a=>normalize(a)===normalized);if(normalized&&hits.length===1&&removed.filter(r=>normalize(r)===normalized).length===1)diagnostic('POTENTIAL_RENAME',h,'INFO',hits[0])}
 if(previous.sampleSize&&current.sampleSize)for(const h of common){if(mapped.length&&!mapped.includes(h))continue;const a=previous.types[h],b=current.types[h];if(!a||!b)continue;const dominant=(v:number[])=>v.indexOf(Math.max(...v));if(dominant(a)!==dominant(b)||a.some((v,i)=>Math.abs(v*current.sampleSize-b[i]*previous.sampleSize)*4>=previous.sampleSize*current.sampleSize))diagnostic('OBSERVED_TYPE_DRIFT',h,'WARN',{categories:kinds,before:a,after:b});}
 if(!rows.length)diagnostic('UNCHANGED','observed schema');
 return {schemaVersion:1,rows,blocked:rows.some(r=>r.severity==='BLOCK'),coverage:{method:'First up to 200 logical records, including blanks',previous:previous.sampleSize,current:current.sampleSize,previousTotal:previous.totalRows,currentTotal:current.totalRows},limitation:'Declared currency/unit only; unmarked semantic changes cannot be detected. Rename suggestions are advisory.'};
}
export function reviseDescriptor(current:Descriptor,columns:string[]){if(columns.some(c=>!current.headers.includes(c)))fail('MAPPING','Remap required fields explicitly');return {...current,revision:current.revision+1}}
export function schemaColumns(t:Table,columns:string[]){return columns.map(c=>col(t,c))}
