import {test,expect} from '@playwright/test';
test('normal navigation, real CSV processing and no third-party requests in each browser',async({page})=>{
 const errors:string[]=[],offOrigin:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))offOrigin.push(r.url())});
 await page.setViewportSize({width:1280,height:800});
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toBeVisible();
 await expect(page.locator('.page-entrance')).toHaveCount(0);
 const hero=page.locator('.signature-hero');
 await expect(hero).toHaveAttribute('data-mode','pointer');
 await page.mouse.move(640,320);
 await page.mouse.move(700,360,{steps:8});
 await expect.poll(async()=>Number(await hero.getAttribute('data-radius'))).toBeGreaterThan(100);
 await expect(hero).toHaveAttribute('data-liquid','open');
 const center=await hero.getAttribute('data-center');
 await page.mouse.move(850,430,{steps:8});
 await expect.poll(()=>hero.getAttribute('data-center')).not.toBe(center);
 await page.goto('/tools/csv-inspector/');
 await page.locator('input[type=file]').first().setInputFiles({name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,Widget\n002,Another')});
 const analyze=page.getByRole('button',{name:'Run analysis',exact:true});
 await expect(analyze).toBeEnabled({timeout:15000});await analyze.click();
 await expect(page.getByRole('status').filter({hasText:'2 records · 2 columns'})).toBeVisible({timeout:15000});
 expect(errors).toEqual([]);expect(offOrigin).toEqual([]);
});
test('mobile reduced motion, all enabled tools and keyboard navigation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:360,height:780});
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.tool-card')).toHaveCount(process.env.CE_FILE_UTILITIES_EXPECTED==='true'?20:16);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await expect(page.locator('.page-entrance')).toHaveCount(0);
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Security',exact:true}).focus();
 await page.keyboard.press('Enter');await expect(page).toHaveURL(/\/security\/$/);
});
test('optional Catalog Quality Studio is isolated or usable with keyboard and reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:360,height:780});await page.goto('/studio/?controls=all');
 const q=page.locator('#quality-studio');
 if(process.env.CE_QUALITY_EXPECTED!=='true'){await expect(q).toHaveCount(0);return}
 const mode=page.getByRole('navigation',{name:'Choose a way to work'}).getByRole('link',{name:/Catalog quality assurance/});
 await expect(q).toBeHidden();await expect(page.locator('.catalog-update-workspace')).toBeVisible();
 await mode.focus();await page.keyboard.press('Enter');await expect(mode).toHaveAttribute('aria-current','page');
 await expect(q).toBeVisible();await expect(page.locator('.catalog-update-workspace')).toBeHidden();
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'quality.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category,cost\n001, Home ,2.00\n1,Other,3.00')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).press('Enter');
 await expect(q.getByText('2 rows · 3 columns · immutable source')).toBeVisible();await q.getByRole('button',{name:'Profile current data'}).press('Enter');await expect(q.getByLabel('Column profiles')).toBeVisible();
 await q.getByRole('button',{name:'Run quality checks'}).press('Enter');await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);expect(errors).toEqual([]);
});
