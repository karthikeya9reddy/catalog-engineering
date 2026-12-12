import {test,expect} from '@playwright/test';
test('twenty local tool routes and actual file preparation journeys',async({page})=>{
 await page.goto('/tools/');await expect(page.getByRole('heading',{name:'20 free tools.'})).toBeVisible();
 for(const id of ['csv-merger','csv-splitter','csv-column-mapper','csv-to-excel']){
  await page.goto('/tools/'+id+'/');const file={name:'source.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,Sample\n002,Hat\n')};
  await page.locator('input[type=file]').first().setInputFiles(file);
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
 const popup=page.waitForEvent('popup');await page.getByRole('button',{name:'Review these results in Engineering Studio'}).click();const target=await popup;
 await target.getByRole('button',{name:'Use current inspector source'}).click();
 await expect(target.getByText('Current inspector result verified locally:',{exact:false})).toBeVisible();
 expect(new URL(target.url()).hash).toBe('#operations-review');expect(new URL(target.url()).search).toBe('');
 await expect(target.getByRole('heading',{name:'Current review'})).toHaveCount(0);await target.close();
});
