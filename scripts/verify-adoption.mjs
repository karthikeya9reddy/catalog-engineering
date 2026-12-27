import {chromium} from 'playwright';
import {readFileSync,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,sep,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('out');
const headers=readFileSync('out/_headers','utf8').split(/\r?\n/);
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 let matched=false;
 for(const line of headers){
   if(!line.trim()||line.trim().startsWith('#'))continue;
   if(!line.startsWith(' ')){matched=line.endsWith('*')?path.startsWith(line.slice(0,-1)):path===line;continue}
   if(!matched)continue;
   const value=line.trim();
   if(value.startsWith('! '))res.removeHeader(value.slice(2));
   else if(value.includes(': '))res.setHeader(value.split(': ')[0],value.slice(value.indexOf(': ')+2));
 }
 const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
 if(!file.startsWith(root+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'})[extname(file)]||'application/octet-stream');
 res.end(readFileSync(file));
});
await new Promise(done=>server.listen(process.env.CE_SERVE_ONLY?4173:0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port;
if(process.env.CE_SERVE_ONLY){
 console.log(base);
 await new Promise(()=>{});
}
const browser=await chromium.launch();
const inspector='/tools/csv-inspector/';
async function measureEntry(){
 for(const mobile of [true,false]){
   const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
   try{
    await context.addInitScript(()=>{
     window.metrics={lcp:0,cls:0};
     new PerformanceObserver(list=>{for(const item of list.getEntries())window.metrics.lcp=item.startTime}).observe({type:'largest-contentful-paint',buffered:true});
     new PerformanceObserver(list=>{for(const item of list.getEntries())if(!item.hadRecentInput)window.metrics.cls+=item.value}).observe({type:'layout-shift',buffered:true});
    });
    for(let i=0;i<4;i++){
     const page=await context.newPage();
     try{
       const cdp=await context.newCDPSession(page);
       await cdp.send('Network.enable');
       await cdp.send('Network.setCacheDisabled',{cacheDisabled:mobile});
       if(mobile)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
       await page.goto(base+inspector);
       const run=page.getByRole('button',{name:/Try example/});
       await run.waitFor();
       await page.waitForFunction(()=>window.metrics.lcp>0&&document.fonts.status==='loaded');
       await page.waitForTimeout(500);
       const stats=await page.evaluate(()=>({...window.metrics,width:document.documentElement.scrollWidth}));
       const start=Date.now();
       await run.click();
       await page.locator('#tool-result').waitFor();
       const duration=Date.now()-start;
       console.log('LAB',mobile?'cold touch CPU4x':i?'warm desktop':'desktop primer',JSON.stringify(stats),duration,'ms activation');
       assert(stats.width<=page.viewportSize().width);
     }finally{await page.close()}
    }
   }finally{await context.close()}
 }
}
async function storageChecks(){
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 try{
 page.setDefaultTimeout(6500);
 await page.goto(base+inspector);
 await page.getByRole('button',{name:'Save favorite on this device'}).click();
 await page.getByText('Favorites updated on this device.').waitFor();
 await page.goto(base+'/tools/');
 await page.locator('summary').filter({hasText:/Favorites/}).click();
 await page.locator('details').filter({hasText:'Clear favorites'}).getByRole('link',{name:'CSV Inspector',exact:true}).click();
 await page.getByRole('button',{name:'Remove favorite',exact:true}).waitFor();
 await page.goto(base+'/tools/');
 await page.locator('summary').filter({hasText:/Favorites/}).click();
 await page.getByRole('button',{name:'Clear favorites'}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('ce-favorites-v1')),null);
 console.log('PASS directory return and clear');
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}}));
 await page.goto(base+inspector);
 await page.getByText('Local favorites unavailable. You can still use all tools.').waitFor();
 await page.getByRole('button',{name:/Try example/}).click();
 await page.locator('#tool-result').waitFor();
 console.log('PASS denied storage, usable inspector');

 }finally{await page.close()}
}
async function privacyChecks(){
 const page=await browser.newPage();
 try{
   page.setDefaultTimeout(6500);
   await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}}});
    localStorage.setItem('ce-favorites-v1','{"version":1,"ids":["/studio/?secret"]}');
    localStorage.setItem('unrelated-setting','keep');
   });
   await page.goto(base+inspector+'?controls=all&private=CE_CANARY#secret');
   await page.getByText('Invalid favorites cleared.').waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('unrelated-setting')),'keep');
   await page.getByRole('button',{name:'Copy public link'}).click();
   assert.equal(await page.getByLabel('Public link',{exact:true}).inputValue(),'https://catalog-engineering.pages.dev'+inspector);
   const network=[];
   page.on('request',r=>network.push([r.url(),r.postData()]));
   await page.locator('input[type=file]').first().setInputFiles({name:'CE_PRIVATE.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,CE_PRIVATE\n')});
   await page.getByRole('button',{name:'Run analysis'}).click();
   await page.locator('#tool-result').waitFor();
   assert.equal(await page.locator('#tool-result').innerText(),'1 records · 2 columns');
   page.once('dialog',d=>d.dismiss());
   await page.getByRole('button',{name:/Try example/}).click();
   await page.waitForLoadState('domcontentloaded');
   assert.equal(await page.locator('#tool-result').innerText(),'1 records · 2 columns');
   assert(!JSON.stringify(network).includes('CE_PRIVATE'));
   assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('CE_PRIVATE')));
   assert.equal((await page.request.get(base+'/unknown/')).status(),404);
   console.log('PASS malformed storage, canonical fallback, private CSV canary, declined sample replacement, local missing path');
 }finally{await page.close()}
}

