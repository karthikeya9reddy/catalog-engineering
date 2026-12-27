import {test,expect} from '@playwright/test';
test('twenty local tool routes and actual file preparation journeys',async({page})=>{
 await page.goto('/tools/');await expect(page.getByRole('heading',{name:'20 free tools.'})).toBeVisible();
 for(const id of ['csv-merger','csv-splitter','csv-column-mapper','csv-to-excel']){
  await page.goto('/tools/'+id+'/');const file={name:'source.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,Sample\n002,Hat\n')};
  await expect(page.locator('input[type=file]').first()).toBeEnabled();await page.locator('input[type=file]').first().setInputFiles(file);
  if(id==='csv-merger'){await expect(page.locator('input[type=file]').nth(1)).toBeEnabled();await page.locator('input[type=file]').nth(1).setInputFiles(file);}
  if(id==='csv-column-mapper'){
   await page.getByLabel('Target header 1').fill('Name');await page.getByLabel('Source column 1').selectOption('1');await page.getByLabel('Target header 2').fill('Code');await page.getByLabel('Source column 2').selectOption('0');
  }
  await page.getByRole('button',{name:'Preview output',exact:true}).click();await expect(page.getByRole('heading',{name:'Review prepared output'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Prepare download'})).toBeDisabled();await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Prepare download'}).click();
  const button=page.getByRole('button',{name:/Download (?:merged-catalog|catalog-part|mapped-catalog|catalog-text)/}).first();await expect(button).toBeVisible();
  const downloaded=page.waitForEvent('download');await button.click();expect((await downloaded).suggestedFilename()).toMatch(/\.(csv|xlsx)$/);
 }
});

test('integrated review, explicit scope, diagnostic export and opt-in configuration',async({page})=>{
 const remote:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('http://localhost:')&&!r.url().startsWith('blob:'))remote.push(r.url())});
 await page.goto('/studio/#operations-review');
 const review=page.locator('#operations-review');
 await expect(review).toBeVisible();
 await review.getByRole('button',{name:'Load practice example'}).click();
 await review.getByLabel('I confirm these roles', {exact:false}).check();
 await review.getByRole('button',{name:'Run selected checks'}).click();
 await expect(review.getByRole('heading',{name:'Current review'})).toBeVisible();
 await expect(review.getByText('IN_PROGRESS.',{exact:false})).toBeVisible();
 await review.getByRole('button',{name:'Confirm review of included and excluded scope'}).click();
 await expect(review.getByText('SELECTED_REVIEW_COMPLETE.',{exact:false})).toBeVisible();
 await review.getByText('Diagnostic packet',{exact:true}).click();
 const wait=page.waitForEvent('download');await review.getByRole('button',{name:'Download diagnostic JSON',exact:false}).click();expect((await wait).suggestedFilename()).toBe('CE_OPERATIONS_DIAGNOSTIC_NOT_FOR_IMPORT.json');
 await review.getByText('Optional local configuration bookmark',{exact:true}).click();
 expect(await page.evaluate(()=>localStorage.getItem('ce-operations-config-v1'))).toBeNull();
 await review.getByLabel('Bookmark label').fill('Weekly review');
 await review.getByRole('button',{name:'Save configuration on this device'}).click();
 const saved=await page.evaluate(()=>localStorage.getItem('ce-operations-config-v1'));expect(saved).not.toBeNull();expect(JSON.parse(saved!)).toEqual({schemaVersion:1,label:'Weekly review',goal:'inspect',step:'inputs'});
 await review.getByRole('button',{name:'Resume saved configuration'}).click();
 await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
 await review.getByRole('button',{name:'Delete bookmark'}).click();
 expect(await page.evaluate(()=>localStorage.getItem('ce-operations-config-v1'))).toBeNull();expect(remote).toEqual([]);
});
test('explicit inspector handoff uses only local new scope and no payload in URL',async({page})=>{
 await page.goto('/tools/csv-inspector/');await page.getByRole('button',{name:'Try example & see results'}).click();
 const review=page.getByRole('button',{name:'Review these results in Engineering Studio'});
 await expect(page.locator('#tool-result')).toBeVisible();
 await expect(review).toHaveCount(0);
 await page.goto('/tools/csv-inspector/?controls=all');
 await page.locator('input[type=file]').first().setInputFiles({name:'review.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,Sample\n002,Hat\n')});
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.locator('#tool-result')).toHaveText('2 records · 2 columns');
 const popup=page.waitForEvent('popup');await review.click();const target=await popup;
 await target.getByRole('button',{name:'Use current inspector source'}).click();
 await expect(target.getByText('Current inspector result verified locally:',{exact:false})).toBeVisible();
 expect(new URL(target.url()).hash).toBe('#operations-review');expect(new URL(target.url()).search).toBe('');
 await expect(target.getByRole('heading',{name:'Current review'})).toHaveCount(0);await target.close();
});

