export type SourceCoordinates={coordinate:'CSV_LOGICAL_RECORD'|'XLSX_PHYSICAL_ROW';headerRecord:number;dataRecords:number[];delimiter?:string};
export type Table={headers:string[];rows:string[][];hash:string;sheet?:string;numeric?:number[][];byteLength?:number;uncompressedBytes?:number;sourceCoordinates?:SourceCoordinates};
export type Diagnostic={code:string;severity:'BLOCK'|'WARN'|'INFO';source:string;row:number;field:string;message:string;remedy:string};
export const limits={bytes:10*1024*1024,rows:25000,cols:100,cell:65536,cells:2_000_000};
export function fail(code:string,message:string):never{throw new Error(code+': '+message)}
// Account for repeated source evidence before it is retained or cloned to the UI.
export function reportBudget(){let units=0;return (value:unknown)=>{units+=(JSON.stringify(value)?.length??0)+1;if(units>64*1024*1024)fail('REPORT_LIMIT','Report exceeds the local output budget; choose fewer columns or split the input')}}
export function boundedReport<T extends Record<string,unknown>=Record<string,unknown>>() {
 const rows:T[]=[],reserve=reportBudget();
 return {rows,push(row:T){reserve(row);rows.push(row)}};
}
export async function hash(bytes:BufferSource){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
export function canonical(v:unknown):string{if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v&&typeof v==='object')return '{'+Object.entries(v).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,x])=>JSON.stringify(k)+':'+canonical(x)).join(',')+'}';return JSON.stringify(v)??'null'}
export async function digest(v:unknown){return hash(new TextEncoder().encode(canonical(v)))}
export function csvRecords(text:string,delimiter=',',rowCap=limits.rows):string[][]{
 if(![',',';','\t'].includes(delimiter))fail('DIALECT','Choose comma, semicolon or tab');
 text=text.replace(/^\uFEFF/,''); const records:string[][]=[];let row:string[]=[],cell='',quoted=false,closed=false,cells=0;
 const push=()=>{if(cell.length>limits.cell)fail('CELL_LIMIT','Cell exceeds 64 KiB');row.push(cell);if(row.length>limits.cols||++cells>limits.cells)fail('TABLE_LIMIT','Too many cells');cell='';closed=false};
 const end=()=>{push();records.push(row);row=[];if(records.length>rowCap+1)fail('ROW_LIMIT','Too many records')};
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=c}else if(c===delimiter)push();else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;end()}else if(c==='"'&&!cell&&!closed)quoted=true;else {if(closed||c==='"')fail('CSV_QUOTE','Malformed quoting near record '+(records.length+1));cell+=c}if(cell.length>limits.cell)fail('CELL_LIMIT','Cell too large')}
 if(quoted)fail('CSV_QUOTE','Unclosed quoted field');if(row.length||cell||closed)end();return records
}
export function tableFromCSVRecords(records:string[][],headerIndex=0):Omit<Table,'hash'>{
 if(!Number.isSafeInteger(headerIndex)||headerIndex<0||headerIndex>=records.length)fail('HEADER','Choose an existing header row');const headers=records[headerIndex],rows=records.slice(headerIndex+1);if(!headers||headers.some(h=>!h.trim())||new Set(headers).size!==headers.length)fail('HEADER','Header must exist and be unique and nonblank');rows.forEach((r,i)=>{if(r.length!==headers.length)fail('RAGGED','Record '+(i+headerIndex+2)+' has '+r.length+' cells; expected '+headers.length)});return {headers,rows}
}
export function parseCSV(text:string,delimiter=',',rowCap=limits.rows):Omit<Table,'hash'>{return tableFromCSVRecords(csvRecords(text,delimiter,rowCap))}
export async function readCSV(buffer:ArrayBuffer,delimiter=',',studio=false):Promise<Table>{if(buffer.byteLength>(studio?20:10)*1024*1024)fail('FILE_LIMIT','File exceeds byte limit');const text=new TextDecoder('utf-8',{fatal:true}).decode(buffer);if(text.includes('\0'))fail('FORMAT','Unexpected binary data');return {...parseCSV(text,delimiter,studio?50000:25000),hash:await hash(buffer),byteLength:buffer.byteLength}}
export function unsafeCell(s:string){return /^[\s\u0000-\u001f]*[=+\-@]/u.test(s)||/^[\t\r\n]/.test(s)}
export function csv(rows:string[][],safe=true){return rows.map(row=>row.map(s=>{if(safe&&unsafeCell(s))fail('FORMULA','Formula-like value rejected; use diagnostic JSON');return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n')+'\r\n'}
export const currencies=['USD','EUR','GBP','INR'] as const;
export type Currency=typeof currencies[number];
export function currency(c:string):Currency{if(!currencies.includes(c as Currency))fail('CURRENCY','Select USD, EUR, GBP or INR; conversion unsupported');return c as Currency}
export function money(s:string):bigint{if(!/^\d+(?:\.\d{1,2})?$/.test(s))fail('MONEY','Invalid exact nonnegative decimal');const [a,b='']=s.split('.');const whole=a.replace(/^0+/,'')||'0';if(whole.length>11)fail('MONEY_LIMIT','Amount exceeds supported bound');const v=BigInt(whole)*100n+BigInt(b.padEnd(2,'0'));if(v>1000000000000n)fail('MONEY_LIMIT','Amount exceeds supported bound');return v}
export function decimal(v:bigint|string){const n=BigInt(v),abs=n<0n?-n:n;return (n<0n?'-':'')+(abs/100n)+'.'+String(abs%100n).padStart(2,'0')}
export function qty(s:string){if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))fail('QUANTITY','Nonnegative safe integer required');return Number(s)}
export function gtin(s:string){if(!/^\d+$/.test(s)||![8,12,13,14].includes(s.length))return false;let sum=0;for(let i=s.length-2,j=0;i>=0;i--,j++)sum+=Number(s[i])*(j%2===0?3:1);return (10-sum%10)%10===Number(s.at(-1))}
export function col(t:Table,name:string){const i=t.headers.indexOf(name);if(i<0)fail('COLUMN','Choose an existing column: '+name);return i}
export function unique(t:Table,name:string){const i=col(t,name),m=new Map<string,string[]>();for(const r of t.rows){if(!r[i]||m.has(r[i]))fail('IDENTITY','Blank or duplicate key in '+name);m.set(r[i],r)}return m}
export function duplicates(t:Table,name:string){const i=col(t,name),m=new Map<string,number[]>();t.rows.forEach((r,n)=>{const a=m.get(r[i])??[];a.push(n+2);m.set(r[i],a)});return [...m].filter(([k,v])=>!k||v.length>1).map(([value,rows])=>({value,rows,issue:value?'duplicate':'blank'}))}
export function variantKey(handle:string,options:string[]){return JSON.stringify([handle,options])}
export function variants(t:Table){const h=col(t,'Handle'),title=col(t,'Title'),n=col(t,'Option1 Name'),v=col(t,'Option1 Value'),seen=new Set<string>(),optional=[2,3].map(j=>[t.headers.indexOf('Option'+j+' Name'),t.headers.indexOf('Option'+j+' Value')]);return t.rows.map((r,i)=>{if(!r[h]||!r[title]||!r[n]||!r[v])fail('LAYOUT','Record '+(i+2)+' missing handle/title/option; complex layouts unsupported');const opts=[r[n],r[v]];let gap=false;for(const [ni,vi] of optional){const name=r[ni]??'',value=r[vi]??'';if((ni<0)!==(vi<0)||Boolean(name)!==Boolean(value)||gap&&(name||value))fail('OPTION','Incomplete or noncontiguous option pair at '+(i+2));if(name)opts.push(name,value);else gap=true}const key=variantKey(r[h],opts);if(seen.has(key))fail('VARIANT_DUPLICATE','Duplicate option tuple at record '+(i+2));seen.add(key);return {key,handle:r[h],opts,row:i+2,raw:r}})}
