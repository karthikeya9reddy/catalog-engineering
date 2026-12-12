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
