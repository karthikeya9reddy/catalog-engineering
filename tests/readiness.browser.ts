import {test,expect} from '@playwright/test';
test('readiness preview: synthetic local checks, report, keyboard and mobile',async({page},info)=>{
 const requests:string[]=[];page.on('request',r=>requests.push(r.url()));
 await page.setViewportSize({width:360,height:800});await page.goto('/studio/#readiness-studio');await expect(page.getByRole('heading',{name:'What are you trying to do?'})).toBeVisible();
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
 await page.goto('/studio/#readiness-studio');await page.getByRole('button',{name:'Try synthetic example'}).click();await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();await page.getByRole('checkbox',{name:'I confirm the selected fields'}).check();
 await page.getByText('Reusable mapping plans (optional)',{exact:true}).click();await expect(page.getByRole('button',{name:'Save mapping plan'})).toBeDisabled();await page.getByRole('checkbox',{name:'Save configuration on this device'}).check();await page.getByRole('button',{name:'Save mapping plan'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toBeVisible();
 const second=await context.newPage();await second.goto('/studio/#readiness-studio');await second.getByRole('button',{name:'Try synthetic example'}).click();await second.getByText('Reusable mapping plans (optional)',{exact:true}).click();await second.getByRole('button',{name:'List saved plans'}).click();await second.getByRole('button',{name:'Load Merchant readiness mapping r1'}).click();await second.getByRole('checkbox',{name:'I confirm the selected fields'}).check();await second.getByRole('checkbox',{name:'Save configuration on this device'}).check();
 await page.getByRole('button',{name:'Save mapping plan'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r2'})).toBeVisible();await second.getByRole('button',{name:'Save mapping plan'}).click();await expect(second.getByText(/Revision conflict/)).toBeVisible();
 await page.getByRole('button',{name:'Clear saved readiness plans'}).click({trial:true});page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear saved readiness plans'}).click();await expect(page.getByRole('button',{name:'Load Merchant readiness mapping r1'})).toHaveCount(0);
 await second.getByRole('button',{name:'Save mapping plan'}).click();await expect(second.getByText(/storage was cleared/)).toBeVisible();await second.close();
});
test('readiness preview: explicit migration with real local fixture copies',async({page})=>{
 await page.goto('/studio/#readiness-studio');await page.getByRole('button',{name:'Rehearse migration'}).click();
 await page.getByLabel('Source CSV or XLSX').setInputFiles('tests/fixtures/v14/source.csv');await expect(page.getByText('6 records · 4 columns')).toBeVisible();
 await page.getByLabel('Destination CSV or XLSX').setInputFiles('tests/fixtures/v14/destination.csv');
 await page.getByRole('combobox',{name:'Source portable SKU'}).selectOption('0');await page.getByRole('combobox',{name:'Destination portable SKU'}).selectOption('0');await page.getByRole('checkbox',{name:'Both snapshots use the same exact shared SKU namespace'}).check();
 await page.getByRole('button',{name:'Add comparable field'}).click();await page.getByRole('combobox',{name:'Meaning'}).selectOption('money');await page.getByRole('combobox',{name:'source field',exact:true}).selectOption('2');await page.getByRole('combobox',{name:'destination field',exact:true}).selectOption('2');await page.getByRole('combobox',{name:'sourceCurrency',exact:true}).selectOption('3');await page.getByRole('combobox',{name:'destinationCurrency',exact:true}).selectOption('3');
 await page.getByRole('button',{name:'Rehearse snapshot comparison'}).click();await expect(page.getByText('MATCHED DIFFERENT: 1')).toBeVisible();await expect(page.getByText('MATCHED INCOMPLETE: 1')).toBeVisible();await expect(page.getByText('AMBIGUOUS: 1')).toBeVisible();await expect(page.getByText('1.00 USD',{exact:true})).toBeVisible();
 await page.getByRole('combobox',{name:'Destination portable SKU'}).selectOption('');await expect(page.getByRole('button',{name:'Download migration summary'})).toHaveCount(0);
});
