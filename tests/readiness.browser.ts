import {test,expect} from '@playwright/test';
test('readiness preview: synthetic local checks, report, keyboard and mobile',async({page},info)=>{
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 await page.setViewportSize({width:360,height:800});await page.goto('/studio/?controls=all#readiness-studio');await expect(page.getByRole('heading',{name:'What are you trying to do?'})).toBeVisible();
 await page.getByRole('button',{name:'Try synthetic example'}).focus();await page.keyboard.press('Enter');await expect(page.getByText('Synthetic example — not merchant data.')).toBeVisible();
 await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();
 await page.getByLabel('Purpose').selectOption('online');await page.getByRole('combobox',{name:'Target country',exact:true}).selectOption('US');await page.getByRole('combobox',{name:'Target currency',exact:true}).selectOption('USD');await page.getByRole('combobox',{name:'Product language',exact:true}).selectOption('en');
 await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();
 await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await page.getByRole('button',{name:'Run local checks'}).click();
 await expect(page.getByText('Selected local checks completed.')).toBeVisible();await expect(page.getByText('External requirements are not verified.')).toBeVisible();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download diagnostic report'}).click()]);expect(download.suggestedFilename()).toBe('CE_DIAGNOSTIC_NOT_FOR_IMPORT.json');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(requests.some(r=>r.includes('example.invalid')||r.includes('javascript:alert'))).toBe(false);
 await page.screenshot({path:info.outputPath('readiness-mobile.png'),fullPage:true,animations:'disabled'});
 await page.getByLabel('Product title (required)').selectOption('');await expect(page.getByRole('button',{name:'Download diagnostic report'})).toHaveCount(0);
 await page.getByLabel('Source CSV or XLSX').setInputFiles({name:'merchant.csv',mimeType:'text/csv',buffer:Buffer.from('sku,title\nSECRET_SENTINEL,Actual product')});await expect(page.getByText('Synthetic example — not merchant data.')).toHaveCount(0);expect(requests.some(r=>r.includes('SECRET_SENTINEL'))).toBe(false);
});
test('readiness preview: consented plan storage, stale revision blocked, shared browser clear',async({page,context})=>{
 await page.goto('/studio/?controls=all#readiness-studio');await page.getByRole('button',{name:'Try synthetic example'}).click();await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();
 await page.getByText('Reusable mapping plans (optional)',{exact:true}).click();await expect(page.getByRole('button',{name:'Save mapping plan'})).toBeDisabled();await page.getByRole('checkbox',{name:'Save configuration on this device'}).check();await page.getByRole('button',{name:'Save mapping plan'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toBeVisible();
 const second=await context.newPage();await second.goto('/studio/?controls=all#readiness-studio');await second.getByRole('button',{name:'Try synthetic example'}).click();await second.getByText('Reusable mapping plans (optional)',{exact:true}).click();await second.getByRole('button',{name:'List saved plans'}).click();await second.getByRole('button',{name:'Load Merchant readiness mapping r1'}).click();await second.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await second.getByRole('checkbox',{name:'Save configuration on this device'}).check();
 await page.getByRole('button',{name:'Save mapping plan'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r2'})).toBeVisible();await second.getByRole('button',{name:'Save mapping plan'}).click();await expect(second.getByText(/Revision conflict/)).toBeVisible();
 await page.getByRole('button',{name:'Clear saved readiness plans'}).click({trial:true});page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear saved readiness plans'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toHaveCount(0);
 await second.getByRole('button',{name:'Save mapping plan'}).click();await expect(second.getByText(/storage was cleared/)).toBeVisible();await second.close();
});
test('readiness preview: explicit migration with real local fixture copies',async({page})=>{
 await page.goto('/studio/?controls=all#readiness-studio');await page.getByRole('button',{name:'Rehearse migration'}).click();
 await page.getByLabel('Source CSV or XLSX').setInputFiles('tests/fixtures/v14/source.csv');await expect(page.getByText('6 records · 4 columns')).toBeVisible();
 await page.getByLabel('Destination CSV or XLSX').setInputFiles('tests/fixtures/v14/destination.csv');
 await page.getByRole('combobox',{name:'Source portable SKU'}).selectOption('0');await page.getByRole('combobox',{name:'Destination portable SKU'}).selectOption('0');await page.getByRole('checkbox',{name:'Both snapshots use the same exact shared SKU namespace'}).check();
 await page.getByRole('button',{name:'Add comparable field'}).click();await page.getByRole('combobox',{name:'Meaning'}).selectOption('money');await page.getByRole('combobox',{name:'source field',exact:true}).selectOption('2');await page.getByRole('combobox',{name:'destination field',exact:true}).selectOption('2');await page.getByRole('combobox',{name:'sourceCurrency',exact:true}).selectOption('3');await page.getByRole('combobox',{name:'destinationCurrency',exact:true}).selectOption('3');
 await page.getByRole('button',{name:'Rehearse snapshot comparison'}).click();await expect(page.getByText('MATCHED DIFFERENT: 1')).toBeVisible();await expect(page.getByText('MATCHED INCOMPLETE: 1')).toBeVisible();await expect(page.getByText('AMBIGUOUS: 1')).toBeVisible();await expect(page.getByText('1.00 USD',{exact:true})).toBeVisible();
 await page.getByRole('combobox',{name:'Destination portable SKU'}).selectOption('');await expect(page.getByRole('button',{name:'Download migration summary'})).toHaveCount(0);
});
test('readiness hardening: filter, verified handoff, no merchant network or logging, unknown worker operation',async({page})=>{
 const requests:string[]=[],logs:string[]=[],workers:string[]=[];page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));page.on('console',m=>logs.push(m.text()));page.on('worker',w=>workers.push(w.url()));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all#readiness-studio');
 await page.getByRole('button',{name:'Prepare for a channel'}).focus();await page.keyboard.press('Enter');
 await page.getByLabel('Source CSV or XLSX').setInputFiles({name:'private.csv',mimeType:'text/csv',buffer:Buffer.from('id,title,description,link,image_link,price,availability\nPRIVATE_SENTINEL_923,Cup,Local data,https://merchant-sentinel.invalid/p,https://u:p@merchant-sentinel.invalid/a,12.00 USD,in_stock')});
 await expect(page.getByText('1 records · 7 columns')).toBeVisible();
 await page.getByRole('checkbox',{name:'Google Merchant Center'}).focus();await page.keyboard.press('Space');
 await page.getByLabel('Purpose').focus();await page.keyboard.press('End');await page.keyboard.press('Enter');
 for(const name of ['Target country','Target currency','Product language']){await page.getByRole('combobox',{name,exact:true}).focus();await page.keyboard.press('End');await page.keyboard.press('Enter')}
 await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).focus();await page.keyboard.press('Enter');
 await page.getByRole('checkbox',{name:'I confirm the selected fields'}).focus();await page.keyboard.press('Space');
 await page.getByRole('button',{name:'Run local checks'}).focus();await page.keyboard.press('Enter');await expect(page.getByText('Selected local checks completed.')).toBeVisible();
 const downloadReport=async()=>{const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download diagnostic report'}).click()]);const stream=await d.createReadStream();const chunks:Buffer[]=[];for await(const c of stream)chunks.push(Buffer.from(c));return JSON.parse(Buffer.concat(chunks).toString())};
 const before=await downloadReport();await page.getByLabel('Show checks (view only)').selectOption('FAIL');await expect(page.getByText('image_link-syntax',{exact:true})).toBeVisible();await expect(page.getByText('title-present',{exact:true})).toHaveCount(0);const after=await downloadReport();expect(after.runDigest).toBe(before.runDigest);expect(after.profiles).toEqual(before.profiles);
 expect(JSON.stringify(after)).not.toContain('PRIVATE_SENTINEL_923');expect(requests.concat(logs).join('\n')).not.toMatch(/PRIVATE_SENTINEL_923|merchant-sentinel\.invalid/);
 const reply=await page.evaluate(url=>new Promise<{type:string;safeMessage:string}>((resolve,reject)=>{const w=new Worker(url);w.onmessage=e=>{w.terminate();resolve(e.data)};w.onerror=()=>{w.terminate();reject(Error('worker launch failed'))};w.postMessage({requestId:'probe',runId:'probe',revision:1,operation:'unknown-operation',payload:{}})}),workers[0]);expect(reply.type).toBe('error');expect(reply.safeMessage).toContain('Unknown operation');
 const snapshot=await page.locator('#readiness-studio').ariaSnapshot();expect(snapshot).toContain('status:');expect(snapshot).toContain('region "google check results"');
 await page.getByRole('button',{name:'Review this source in Quality Studio'}).click({trial:true});page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Review this source in Quality Studio'}).click();
 await expect(page.locator('#quality-studio').getByText('Readiness source reference verified.',{exact:false})).toBeVisible();await expect(page.locator('#quality-studio').getByText('1 rows · 7 columns · immutable source')).toBeVisible();
 expect(requests.concat(logs).join('\n')).not.toMatch(/PRIVATE_SENTINEL_923|merchant-sentinel\.invalid/);
});
test('readiness hardening: cancel and edit active run, stale replies cannot re-enable downloads',async({page})=>{
 await page.addInitScript(()=>{const Native=window.Worker;window.Worker=class extends Native{override postMessage(message:unknown,transfer?:Transferable[]|StructuredSerializeOptions){const q=message as {operation?:string};if(q.operation==='readiness'){setTimeout(()=>{try{super.postMessage(message,Array.isArray(transfer)?{transfer}:transfer)}catch{/* terminated */}},600);return}super.postMessage(message,Array.isArray(transfer)?{transfer}:transfer)}}});
 await page.goto('/studio/?controls=all#readiness-studio');await page.getByRole('button',{name:'Try synthetic example'}).click();await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();
 await page.getByRole('button',{name:'Run local checks'}).click();const start=Date.now();await page.getByRole('button',{name:'Cancel',exact:true}).click();await expect(page.getByText('Check incomplete: canceled.',{exact:false})).toBeVisible();expect(Date.now()-start).toBeLessThan(1000);await page.waitForTimeout(800);await expect(page.getByRole('button',{name:'Download diagnostic report'})).toHaveCount(0);
 await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await page.getByRole('button',{name:'Run local checks'}).click();await page.getByLabel('Product title (required)').selectOption('');await page.waitForTimeout(800);await expect(page.getByRole('button',{name:'Download diagnostic report'})).toHaveCount(0);
 await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await page.getByRole('button',{name:'Run local checks'}).click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});await expect(page.getByText('Check incomplete: session was hidden.',{exact:false})).toBeVisible();await page.waitForTimeout(800);await expect(page.getByRole('button',{name:'Download diagnostic report'})).toHaveCount(0);
});
import {resolve,sep} from 'node:path';
import {existsSync,statSync} from 'node:fs';
test('readiness rollback: previous static build restores old routes and retains opted-in local plan',async({page})=>{
 const root=process.env.CE_READINESS_BASELINE_EXPORT;test.skip(!root,'Requires known-good V1.3 static export');
 await page.goto('/studio/?controls=all#readiness-studio');await page.getByRole('button',{name:'Try synthetic example'}).click();await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();
 await page.getByText('Reusable mapping plans (optional)',{exact:true}).click();await page.getByRole('checkbox',{name:'Save configuration on this device'}).check();await page.getByRole('button',{name:'Save mapping plan'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toBeVisible();
 await page.route('http://127.0.0.1:4173/**',async route=>{const base=resolve(root!),pathname=decodeURIComponent(new URL(route.request().url()).pathname);let file=resolve(base,'.'+pathname);if(!file.startsWith(base+sep)&&file!==base){await route.abort();return}if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');if(!existsSync(file)){await route.fulfill({status:404,body:'Not found'});return}await route.fulfill({path:file})});
 await page.goto('/studio/?controls=all');await expect(page.locator('#readiness-studio')).toHaveCount(0);await page.getByRole('button',{name:'Load synthetic demo'}).click();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.goto('/tools/duplicate-sku-finder/');await expect(page.getByRole('heading',{name:'Duplicate SKU Finder',exact:true})).toBeVisible();
 await page.unrouteAll();await page.goto('/studio/?controls=all#readiness-studio');await page.getByRole('button',{name:'Try synthetic example'}).click();await page.getByText('Reusable mapping plans (optional)',{exact:true}).click();await page.getByRole('button',{name:'List saved plans'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toBeVisible();
});
test('merchant goal routing: compare costs and structural-only channel preparation',async({page})=>{
 await page.goto('/studio/?controls=all#readiness-studio');const r=page.locator('#readiness-studio');
 await r.getByRole('link',{name:'Compare supplier costs'}).click();await expect(page.getByRole('button',{name:'Load synthetic demo'})).toBeVisible();
 await page.getByRole('navigation',{name:'Choose a way to work'}).getByRole('link',{name:/Prepare for a channel/}).click();await r.getByRole('button',{name:'Rehearse migration'}).click();
 await r.getByLabel('Source CSV or XLSX').setInputFiles('tests/fixtures/v14/source.csv');await expect(r.getByText('Without a destination file, the matrix above is structural coverage only.')).toBeVisible();await expect(r.getByRole('button',{name:'Rehearse snapshot comparison'})).toHaveCount(0);
 const disclosure=r.getByText('Optional: inspect channel field coverage',{exact:true});await disclosure.click();await expect(r.getByRole('checkbox',{name:'Google Merchant Center'})).toBeVisible();
});
test('disabled optional workspace has honest alternative',async({page})=>{
 test.skip(process.env.CE_READINESS_ONLY!=='true','Requires readiness-only feature configuration');
 await page.goto('/studio/?controls=all#readiness-studio');const r=page.locator('#readiness-studio');await expect(r.getByText('Saved workflows unavailable in this build.')).toBeVisible();await expect(r.getByRole('link',{name:'Check a product file with quick tools'})).toBeVisible();await r.getByRole('button',{name:'Try synthetic example'}).click();await r.getByRole('checkbox',{name:'Google Merchant Center'}).check();await r.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();await r.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await r.getByRole('button',{name:'Run local checks'}).click();await expect(r.getByText('Quality Studio unavailable in this build.',{exact:false})).toBeVisible();await expect(r.getByRole('button',{name:'Review this source in Quality Studio'})).toHaveCount(0);
});
test('readiness keyboard-only journey from goal to diagnostic download',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/#readiness-studio');
 const tabTo=async(locator:import('@playwright/test').Locator)=>{for(let i=0;i<160;i++){if(await locator.evaluate(e=>e===document.activeElement))return;await page.keyboard.press('Tab')}throw Error('Keyboard could not reach '+await locator.textContent())};
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await tabTo(button('Prepare for a channel'));await page.keyboard.press('Enter');
 await tabTo(button('Try synthetic example'));await page.keyboard.press('Enter');await expect(page.getByText('Synthetic example — not merchant data.')).toBeVisible();
 const g=page.getByRole('checkbox',{name:'Google Merchant Center'});await tabTo(g);await page.keyboard.press('Space');
 await tabTo(page.getByLabel('Purpose'));await page.keyboard.press('End');await page.keyboard.press('Enter');
 for(const name of ['Target country','Target currency','Product language']){await tabTo(page.getByRole('combobox',{name,exact:true}));await page.keyboard.press('End');await page.keyboard.press('Enter')}
 await tabTo(button('Use unambiguous exact-header suggestions (review below)'));await page.keyboard.press('Enter');
 await tabTo(page.getByRole('checkbox',{name:'I confirm the selected fields'}));await page.keyboard.press('Space');
 await tabTo(button('Run local checks'));await page.keyboard.press('Enter');await expect(page.getByText('Selected local checks completed.')).toBeVisible();
 await tabTo(button('Download diagnostic report'));const [d]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('Enter')]);expect(d.suggestedFilename()).toBe('CE_DIAGNOSTIC_NOT_FOR_IMPORT.json');
});
