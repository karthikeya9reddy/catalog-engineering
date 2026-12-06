import type {Table} from '../engine/data';

/** A bounded, text-only preview. Nothing persists and no cells leave the session. */
export default function StudioSourcePreview({table}:{table:Table}){
 const clip=(value:string|undefined)=>value===undefined||value===''?'(empty)':value.length>80?value.slice(0,80)+'…':value;
 const headers=table.headers.slice(0,8);
 return <details className="studio-source-preview"><summary>Preview first two records</summary>
  <p className="muted">Check that the file looks right before confirming the mapping. Showing up to 8 columns and 2 rows; long values are shortened here only.</p>
  {table.rows.slice(0,2).map((row,i)=><div className="studio-preview-record" key={i}><strong>Record {i+1}</strong><dl>{headers.map((header,j)=><div key={j}><dt>{clip(header)}</dt><dd>{clip(row[j])}</dd></div>)}</dl></div>)}
  {!table.rows.length&&<p>No data records in this file.</p>}
 </details>;
}
