import {it,expect} from 'vitest';
import {parseCSV} from '../src/engine/data';
import {runIntelligenceTool,emptyColumns,type IntelligenceInput} from '../src/engine/intelligence/tools';
const t=(s:string)=>({...parseCSV(s),hash:'fixture'});
const base:Omit<IntelligenceInput,'id'>={table:t('SKU,Cost,Quantity,Title\n001,20,10,USB cable'),other:t('SKU,Cost,Quantity,Title\n001,23,20,USB cable'),first:{...emptyColumns,key:'SKU',cost:'Cost',quantity:'Quantity',title:'Title'},second:{...emptyColumns,key:'SKU',cost:'Cost',quantity:'Quantity',title:'Title'},trusted:true,keyKind:'SKU',currency:'USD',otherCurrency:'USD',unit:'each',otherUnit:'each',thresholdBps:1500,absoluteDelta:'',required:[],supplierId:'s',otherSupplierId:'s'};
it('T11 distinct schema drift, explicit declarations and sample',()=>{const r=runIntelligenceTool({...base,id:'schema-drift-comparator',other:t('Title,SKU,Cost ,New\nUSB cable,001,23,x'),otherCurrency:'EUR'});expect(r.rows.map(x=>x.kind)).toEqual(expect.arrayContaining(['CURRENCY_MISMATCH','ADDED','REMOVED','REORDERED','POTENTIAL_RENAME']));expect(r.kind).toBe('DIAGNOSTIC_NOT_FOR_IMPORT');expect(r.metadata.coverage).toMatchObject({current:1,previous:1})});
it('T12 exact vs suggestion vs ambiguous, no auto-match',()=>{const r=runIntelligenceTool({...base,id:'product-identity-inspector',other:t('SKU,Title\n001,USB cable\nX,USB cable\nY,USB cable\nY,USB cable')});expect(r.rows.map(x=>x.status)).toEqual(['EXACT','UNMATCHED — advisory suggestions','AMBIGUOUS duplicate identity','AMBIGUOUS duplicate identity']);expect((r.rows[1].candidates as {score:number}[])[0].score).toBe(70);expect(r).not.toHaveProperty('download')});
it('T13 distinct exact costs and quantities; mixed currency and untrusted namespace block',()=>{const r=runIntelligenceTool({...base,id:'supplier-conflict-analyzer'});expect(r.rows[0]).toMatchObject({firstCost:'20.00',secondCost:'23.00',firstAvailable:10,secondAvailable:20,status:'COST_CONFLICT'});expect(runIntelligenceTool({...base,id:'supplier-conflict-analyzer',other:base.table}).rows[0].status).toBe('EQUAL_COST');expect(()=>runIntelligenceTool({...base,id:'supplier-conflict-analyzer',otherCurrency:'EUR'})).toThrow();expect(()=>runIntelligenceTool({...base,id:'supplier-conflict-analyzer',trusted:false})).toThrow()});
it('T14 equality passes, 23.01 fails, zero NA blocks, duplicate keys rejected',()=>{const p={...base,id:'cost-change-risk-scanner' as const};expect(runIntelligenceTool(p).rows[0].status).toBe('PASS');expect(runIntelligenceTool({...p,other:t('SKU,Cost\n001,23.01')}).rows[0].status).toBe('BLOCK');expect(runIntelligenceTool({...p,table:t('SKU,Cost\n001,0')}).rows[0]).toMatchObject({percentage:'NA',status:'BLOCK'});expect(()=>runIntelligenceTool({...p,other:t('SKU,Cost\n001,23\n001,24')})).toThrow()});
it('T15 duplicate within handle only, unsupported explicit',()=>{const p={...base,id:'variant-relationship-inspector' as const};const r=runIntelligenceTool({...p,table:t('Handle,Title,Option1 Name,Option1 Value\na,A,Size,M\nb,B,Size,M\na,A,Size,M')});expect(r.rows).toHaveLength(1);expect(r.rows[0].code).toBe('DUPLICATE_TUPLE');expect(runIntelligenceTool(p).summary).toBe('Unsupported variant layout')});
it('T16 independent overlapping counts and unsupported checks; no mutations',()=>{const table=t('SKU,GTIN,Name\n001,4006381333931,A\n001,4006381333932,\n1,,B');const r=runIntelligenceTool({...base,id:'catalog-quality-report',table,first:{...emptyColumns,key:'SKU',gtin:'GTIN'},required:['Name']});expect(r.rows.find(x=>x.check==='Duplicate SKU')?.count).toBe(2);expect(r.rows.find(x=>x.check==='Required Name')?.count).toBe(1);expect(r.rows.find(x=>x.check==='Barcode validity (not authenticity)')?.count).toBe(2);expect(r.rows.find(x=>x.check==='Variant relationships')?.status).toBe('NOT_EVALUATED');expect(table.rows[1][2]).toBe('')});
it('T12 standalone cap exposed and T14 mixed currency rejected',()=>{const r=runIntelligenceTool({...base,id:'product-identity-inspector',table:t('SKU,Title\n'+Array.from({length:600},(_,i)=>'sku'+i+',USB cable').join('\n')),other:t('SKU,Title\nX,USB cable')});expect(r.metadata.truncated).toBe(true);expect(r.rows[0].truncated).toBe(true);expect(()=>runIntelligenceTool({...base,id:'cost-change-risk-scanner',otherCurrency:'EUR'})).toThrow()});
it('T15-A02 precise duplicate coordinates',()=>{const r=runIntelligenceTool({...base,id:'variant-relationship-inspector',table:t('Handle,Title,Option1 Name,Option1 Value\na,A,Size,M\nb,B,Size,M\na,A,Size,M')});expect(r.rows[0]).toMatchObject({row:4,handle:'a',evidence:{firstRow:2,row:4}})});
it('T16-A01/A04 all evaluated denominators and remedies, overlap and full input unchanged',()=>{const table=t('SKU,GTIN,Name\n001,4006381333931,A\n001,4006381333932,\n1,,B');const snapshot=JSON.stringify(table),r=runIntelligenceTool({...base,id:'catalog-quality-report',table,first:{...emptyColumns,key:'SKU',gtin:'GTIN'},required:['Name']});expect(r.metadata).toMatchObject({denominator:3});expect(r.metadata.limitation).toContain('overlap');for(const x of r.rows){expect(x.remedy).toEqual(expect.any(String));if(x.status==='EVALUATED')expect(x.denominator).toBe(3)}expect(JSON.stringify(table)).toBe(snapshot)});
it('bounds repeated candidate evidence from one long source identity',()=>{
 const long='x'.repeat(65536);
 const table=t('SKU,Title\n'+long+',USB cable');
 const other=t('SKU,Title\n'+Array.from({length:1200},(_,i)=>'unmatched'+i+',USB cable').join('\n'));
 expect(()=>runIntelligenceTool({...base,id:'product-identity-inspector',table,other})).toThrow('REPORT_LIMIT');
});
it('bounds expanded variant graphs with repeated shared-string data',()=>{
 const handle='h'.repeat(65536);
 const table={headers:['Handle','Title','Option1 Name','Option1 Value'],rows:Array.from({length:600},(_,i)=>[handle,'Title','Size',String(i)]),hash:'synthetic',sheet:'Sheet1'};
 // CSV-only variant tool rejects XLSX; quality report also inspects variant graphs from XLSX.
 expect(()=>runIntelligenceTool({...base,id:'catalog-quality-report',table,first:emptyColumns})).toThrow('REPORT_LIMIT');
});

it('bounds diagnostic evidence across expanded supplier worksheets',()=>{
 const prefix='"'.repeat(65529);
 const table={headers:['SKU','Cost','Quantity','Title'],rows:Array.from({length:600},(_,i)=>[String(i).padStart(4,'0')+prefix,'20','10','Item']),hash:'large',sheet:'Sheet1'};
 for(const id of ['cost-change-risk-scanner','supplier-conflict-analyzer'] as const){
  expect(()=>runIntelligenceTool({...base,id,table,other:table})).toThrow('REPORT_LIMIT');
 }
});