try{
 const urls=Array.from(readFileSync('out/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
 const tools=urls.filter(url=>new URL(url).pathname.split('/').length===4);
 assert.equal(new Set(urls).size,25);
 assert.equal(tools.length,20);
 const expected={
 'csv-inspector':'2 records · 4 columns',
 'shopify-csv-validator':'2 records · 0 diagnostic issues; NOT import-ready',
 'duplicate-sku-finder':'1 duplicate or blank groups',
 'barcode-validator':'1 invalid or blank GTINs',
 'csv-cleaner':'2 changed cells',
 'xlsx-to-csv':'1 text records converted',
 'catalog-comparison':'3 differences',
 'supplier-price-comparator':'2 common items compared',
 'missing-data-detector':'1 missing or blank cells',
 'variant-checker':'2 distinct variant tuples',
 'schema-drift-comparator':'3 schema diagnostics',
 'product-identity-inspector':'2 supplier records',
 'supplier-conflict-analyzer':'3 distinct keys',
 'cost-change-risk-scanner':'3 distinct keys',
 'variant-relationship-inspector':'3 variant records · 1 diagnostics',
 'catalog-quality-report':'2 catalog records',
 'csv-merger':'Source records: 2 + 1. 1 output file(s).',
 'csv-splitter':'Source records: 2. 2 output file(s).',
 'csv-column-mapper':'Source records: 2. 1 output file(s).',
 'csv-to-excel':'Source records: 2. 1 output file(s).'
 };
 const titles=new Set(),descriptions=new Set();
 for(const [i,url] of tools.entries()){
 const page=await browser.newPage({viewport:i%2?{width:390,height:844}:{width:1280,height:900},reducedMotion:'reduce'});
 try{
 page.setDefaultTimeout(6000);
 const traffic=[];
 page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(base+'/'))traffic.push(r.url())});
 const start=Date.now();
 const response=await page.goto(base+new URL(url).pathname+'?private=CE_CANARY#hidden');
 const html=await response.text();
 assert.equal(response.status(),200);
 assert(html.includes('<h1')&&html.includes('Inputs and next steps')&&!html.includes('CE_CANARY'));
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url);
 titles.add(await page.title());
 descriptions.add(await page.locator('meta[name=description]').getAttribute('content'));
 const button=page.getByRole('button',{name:/Try example|Load synthetic example/}).first();
 await button.focus();
 await button.press('Enter');
 const result=page.locator('.panel h2').filter({hasText:/Review prepared output/}).or(page.locator('#tool-result')).first();
 await result.waitFor({state:'visible'});
 const summary=await result.innerText();
 const id=new URL(url).pathname.split('/')[2];
 const output=id in expected&&id.startsWith('csv-')&&['csv-merger','csv-splitter','csv-column-mapper','csv-to-excel'].includes(id)
   ?await page.getByText(/^Source records:/).innerText():summary;
 assert(output.includes(expected[id]),output);
 assert(!await page.evaluate(()=>Array.from(document.querySelectorAll('a,meta,link')).some(el=>el.outerHTML.includes('CE_CANARY'))));
 const shift=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
 assert(shift>0);
 assert.equal(traffic.length,0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('ce-favorites-v1')),null);
 await page.getByRole('button',{name:'Save favorite on this device'}).click();
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('ce-favorites-v1'))),{version:1,ids:[new URL(url).pathname.split('/')[2]]});
 await page.getByRole('button',{name:'Remove favorite',exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('ce-favorites-v1')),null);
 console.log(url,output,'DCL',Math.round(shift),'ms journey',Date.now()-start,'ms');
 }catch(e){process.exitCode=1;console.error(url,e.message.slice(0,250),await page.locator('[role=alert]').allTextContents())}
 finally{await page.close()}
 }
 assert.equal(titles.size,20);
 assert.equal(descriptions.size,20);
 await privacyChecks();
 await storageChecks();
 await measureEntry();
}finally{await browser.close();server.close()}
