import type {ToolId} from '../engine/operations';
type Example={first:string;second?:string;key?:string;otherKey?:string;price?:string;otherPrice?:string;columns?:string[]};
const simple='SKU,Description,Barcode,Cost\n001,Sample tee,4006381333931,20.00\n002,Sample hat,5901234123457,15.00';
const shopify='Handle,Title,Option1 Name,Option1 Value,Variant SKU,Variant Barcode,Cost per item\nshirt,Sample shirt,Size,M,A001,4006381333931,20.00\nshirt,Sample shirt,Size,L,A002,5901234123457,15.00';
export const examples:Record<ToolId,Example>={
 'csv-inspector':{first:simple},
 'shopify-csv-validator':{first:shopify},
 'duplicate-sku-finder':{first:'SKU,Name\n001,One\n001,Two\n002,Three',key:'SKU'},
 'barcode-validator':{first:'SKU,Barcode\n001,4006381333931\n002,4006381333932',key:'Barcode'},
 'csv-cleaner':{first:'SKU,Description\n001, Sample tee \n002, Sample hat ',columns:['Description']},
 'xlsx-to-csv':{first:''},
 'catalog-comparison':{first:'SKU,Description\n001,Blue tee\n002,Hat',second:'SKU,Description\n001,Green tee\n003,Bag',key:'SKU',otherKey:'SKU',columns:['Description']},
 'supplier-price-comparator':{first:'SKU,Cost\n001,20.00\n002,15.00',second:'SKU,Cost\n001,23.00\n002,16.00',key:'SKU',otherKey:'SKU',price:'Cost',otherPrice:'Cost'},
 'missing-data-detector':{first:'SKU,Description\n001,Sample tee\n002,',columns:['Description']},
 'variant-checker':{first:shopify}
};
// Synthetic two-column text-only worksheet, identical to the independent XLSX test fixture.
const xlsx='UEsDBBQAAAAAABR6g124z6WLlgAAAJYAAAAPAAAAeGwvd29ya2Jvb2sueG1sPHdvcmtib29rIHhtbG5zOnI9Imh0dHA6Ly9zY2hlbWFzLm9wZW54bWxmb3JtYXRzLm9yZy9vZmZpY2VEb2N1bWVudC8yMDA2L3JlbGF0aW9uc2hpcHMiPjxzaGVldHM+PHNoZWV0IG5hbWU9IlNoZWV0MSIgcjppZD0icklkMSIvPjwvc2hlZXRzPjwvd29ya2Jvb2s+UEsDBBQAAAAAABR6g13UxK1ZVwAAAFcAAAAaAAAAeGwvX3JlbHMvd29ya2Jvb2sueG1sLnJlbHM8UmVsYXRpb25zaGlwcz48UmVsYXRpb25zaGlwIElkPSJySWQxIiBUYXJnZXQ9IndvcmtzaGVldHMvc2hlZXQxLnhtbCIvPjwvUmVsYXRpb25zaGlwcz5QSwMEFAAAAAAAFHqDXed6KKoSAQAAEgEAABgAAAB4bC93b3Jrc2hlZXRzL3NoZWV0MS54bWw8d29ya3NoZWV0PjxzaGVldERhdGE+PHJvdyByPSIxIj48YyByPSJBMSIgdD0iaW5saW5lU3RyIj48aXM+PHQ+U0tVPC90PjwvaXM+PC9jPjxjIHI9IkIxIiB0PSJpbmxpbmVTdHIiPjxpcz48dD5UaXRsZTwvdD48L2lzPjwvYz48L3Jvdz48cm93IHI9IjIiPjxjIHI9IkEyIiB0PSJpbmxpbmVTdHIiPjxpcz48dD4wMDE8L3Q+PC9pcz48L2M+PGMgcj0iQjIiIHQ9ImlubGluZVN0ciI+PGlzPjx0PlByb2R1Y3Q8L3Q+PC9pcz48L2M+PC9yb3c+PC9zaGVldERhdGE+PC93b3Jrc2hlZXQ+UEsBAhQDFAAAAAAAFHqDXbjPpYuWAAAAlgAAAA8AAAAAAAAAAAAAAIABAAAAAHhsL3dvcmtib29rLnhtbFBLAQIUAxQAAAAAABR6g13UxK1ZVwAAAFcAAAAaAAAAAAAAAAAAAACAAcMAAAB4bC9fcmVscy93b3JrYm9vay54bWwucmVsc1BLAQIUAxQAAAAAABR6g13neiiqEgEAABIBAAAYAAAAAAAAAAAAAACAAVIBAAB4bC93b3Jrc2hlZXRzL3NoZWV0MS54bWxQSwUGAAAAAAMAAwDLAAAAmgIAAAAA';
export function sampleFile(id:ToolId,second=false){
 if(id==='xlsx-to-csv')return new File([Uint8Array.from(atob(xlsx),c=>c.charCodeAt(0))],'synthetic.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 return new File([second?examples[id].second??'':examples[id].first],second?'synthetic-second.csv':'synthetic-first.csv',{type:'text/csv'});
}
