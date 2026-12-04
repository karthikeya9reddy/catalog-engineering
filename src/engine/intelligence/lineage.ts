import {money,fail,type Table} from '../data';
import type {StudioInput,Review} from '../operations';
export type SourceRef={source:string;hash:string;row:number;column:string;raw:string;typed:string};
export type FieldLineage={variantKey:string;field:'cost';before:string;after:string;baseline:SourceRef;selected:SourceRef;alternatives:SourceRef[];transforms:{multiplier:string;offset:string};decision:{offer:string;reason:string};ruleIds:string[]};
function ref(source:string,t:Table,row:number,column:string,expected:string):SourceRef{
 const idx=t.headers.indexOf(column),raw=t.rows[row-2]?.[idx];
 if(!source||!t.hash||idx<0||typeof raw!=='string'||money(raw).toString()!==expected)fail('LINEAGE','Missing or stale cost source evidence');
 return {source,hash:t.hash,row,column,raw,typed:expected};
}
export function fieldLineage(input:StudioInput,reviews:Review[]){
 const records:FieldLineage[]=[],errors:{key:string;row:number;message:string}[]=[];
 const sources=new Map(input.suppliers.map(s=>[s.id,s]));
 const rules=(input.intelligence?.suite.rules??[]).map(rule=>({id:rule.id,kind:rule.scope.kind,keys:new Set(rule.scope.kind==='run'?[]:rule.scope.keys)}));
 for(const r of reviews){if(r.after===null||r.after===r.before)continue;
  try{const refs=r.offers.map(o=>{const s=sources.get(o.source);if(!s)fail('LINEAGE','Missing offer source');return {id:o.id,ref:ref(o.source,s.table,o.row,s.mapping.cost,o.cost)}});
   const selected=refs.find(o=>o.id===r.selected);if(!selected)fail('LINEAGE','Selected cost evidence missing');
   records.push({variantKey:r.key,field:'cost',before:r.before,after:r.after,baseline:ref(input.baseline.id,input.baseline.table,r.row,input.baseline.mapping.cost,r.before),selected:selected.ref,alternatives:refs.map(o=>o.ref),transforms:{multiplier:input.multiplier,offset:input.offset},decision:{offer:selected.id,reason:input.decisionReasons?.[r.key]??(input.choices[r.key]?'Explicit offer selection':'Identical offers or single verified offer')},ruleIds:['SYSTEM_IDENTITY','SYSTEM_COST_ONLY','MAX_INCREASE_BPS',...(input.absoluteDelta?['MAX_ABSOLUTE_DELTA']:[]),...rules.filter(rule=>rule.kind==='run'||rule.kind==='variant'&&rule.keys.has(r.key)||rule.kind==='supplier'&&r.offers.some(o=>rule.keys.has(o.source))).map(rule=>rule.id)]});
  }catch(e){errors.push({key:r.key,row:r.row,message:e instanceof Error?e.message:'Missing lineage'})}
 }
 return {schemaVersion:1 as const,records,errors};
}
