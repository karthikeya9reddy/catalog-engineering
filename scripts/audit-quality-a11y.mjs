// Run against a flag-on static preview. axe-core is an external test-only
// harness, not a production dependency: AXE_SCRIPT=/path/to/axe.min.js node scripts/audit-quality-a11y.mjs
import {chromium} from '@playwright/test';
import {readFileSync} from 'node:fs';
const script=process.env.AXE_SCRIPT;if(!script)throw Error('Provide local axe-core distribution in AXE_SCRIPT');
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}:{})});
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
const url=process.env.CE_A11Y_URL??'http://127.0.0.1:4174/studio/#quality-studio';
const evidence=[];
try{
 await page.goto(url);const q=page.locator('#quality-studio');await q.waitFor();
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category,cost\n001, Home ,2.00\n1,Other,3.00')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();
 await q.getByText('2 rows · 3 columns · immutable source').waitFor();
 await q.getByRole('button',{name:'Profile current data'}).click();await q.getByLabel('Column profiles').waitFor();
 await q.getByText('Exact top values (local display)',{exact:true}).click();await q.getByLabel('Profile column').selectOption('cost');
 await q.getByRole('button',{name:'Run quality checks'}).click();await q.getByText(/Configured checks passed/).waitFor();
 await page.evaluate(readFileSync(script,'utf8'));
 for(const [label,width,height] of [['desktop',1440,900],['mobile',360,800]]){
  await page.setViewportSize({width,height});
  const audit=await page.evaluate(async()=>{const result=await window.axe.run(document.querySelector('#quality-studio'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {version:result.testEngine.version,passes:result.passes.length,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:result.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))}});
  evidence.push({label,width,height,...audit,documentWidth:await page.evaluate(()=>document.documentElement.scrollWidth)});
 }
 console.log(JSON.stringify(evidence,null,2));if(evidence.some(e=>e.violations.length))process.exitCode=1;
}finally{await browser.close()}
