'use client';
import {useState} from 'react';
const display=(v:unknown)=>{const text=typeof v==='object'?JSON.stringify(v):String(v??'—');return text.length>1200?text.slice(0,1200)+'… (full evidence in report)':text};
export function ReportTable({rows,label}:{rows:Record<string,unknown>[];label:string}){
 const [page,setPage]=useState(0);const current=Math.min(page,Math.max(0,Math.ceil(rows.length/50)-1)),view=rows.slice(current*50,current*50+50),headers=[...new Set(view.flatMap(Object.keys))];
 if(!rows.length)return <p className="muted">No records to display.</p>;
 return <><div className="table-wrap intelligence-report" tabIndex={0} role="region" aria-label={label}><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{view.map((r,i)=><tr key={i}>{headers.map(h=><td key={h}>{display(r[h])}</td>)}</tr>)}</tbody></table></div><div className="actions"><button className="secondary small" disabled={!current} onClick={()=>setPage(current-1)}>Previous</button><span>{current*50+1}–{Math.min(rows.length,(current+1)*50)} of {rows.length}</span><button className="secondary small" disabled={(current+1)*50>=rows.length} onClick={()=>setPage(current+1)}>Next</button></div></>;
}
