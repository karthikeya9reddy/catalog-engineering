'use client';
import {useId,useState} from 'react';
import type {Table} from '../engine/data';

/** Same parser path for picker and drop; never process files synchronously on UI. */
export function ToolFileInput({label,accept,busy,onFile,table}:{label:string;accept:string;busy:boolean;onFile:(file:File)=>void;table:Table|null}){
 const id=useId(),[drag,setDrag]=useState(false);
 return <div className="tool-file-picker" data-drag={drag} onDragOver={e=>{e.preventDefault();if(!busy){e.dataTransfer.dropEffect='copy';setDrag(true)}}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);if(!busy&&e.dataTransfer.files[0])onFile(e.dataTransfer.files[0])}}>
  <label htmlFor={id}>{label}</label><span className="picker-hint">{table?'Replace this file or drop another':'Drop a file here, or choose one'}</span>
  <input id={id} type="file" accept={accept} disabled={busy} onChange={e=>{if(e.target.files?.[0])onFile(e.target.files[0]);e.target.value=''}}/>
 </div>
}
const clipped=(s:string)=>s.length>96?s.slice(0,96)+'…':s;
export function ToolInputPreview({table,label}:{table:Table;label:string}){
 const headers=table.headers.slice(0,5),rows=table.rows.slice(0,3);
 return <details className="tool-input-preview"><summary>{label} · preview first {rows.length} of {table.rows.length} records</summary>
  <div className="table-wrap" role="region" aria-label={label==='First file'?'First input preview':'Second input preview'} tabIndex={0}><table><thead><tr>{headers.map((h,i)=><th key={i}>{clipped(h)}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{headers.map((_,j)=><td key={j}>{clipped(r[j]??'')}</td>)}</tr>)}</tbody></table></div>
  <p className="muted">Showing up to 5 columns and 3 records. Analysis uses the complete unmodified file.</p>
 </details>
}
