import {test,expect} from '@playwright/test';
test('first-time task finder takes a merchant to the right tool and a real synthetic result',async({page})=>{
 await page.goto('/tools/');
 await page.getByText('Not sure which tool to use? Find one by your task').click();
 await page.getByLabel('I want to…').selectOption('duplicate-sku-finder');
 await page.getByRole('link',{name:'Open Duplicate SKU Finder →'}).click();
 await expect(page.getByRole('heading',{name:'Duplicate SKU Finder'})).toBeVisible();
 await expect(page.getByText('Before you start')).toBeVisible();
 await page.getByRole('button',{name:'Try example & see results'}).click();
 await expect(page.getByText('What to do next')).toBeVisible();
 await expect(page.getByText(/Do not merge products merely because codes match/)).toBeVisible();
 await page.getByRole('button',{name:'Clear files'}).click();
 await expect(page.getByText('Next step: Choose the first file or load the example.')).toBeVisible();
});
test('returning mobile user can use the compact directory without onboarding',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tools/#tools=quality&view=compact');
 await expect(page.getByRole('status')).toHaveText('3 of 16 tools');
 await expect(page.getByRole('link',{name:/Missing Data Detector/})).toBeVisible();
 await expect(page.getByLabel('I want to…')).not.toBeVisible();
 await page.getByText('Not sure which tool to use? Find one by your task').focus();
 await page.keyboard.press('Enter');
 await expect(page.getByLabel('I want to…')).toBeVisible();
 await page.getByLabel('I want to…').selectOption('xlsx-to-csv');
 await expect(page.getByRole('link',{name:'Open XLSX to CSV Converter →'})).toBeVisible();
});
test('readiness: synthetic mapping, clear next step and limited diagnostic interpretation',async({page})=>{
 await page.goto('/studio/#readiness-studio');
 await page.getByRole('button',{name:'Try synthetic example'}).click();
 await expect(page.getByText('2 records · 7 columns')).toBeVisible();
 await expect(page.getByText('Next step: Choose at least one target channel.')).toBeVisible();
 await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();
 await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();
 await page.getByRole('checkbox',{name:/I confirm the selected fields/}).check();
 await page.getByRole('button',{name:'Run local checks'}).click();
 await expect(page.getByText('Understand your results')).toBeVisible();
 await expect(page.getByText(/specific local rule passed, not the entire channel policy/)).toBeVisible();
 await expect(page.getByRole('button',{name:'Download text summary'})).toBeVisible();
});
test('invalid input gives recovery guidance and a corrected file works',async({page})=>{
 await page.goto('/tools/csv-inspector/');
 await page.getByLabel('First file',{exact:true}).setInputFiles({name:'broken.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,SKU\nA,B')});
 await expect(page.getByText('Correct the file or settings, then retry. No changes were made to source files.')).toBeVisible();
 await expect(page.getByText(/distinct, nonblank column names/)).toBeVisible();
 await page.getByLabel('First file',{exact:true}).setInputFiles({name:'correct.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\nA,Hat')});
 await expect(page.getByRole('button',{name:'Run analysis'})).toBeEnabled();
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.getByText('What to do next')).toBeVisible();
});
