'use client';
import {verifiedExample} from './verified-example';
import {merchantRecovery} from './merchant-guidance';
import {useEffect,useRef,useState} from 'react';
import {LocalWorker} from './client';
import Link from './DocumentLink';
import {useToolClientReady} from './useClientReady';
import {ToolFileInput,ToolInputPreview} from './ToolInputPreview';
import {ToolJourneyNav,ToolJourneyPanel,useToolJourney} from './ToolJourney';
import type {Table} from '../engine/data';
import type {FileToolId} from '../engine/operations-review/file-content';
import type {CsvPreparation,FilePreview} from '../engine/operations-review/csv-preparation';
import type {previewExcel} from '../engine/operations-review/excel-preparation';
type Input=CsvPreparation|{kind:'excel';table:Table};
type Preview=FilePreview|Awaited<ReturnType<typeof previewExcel>>;
type Prepared={files:{name:string;records:number;bytes:number;content:string|ArrayBuffer}[]};
const limit='For preparation/review — not verified for store import';
export default function FilePreparationTool({id}:{id:FileToolId}){
 const [sample,setSample]=useState(false);
 const ready=useToolClientReady(),worker=useRef<LocalWorker|null>(null),revision=useRef(0);
 const [first,setFirst]=useState<Table|null>(null),[second,setSecond]=useState<Table|null>(null),[delimiter,setDelimiter]=useState(','),[rows,setRows]=useState('1000'),[group,setGroup]=useState(''),[mapping,setMapping]=useState<{name:string;source:number}[]>([]);
 const [preview,setPreview]=useState<Preview|null>(null),[prepared,setPrepared]=useState<Prepared|null>(null),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const merge=id==='csv-merger',split=id==='csv-splitter',map=id==='csv-column-mapper',filesReady=!!first&&(!merge||!!second);
 const journey=useToolJourney(filesReady,!!preview);
 useEffect(()=>{const c=new BroadcastChannel('catalog-lifecycle');c.onmessage=e=>{if(e.data!=='clear')return;revision.current++;worker.current?.cancel();setSample(false);setFirst(null);setSecond(null);setMapping([]);setGroup('');setRows('1000');setDelimiter(',');setPreview(null);setPrepared(null);setConfirmed(false);setBusy(false);setError('Local files cleared.')};return()=>{c.close();revision.current++;worker.current?.cancel()}},[]);
 function invalidate(){revision.current++;worker.current?.cancel();setBusy(false);setPreview(null);setPrepared(null);setConfirmed(false);setError('')}
 async function load(file:File,index:0|1){
  invalidate();if(sample){setSample(false);setFirst(null);setSecond(null);setMapping([]);setGroup('');setRows('1000')}if(index===0){setFirst(null);setMapping([]);setGroup('')}else setSecond(null);
  if(!/\.csv$/i.test(file.name)){setError('Choose a CSV file.');return}
  const r=revision.current;setBusy(true);
  try{const t=await (worker.current??=new LocalWorker()).parse(file,'',delimiter);
   if(r!==revision.current)return;
   if(index===0){setFirst(t);setMapping(t.headers.map(()=>({name:'',source:-1})))}else setSecond(t);
  }catch(e){if(r===revision.current)setError(e instanceof Error?e.message:'Cannot read file')}finally{if(r===revision.current)setBusy(false)}
 }
 async function example(){
 if((first||second)&&!window.confirm("Replace the selected files, settings and results with a synthetic example?"))return;

  const n=revision.current;setBusy(true);
  try{const w=worker.current??=new LocalWorker(),a=await w.parse(await verifiedExample(id,new File(['SKU,Title\n001,Sample tee\n002,Sample hat\n'],'example.csv'),'first',()=>n===revision.current),'',',');if(n!==revision.current)return;
   const b=merge?await w.parse(await verifiedExample(id,new File(['Title,SKU\nSample bag,003\n'],'example-second.csv'),'second',()=>n===revision.current),'',','):null;if(n!==revision.current)return;
   const targets=a.headers.map((h,i)=>({name:h,source:i}));
   const input:Input=merge?{kind:'merge',tables:[a,b!]}:split?{kind:'split',table:a,maxRows:1,groupColumn:null}:map?{kind:'map',table:a,targetHeaders:a.headers,sourceByTarget:targets.map(t=>t.source)}:{kind:'excel',table:a};
   const output=await w.run<Preview>('file-preview',input);
   if(n!==revision.current)return;
   invalidate();setDelimiter(',');setGroup('');setRows('1');setSample(true);
   setFirst(a);setSecond(b);setMapping(targets);setPreview(output);
  }catch(e){if(n===revision.current)setError(String(e))}finally{if(n===revision.current)setBusy(false)}
 }
 async function template(file:File){
  invalidate();const n=revision.current;setBusy(true);
  try{if(!first||!/\.csv$/i.test(file.name)||file.size>1024*1024)throw Error('Choose a CSV header-only template (up to 1 MiB)');
   const t=await (worker.current??=new LocalWorker()).parse(file,'',delimiter);
   if(n!==revision.current)return;
   if(t.rows.length!==0||t.headers.length!==first.headers.length)throw Error('Template must contain exactly one header record and the same column count as the source');
   setMapping(t.headers.map(name=>({name,source:-1})));
  }catch(e){if(n===revision.current)setError(e instanceof Error?e.message:'Template rejected')}finally{if(n===revision.current)setBusy(false)}
 }
 function input():Input{
  if(!first)throw new Error('Choose a CSV file');
  if(merge){if(!second)throw new Error('Choose the second CSV file');return {kind:'merge',tables:[first,second]}}
  if(split)return {kind:'split',table:first,maxRows:Number(rows),groupColumn:group||null};
  if(map)return {kind:'map',table:first,targetHeaders:mapping.map(v=>v.name),sourceByTarget:mapping.map(v=>v.source)};
  return {kind:'excel',table:first};
 }
 async function run(final:boolean){
  if(final&&(!preview||!confirmed))return;
  const digest=preview?.digest;
  if(!final)invalidate();else{setPrepared(null);setError('')}
  const r=++revision.current;setBusy(true);
  try{const local=(worker.current??=new LocalWorker()),q=input();
   if(final){const value=await local.run<Prepared>('file-confirm',{input:q,digest,confirmed:true});if(r===revision.current)setPrepared(value)}
   else{const value=await local.run<Preview>('file-preview',q);if(r===revision.current)setPreview(value)}
  }catch(e){if(r===revision.current){setError(e instanceof Error?e.message:'Preparation failed');setPrepared(null)}}finally{if(r===revision.current)setBusy(false)}
 }
 function downloadFile(file:Prepared['files'][number]){
  if(!prepared||!preview||!confirmed)return;
  const url=URL.createObjectURL(new Blob([file.content],{type:typeof file.content==='string'?'text/csv;charset=utf-8':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const a=document.createElement('a');a.href=url;a.download=(sample?"synthetic-":"")+file.name;try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
 }
 return <section className="panel stack" aria-label="Prepare a catalog file">
  <ToolJourneyNav journey={journey}/>
  <p role="status">{sample?"Synthetic example. Choosing your own file clears all practice inputs.":""}</p><p className="muted">{limit}. Files stay in your browser. Maximum 10 MiB and 25,000 records per input; output at most 10 MiB in total.</p>
  <ToolJourneyPanel journey={journey} index={0}><button type="button" className="secondary" disabled={!ready||busy} onClick={()=>void example()}>Load synthetic example</button>
   <label>CSV delimiter<select value={delimiter} disabled={busy} onChange={e=>{invalidate();setDelimiter(e.target.value);setSample(false);setFirst(null);setSecond(null);setMapping([]);setGroup('')}}><option value=",">Comma</option><option value=";">Semicolon</option><option value={'\t'}>Tab</option></select></label>
   <ToolFileInput label={merge?'First CSV':'Source CSV'} accept=".csv" busy={!ready||busy} onFile={f=>void load(f,0)} table={first}/>
   {first&&<ToolInputPreview table={first} label="First file"/>}
   {merge&&<><ToolFileInput label="Second CSV" accept=".csv" busy={!ready||busy} onFile={f=>void load(f,1)} table={second}/>{second&&<ToolInputPreview table={second} label="Second file"/>}<p>First file followed by second; matching exact header names align reordered columns. No deduplication.</p></>}
  </ToolJourneyPanel>
  <ToolJourneyPanel journey={journey} index={1}>
   {split&&<><label>Maximum records per part<input type="number" min="1" max="25000" value={rows} onChange={e=>{invalidate();setRows(e.target.value)}} disabled={busy}/></label><label>Keep contiguous groups together<select value={group} onChange={e=>{invalidate();setGroup(e.target.value)}} disabled={busy}><option value="">Ordinary row splitting</option>{first?.headers.map(h=><option key={h}>{h}</option>)}</select></label><p>Ordinary row splitting can separate related product, variant or image rows. Group mode blocks blank or noncontiguous groups.</p></>}
   {map&&<><label>Optional header-only target CSV<input type="file" accept=".csv" disabled={busy||!first} onChange={e=>{if(e.target.files?.[0])void template(e.target.files[0]);e.target.value=''}}/></label><p>Supply every target header in order and explicitly choose one source column per target. No source columns may be dropped.</p>{mapping.map((v,i)=><div className="stack" key={i}><label>Target header {i+1}<input value={v.name} disabled={busy} onChange={e=>{invalidate();setMapping(a=>a.map((x,j)=>j===i?{...x,name:e.target.value}:x))}}/></label><label>Source column {i+1}<select value={v.source} disabled={busy} onChange={e=>{invalidate();setMapping(a=>a.map((x,j)=>j===i?{...x,source:Number(e.target.value)}:x))}}><option value="-1">Choose source column</option>{first?.headers.map((h,j)=><option key={j} value={j}>{h}</option>)}</select></label></div>)}</>}
   {id==='csv-to-excel'&&<p>Single Catalog worksheet; every cell is stored as text. Independent re-read must match all records before download.</p>}
   <button type="button" disabled={!ready||busy||!filesReady} onClick={()=>void run(false)}>Preview output</button>
  </ToolJourneyPanel>
  {busy&&<div role="status">Processing locally… <button type="button" className="secondary" onClick={invalidate}>Cancel</button></div>}
  {error&&<div role="alert"><p>{error}</p><p>{merchantRecovery(error)}</p>{merge&&error.includes('HEADER_MISMATCH')&&<Link href="/tools/csv-column-mapper/">Align headers using CSV Column Mapper →</Link>}</div>}<button type="button" className="secondary" onClick={()=>{invalidate();setSample(false);setFirst(null);setSecond(null);setMapping([]);setGroup('')}}>Clear files</button>
  <ToolJourneyPanel journey={journey} index={2}>
   {preview&&<><h2>Review prepared output</h2><p>{preview.warning}</p><p>Source records: {preview.sourceRecords.join(' + ')}. {preview.parts.length} output file(s).</p><ul>{preview.parts.map(f=><li key={f.name}>{f.name} · {f.records} records · {f.bytes} bytes</li>)}</ul><div className="table-wrap" tabIndex={0} role="region" aria-label="Output sample"><table><thead><tr>{preview.headers.slice(0,5).map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{preview.sample.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div><p className="muted">Up to five columns and three records shown.</p>{map&&<details><summary>Review all column mappings</summary><ol>{mapping.map((v,i)=><li key={i}>{first?.headers[v.source]} → {v.name}</li>)}</ol></details>}<label><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>{setConfirmed(e.target.checked);setPrepared(null)}}/> I reviewed the exact settings and preview. This is not store import approval.</label><button type="button" disabled={!confirmed||busy} onClick={()=>void run(true)}>Prepare download</button>{prepared&&<div role="status"><p>{prepared.files.length} verified file(s) ready.</p>{prepared.files.map(f=><button type="button" key={f.name} onClick={()=>downloadFile(f)}>Download {f.name}</button>)}</div>}</>}
  </ToolJourneyPanel>
 </section>
}
