import {test,expect} from '@playwright/test';

// Slow script loading intentionally exposes the real static initial HTML.
// No test-only product code, fake result, retry click, or time-based readiness check.
for(const path of ['/tools/missing-data-detector/','/tools/catalog-quality-report/']){
 test('first activation after delayed hydration '+path,async({page})=>{
  let unblock!:()=>void;
  const held=new Promise<void>(resolve=>{unblock=resolve});
  await page.route('**/_next/static/**/*.js',async route=>{await held;await route.continue()});
  try{
   await page.goto(path,{waitUntil:'commit'});
   const preparing=page.getByRole('button',{name:'Preparing example…',exact:true});
   await expect(preparing).toBeVisible();
   await expect(preparing).toBeDisabled();
   await expect(page.getByRole('button',{name:'Load example',exact:true})).toBeDisabled();
  }finally{unblock()}
  const example=page.getByRole('button',{name:'Try example & see results',exact:true});
  await expect(example).toBeEnabled();
  await example.click();
  await expect(page.getByRole('button',{name:'Download report',exact:true})).toBeVisible();
  await expect(page.locator('#tool-result')).not.toBeEmpty();
  if(path.includes('missing-data'))await expect(page.locator('#tool-result')).toHaveText('1 missing or blank cells');
  await expect(page.locator('.tool-workbench').getByRole('alert')).toHaveCount(0);
 });
}