test('OBP18/20 header mismatch recovery and explicit template mapping',async({page})=>{
 await page.goto('/tools/csv-merger/');
 const fixture=(text:string)=>({name:'data.csv',mimeType:'text/csv',buffer:Buffer.from(text)});
 await expect(page.getByLabel('First CSV',{exact:true})).toBeEnabled();await page.getByLabel('First CSV',{exact:true}).setInputFiles(fixture('SKU,Title\n001,Sample\n'));
 await expect(page.getByLabel('Second CSV',{exact:true})).toBeEnabled();
 await page.getByLabel('Second CSV',{exact:true}).setInputFiles(fixture('SKU,Name\n002,Hat\n'));
 await page.getByRole('button',{name:'Preview output',exact:true}).click();
 await expect(page.getByRole('region',{name:'Prepare a catalog file'}).getByRole('alert')).toContainText('HEADER_MISMATCH');
 await page.getByRole('link',{name:'Align headers using CSV Column Mapper'}).click();
 await expect(page).toHaveURL(/\/tools\/csv-column-mapper\/$/);const sourcePicker=page.getByLabel('Source CSV',{exact:true});await expect(sourcePicker).toBeEnabled();await sourcePicker.setInputFiles(fixture('SKU,Title\n001,Sample\n'));
 await expect(page.getByText('First file · preview first 1 of 1 records',{exact:true})).toBeVisible();
 await expect(page.getByLabel('Optional header-only target CSV')).toBeEnabled();await page.getByLabel('Optional header-only target CSV').setInputFiles(fixture('Name,Code\n'));
 await expect(page.getByLabel('Target header 1')).toHaveValue('Name');
 await page.getByLabel('Source column 1').selectOption('1');await page.getByLabel('Source column 2').selectOption('0');
 await page.getByRole('button',{name:'Preview output',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Review prepared output'})).toBeVisible();
 await page.getByRole('button',{name:'Clear files',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Review prepared output'})).toHaveCount(0);
});
test('OBP08/10/11 issue filtering, real reference and acknowledgement cannot clear blocker',async({page})=>{
 await page.goto('/studio/#operations-review');const review=page.locator('#operations-review');
 await review.getByLabel('Source CSV',{exact:true}).setInputFiles({name:'hostile.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,\n002,<script>alert(1)</script>\n')});
 await review.getByLabel('Source identity column').selectOption('SKU');
 await review.getByRole('checkbox',{name:'Title',exact:true}).check();
 await review.getByLabel('I confirm these roles',{exact:false}).check();
 await review.getByRole('button',{name:'Run selected checks'}).click();
 await expect(review.getByText('BLOCKED.',{exact:false})).toBeVisible();
 await review.getByRole('combobox',{name:'Record reference',exact:true}).selectOption('KNOWN');
 await review.getByRole('button',{name:/required · source record 2/}).click();
 await expect(review.getByRole('region',{name:'Selected evidence'})).toBeFocused();
 await review.getByRole('button',{name:'Acknowledge (does not clear blocker)'}).click();
 await expect(review.getByText('BLOCKED.',{exact:false})).toBeVisible();
 await review.getByRole('button',{name:'Needs action',exact:true}).click();
 await expect(review.getByRole('link',{name:'the existing diagnostic or update workspace'})).toHaveAttribute('href','/tools/missing-data-detector/');
 await review.getByRole('button',{name:'Back to issue list'}).click();
 await expect(review.getByRole('button',{name:/required · source record 2/})).toBeFocused();
 await review.getByRole('button',{name:'Clear review session'}).click();await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
});
test('OBP15 measured local file workloads and cancellation',async({page,browserName},info)=>{
 test.setTimeout(180000);
 await page.goto('/tools/csv-to-excel/');
 const measurements:{records:number;milliseconds:number;heapBytes:number|null}[]=[];
 const file=(n:number)=>({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n'+Array.from({length:n},(_,i)=>String(i).padStart(8,'0')+',Sample '+i).join('\n')+'\n')});
 for(const n of [2,1000,25000]){
  for(let repeat=0;repeat<3;repeat++){
   const start=Date.now();await page.getByLabel('Source CSV',{exact:true}).setInputFiles(file(n));await page.getByRole('button',{name:'Preview output',exact:true}).click();
   await expect(page.getByRole('heading',{name:'Review prepared output'})).toBeVisible({timeout:120000});
   const heapBytes=await page.evaluate(()=>{const p=performance as Performance&{memory?:{usedJSHeapSize:number}};return p.memory?.usedJSHeapSize??null});
   measurements.push({records:n,milliseconds:Date.now()-start,heapBytes});
   await page.getByRole('button',{name:'Clear files',exact:true}).click();
  }
 }
 await page.getByLabel('Source CSV',{exact:true}).setInputFiles(file(25001));await expect(page.getByRole('region',{name:'Prepare a catalog file'}).getByRole('alert')).toContainText(/ROW_LIMIT|records/i);await expect(page.getByRole('heading',{name:'Review prepared output'})).toHaveCount(0);
 await page.getByRole('button',{name:'Clear files',exact:true}).click();
 for(let i=0;i<10;i++){
  await page.getByLabel('Source CSV',{exact:true}).setInputFiles(file(1000));
  await page.getByRole('button',{name:'Clear files',exact:true}).click();await expect(page.getByRole('heading',{name:'Review prepared output'})).toHaveCount(0);
 }
 const report={browser:browserName,platform:process.platform,node:process.version,method:'Elapsed wall clock from picker to verified preview; heap snapshot where supported, not peak or worker memory; three repetitions per size; synthetic two-column records only',measurements};
 console.log('V15_WORKLOAD '+JSON.stringify(report));await info.attach('v15-workload',{body:JSON.stringify(report,null,2),contentType:'application/json'});
});

test('existing readiness handoff is explicit, reproduces selected rules and clears on departure',async({page})=>{
 await page.goto('/studio/?controls=all#readiness-studio');const original=page.locator('#readiness-studio'),review=page.locator('#operations-review');
 await original.getByRole('button',{name:'Try synthetic example'}).click();
 await original.getByRole('checkbox',{name:'Google Merchant Center'}).check();await original.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();
 await original.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await original.getByRole('button',{name:'Run local checks'}).click();
 await original.getByRole('button',{name:'Review these results in Operations Review'}).click();await expect(review).toBeVisible();await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
 await review.getByLabel('I confirm the selected original workspace scope',{exact:false}).check();await review.getByRole('button',{name:'Run selected checks'}).click();await expect(review.getByRole('heading',{name:'Current review'})).toBeVisible();
 await expect(review.getByText('Current selected local readiness results reproduced',{exact:false})).toBeVisible();
 await page.getByRole('link',{name:/One-time catalog update/}).click();await page.getByRole('link',{name:/Review selected catalog changes/}).click();await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
});
test('existing workflow handoff reruns selected workflow without copying approval',async({page})=>{
 await page.goto('/studio/?controls=all#workflow-studio');const original=page.locator('#workflow-studio'),review=page.locator('#operations-review');
 await original.getByRole('button',{name:'Load workflow example'}).click();
 const confirmations=original.getByLabel('Confirm mapping, identity, currency and unit');
 await confirmations.nth(0).check();await confirmations.nth(1).check();
 await original.getByRole('button',{name:'Run workflow',exact:true}).click();
 await original.getByRole('button',{name:'Review these results in Operations Review'}).click();
 await review.getByLabel('I confirm the selected original workspace scope',{exact:false}).check();await review.getByRole('button',{name:'Run selected checks'}).click();await expect(review.getByRole('heading',{name:'Current review'})).toBeVisible();
 await expect(review.getByText('Current inherited workflow result reproduced',{exact:false})).toBeVisible();
 await expect(review.getByRole('button',{name:'Download generic staging CSV'})).toHaveCount(0);
});
test('existing quality handoff retains actual selected check outcomes',async({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');const original=page.locator('#quality-studio'),review=page.locator('#operations-review');
 await original.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category,cost\n001,Home,20.00\n002,Other,23.00')});
 await original.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');
 await original.getByLabel(/Confirm selected header/).check();await original.getByRole('button',{name:'Import confirmed source'}).click();await expect(original.getByText('2 rows · 3 columns · immutable source')).toBeVisible();
 await original.getByRole('combobox',{name:'Column',exact:true}).selectOption('f1');await original.getByLabel('Exact unique key').check();
 await original.getByRole('button',{name:'Run quality checks'}).click();await original.getByRole('button',{name:'Review these results in Operations Review'}).click();
 await review.getByLabel('I confirm the selected original workspace scope',{exact:false}).check();await review.getByRole('button',{name:'Run selected checks'}).click();await expect(review.getByRole('heading',{name:'Current review'})).toBeVisible();await expect(review.getByText('All selected engine checks',{exact:false})).toBeVisible();
});

test('desktop momentum follows actual document scroll and settles, keyboard and reduced motion stay native',async({page})=>{
 await page.setViewportSize({width:1280,height:800});
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('data-momentum-scroll','true');
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.mouse.move(1100,400);
 await page.mouse.wheel(0,400);
 await expect(page.locator('html')).toHaveAttribute('data-wheel-gliding','true');
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(350);
 await expect(page.locator('html')).not.toHaveAttribute('data-wheel-gliding','true',{timeout:3000});
 expect(await page.evaluate(()=>scrollY)).toBeGreaterThan(390);
 await page.mouse.wheel(0,400);await expect(page.locator('html')).toHaveAttribute('data-wheel-gliding','true');
 // Confirm the wheel was actually handled before sending the native keyboard event.
 await page.keyboard.press('Home');await expect(page.locator('html')).not.toHaveAttribute('data-wheel-gliding','true');
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThanOrEqual(1);
 // Load a fresh reduced-motion page after testing keyboard cancellation.
 // This avoids racing the browser's prior native Home scroll animation against the next wheel.
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('html')).not.toHaveAttribute('data-momentum-scroll','true');
 await page.reload();await expect(page.locator('html')).not.toHaveAttribute('data-momentum-scroll','true');
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 await page.mouse.move(1100,400);await page.mouse.wheel(0,400);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
 await expect(page.locator('html')).not.toHaveAttribute('data-wheel-gliding','true');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/tools/csv-merger/');
 await expect(page.locator('html')).not.toHaveAttribute('data-momentum-scroll','true');
 await page.goto('/studio/#operations-review');await expect(page.locator('html')).not.toHaveAttribute('data-momentum-scroll','true');
});

test('migration review uses original snapshot results and explicitly reruns both scopes',async({page})=>{
 await page.goto('/studio/?controls=all#readiness-studio');const original=page.locator('#readiness-studio'),review=page.locator('#operations-review');
 await original.getByRole('button',{name:'Rehearse migration'}).click();
 const fixture=(s:string)=>({name:'local.csv',mimeType:'text/csv',buffer:Buffer.from(s)});
 await original.getByLabel('Source CSV or XLSX',{exact:true}).setInputFiles(fixture('SKU,Title\n001,One\n002,Two\n003,Three'));
 await original.getByLabel('Destination CSV or XLSX',{exact:true}).setInputFiles(fixture('SKU,Title\n001,One\n002,Changed\n005,Five'));
 await original.getByRole('combobox',{name:'Source portable SKU'}).selectOption('0');
 await original.getByRole('combobox',{name:'Destination portable SKU'}).selectOption('0');
 await original.getByRole('checkbox',{name:'Both snapshots use the same exact shared SKU namespace'}).check();
 await original.getByRole('button',{name:'Add comparable field'}).click();
 await original.getByRole('combobox',{name:'source field',exact:true}).selectOption('1');
 await original.getByRole('combobox',{name:'destination field',exact:true}).selectOption('1');
 await original.getByRole('button',{name:'Rehearse snapshot comparison'}).click();
 await expect(original.getByText('SOURCE ONLY: 1',{exact:true})).toBeVisible();
 await original.getByRole('button',{name:'Review this rehearsal in Operations Review'}).click();
 await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
 await review.getByLabel('I confirm the selected original workspace scope',{exact:false}).check();
 await review.getByRole('button',{name:'Run selected checks'}).click();
 await expect(review.getByRole('heading',{name:'Current review'})).toBeVisible();
 await expect(review.getByText('SOURCE ONLY: 1',{exact:true})).toBeVisible();
 await expect(review.getByText('DESTINATION ONLY: 1',{exact:true})).toBeVisible();
 await expect(review.getByText('BLOCKED.',{exact:false})).toBeVisible();
 await expect(review.getByText('No monetary totals inferred from preview rows.',{exact:false})).toBeVisible();
 expect(new URL(page.url()).search).toBe('?controls=all');expect(new URL(page.url()).hash).toBe('#operations-review');
});
test('diagnostic optional record detail requires preview, matches actual downloaded allowlist and expires on clear',async({page})=>{
 await page.goto('/studio/#operations-review');const review=page.locator('#operations-review');
 await review.getByLabel('Source CSV',{exact:true}).setInputFiles({name:'private.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,\n002,Sample\n')});
 await review.getByLabel('Source identity column').selectOption('SKU');await review.getByRole('checkbox',{name:'Title',exact:true}).check();
 await review.getByLabel('I confirm these roles',{exact:false}).check();await review.getByRole('button',{name:'Run selected checks'}).click();
 await expect(review.getByText('BLOCKED.',{exact:false})).toBeVisible();
 await review.getByText('Diagnostic packet',{exact:true}).click();
 const include=review.getByRole('checkbox',{name:'Include the described bounded record references'});
 await expect(include).toBeHidden();
 await review.getByText('Preview exact optional record detail',{exact:true}).click();await expect(include).toBeEnabled();
 const expected=JSON.parse(await review.getByLabel('Exact optional record detail',{exact:true}).innerText());
 await include.check();
 const download=page.waitForEvent('download');await review.getByRole('button',{name:'Download diagnostic JSON (not for import)'}).click();
 const file=await download,stream=await file.createReadStream();const parts:Buffer[]=[];
 for await(const chunk of stream)parts.push(Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk));
 const data=JSON.parse(Buffer.concat(parts).toString('utf8'));expect(data.detail).toEqual(expected);expect(data.dataInclusion.recordReferences).toBe(true);
 expect(JSON.stringify(data)).not.toContain('private.csv');
 await review.getByText('Preview exact optional record detail',{exact:true}).click();await expect(include).toBeHidden();
 await review.getByText('Preview exact optional record detail',{exact:true}).click();await expect(include).not.toBeChecked();
 await review.getByRole('button',{name:'Clear review session'}).click();await expect(review.getByRole('heading',{name:'Current review'})).toHaveCount(0);
});
