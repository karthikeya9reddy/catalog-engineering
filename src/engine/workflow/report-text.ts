/** Local plain-text rendering; never treat merchant content as HTML or a spreadsheet. */
export function reportText(json:string){
 const report=JSON.parse(json);
 return [
  'Catalog Engineering — Workflow report',
  'Status: '+report.status,
  'Run digest: '+report.runDigest,
  'Recipe revision: '+report.recipeRevision+'; engine version: '+report.engineVersion,
  'Source records: '+report.coverage.sourceRecords+'; baseline variants: '+report.coverage.baselineVariants,
  'Steps: '+report.steps.join(' → '),
  'Excluded supplier records: '+report.excludedCount,
  'Lineage records: '+report.lineageRefs.recordCount,
  'Diagnostics and policy outcomes:',
  ...report.diagnostics.map((d:{severity:string;code:string;stage:string;events:number;distinctRows:number})=>d.severity+' '+d.code+' / '+d.stage+': '+d.events+' events; '+d.distinctRows+' distinct records'),
  ...report.policyResults.map((p:{severity:string;kind:string;status:string;count:number})=>p.severity+' '+p.kind+': '+p.status+' ('+p.count+')'),
  'Simulation: '+JSON.stringify(report.simulation),
  ...(report.reviewRef?['Review: '+JSON.stringify(report.reviewRef)]:['Diagnostic only; not approved for staging.']),
  ...(report.detail?['Explicitly requested sensitive detail (JSON escaped):',JSON.stringify(report.detail,null,2)]:[]),
  'Local evidence only. Not a Shopify import file.'
 ].join('\n');
}
