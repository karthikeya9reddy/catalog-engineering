'use client';
import {useRef,useState} from 'react';
const display=(v:unknown)=>{const text=typeof v==='object'?JSON.stringify(v):String(v??'—');return text.length>1200?text.slice(0,1200)+'… (full evidence in report)':text};
const ROW_HEIGHT=84, PAGE_SIZE=50, WINDOW_SIZE=12;
export function ReportTable({rows,label}:{rows:Record<string,unknown>[];label:string}){
 const [page,setPage]=useState(0),[scroll,setScroll]=useState(0),[expanded,setExpanded]=useState<number|null>(null);
 const region=useRef<HTMLDivElement>(null);
 const current=Math.min(page,Math.max(0,Math.ceil(rows.length/PAGE_SIZE)-1)),view=rows.slice(current*PAGE_SIZE,current*PAGE_SIZE+PAGE_SIZE),headers=[...new Set(view.flatMap(Object.keys))];
 const virtual=rows.length>PAGE_SIZE,first=virtual?Math.min(Math.max(0,view.length-WINDOW_SIZE),Math.max(0,Math.floor(scroll/ROW_HEIGHT)-2)):0,last=virtual?Math.min(view.length,first+WINDOW_SIZE):view.length;
 function changePage(next:number){setPage(next);setScroll(0);setExpanded(null);if(region.current)region.current.scrollTop=0}
 if(!rows.length)return <p className="muted">No records to display.</p>;
 return <><div ref={region} className={'table-wrap intelligence-report'+(virtual?' intelligence-virtual-report':'')} tabIndex={0} role="region" aria-label={label} onScroll={e=>{if(virtual)setScroll(e.currentTarget.scrollTop)}}><table aria-rowcount={rows.length+1}><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}{virtual&&<th>Evidence</th>}</tr></thead><tbody>
 {virtual&&first>0&&<tr aria-hidden="true" className="report-spacer"><td colSpan={headers.length+1} style={{height:first*ROW_HEIGHT}}/></tr>}
 {view.slice(first,last).map((r,i)=>{const index=first+i;return <tr key={index} aria-rowindex={current*PAGE_SIZE+index+2} className={virtual?'report-window-row':undefined}>{headers.map(h=><td key={h}>{virtual?<div className="report-cell-preview">{display(r[h])}</div>:display(r[h])}</td>)}{virtual&&<td><button data-control-tone="utility" className="secondary small" aria-expanded={expanded===index} onClick={()=>setExpanded(expanded===index?null:index)}>View row {current*PAGE_SIZE+index+1}</button></td>}</tr>})}
 {virtual&&last<view.length&&<tr aria-hidden="true" className="report-spacer"><td colSpan={headers.length+1} style={{height:(view.length-last)*ROW_HEIGHT}}/></tr>}
 </tbody></table></div>{virtual&&expanded!==null&&view[expanded]&&<div className="notice stack" role="region" aria-label={'Report row '+(current*PAGE_SIZE+expanded+1)}><div className="actions"><strong>Row {current*PAGE_SIZE+expanded+1} evidence</strong><button data-control-tone="warm" className="secondary small" onClick={()=>setExpanded(null)}>Close row evidence</button></div>{headers.map(h=><div key={h}><strong>{h}</strong><p className="report-evidence-value">{display(view[expanded][h])}</p></div>)}</div>}<div className="actions"><button data-control-tone="utility" className="secondary small" disabled={!current} onClick={()=>changePage(current-1)}>Previous</button><span aria-live="polite">{current*PAGE_SIZE+1}–{Math.min(rows.length,(current+1)*PAGE_SIZE)} of {rows.length}</span><button data-control-tone="utility" className="secondary small" disabled={(current+1)*PAGE_SIZE>=rows.length} onClick={()=>changePage(current+1)}>Next</button></div></>;
}
