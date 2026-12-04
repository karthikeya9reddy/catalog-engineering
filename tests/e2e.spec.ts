import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test('Studio synthetic demo, guarded staging, stale review and no external requests',async({page})=>{
 const unexpected:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))unexpected.push(r.url())});
 await page.goto('/studio/');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByLabel('I reviewed this exact run').check();const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download generic staging CSV'}).click()]);expect(file.suggestedFilename()).toBe('STAGING-NOT-FOR-SHOPIFY.csv');await page.getByLabel('Max increase').fill('1499');await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByLabel('Project name').fill('Synthetic test project');await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByRole('button',{name:'Synthetic test project'})).toBeVisible();await page.getByRole('button',{name:'Synthetic test project'}).click();await expect(page.getByText('Settings restored.')).toBeVisible();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all local data'}).click();await expect(page.getByRole('button',{name:'Synthetic test project'})).toHaveCount(0);expect(unexpected).toEqual([]);
});
test('public tools, real uploaded file, all SEO pages and mobile layout',async({page,request})=>{
 await page.goto('/tools/');const links=await page.locator('main .cards a').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));expect(links).toHaveLength(10);
 for(const link of links){const r=await request.get(link);expect(r.ok()).toBeTruthy();expect(await r.text()).toContain('canonical')}
 await page.setViewportSize({width:360,height:780});await page.goto('/tools/duplicate-sku-finder/');await page.getByLabel('First file').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\n001,One\n001,Two\n1,Three')});await page.getByLabel('First identity column').selectOption('SKU');await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByText('1 duplicate or blank groups')).toBeVisible();await expect(page.getByRole('cell',{name:'001',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 const sitemap=await (await request.get('/sitemap.xml')).text();expect(sitemap).not.toContain('/studio/');expect(sitemap).toContain('/tools/duplicate-sku-finder/');expect((await request.get('/studio/')).headers()['x-robots-tag']).toContain('noindex')
});
test('premium scenes, pointer reveal, carousel, scroll reversibility and keyboard',async({page})=>{
 const errors:string[]=[],bad:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))bad.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog changes. Without the guesswork.'})).toBeVisible();
 const surface=page.locator('.reveal-surface');await surface.scrollIntoViewIfNeeded();const box=await surface.boundingBox();expect(box).not.toBeNull();
 await page.mouse.move(box!.x+box!.width*.3,box!.y+box!.height*.4);await page.mouse.move(box!.x+box!.width*.6,box!.y+box!.height*.5,{steps:8});await expect.poll(()=>page.locator('.reveal-canvas').evaluate((c:HTMLCanvasElement)=>c.getContext('2d')!.getImageData(Math.floor(c.width*.58),Math.floor(c.height*.5),1,1).data[3])).toBeGreaterThan(0);
 await expect(page.getByRole('button',{name:'Reveal mapping'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Particle prism'})).toHaveCount(0);
 await expect(page.locator('.particle-canvas')).toHaveCount(0);
 await expect(surface.locator('button')).toHaveCount(0);
 await page.screenshot({path:'artifacts/premium-motion/desktop-reveal.png'});
 await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-innerHeight*.83));await expect(page.getByRole('button',{name:/01 Import/})).toHaveAttribute('aria-pressed','true');await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().bottom+window.scrollY-innerHeight*.12));await expect(page.getByRole('button',{name:/05 Review/})).toHaveAttribute('aria-pressed','true');await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-innerHeight*.83));await expect(page.getByRole('button',{name:/01 Import/})).toHaveAttribute('aria-pressed','true');await page.locator('.workflow-chapter').scrollIntoViewIfNeeded();await page.getByRole('button',{name:/03 Compare/}).click();await expect(page.getByRole('button',{name:/03 Compare/})).toHaveAttribute('aria-pressed','true');await expect(page.locator('.workflow-detail')).toHaveText('20.00 → 23.00 USD');await page.waitForTimeout(500);
 await page.getByRole('button',{name:'Nudge SKU data field'}).click();await expect(page.getByRole('button',{name:'Nudge SKU data field'})).toHaveClass(/chip-activated/);await page.screenshot({path:'artifacts/premium-motion/desktop-workflow.png'});
 await page.getByRole('button',{name:'Show proposed cost'}).click();await expect(page.locator('.specimen-status')).toHaveText('Proposed: 23.00 USD');await page.waitForTimeout(900);await page.screenshot({path:'artifacts/premium-motion/desktop-specimen.png'});await page.getByRole('button',{name:'Show baseline'}).click();await expect(page.locator('.specimen-status')).toHaveText('Baseline: 20.00 USD');await page.getByRole('button',{name:'Next instrument'}).scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Next instrument'}).focus();await page.keyboard.press('Enter');await expect(page.locator('.cylinder-controls h3')).toHaveText('Shopify CSV validator');await page.getByRole('button',{name:'Previous instrument'}).click();await expect(page.locator('.cylinder-controls h3')).toHaveText('CSV inspector');await page.getByRole('button',{name:'Previous instrument'}).click();await expect(page.locator('.cylinder-controls h3')).toHaveText('Variant checker');await page.waitForTimeout(800);await page.screenshot({path:'artifacts/premium-motion/desktop-cylinder.png'});
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:/01 Import/}).click();await expect(page.locator('.workflow-detail')).toHaveText('Source file → immutable snapshot');expect(await page.locator('.data-plane').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await page.setViewportSize({width:360,height:800});await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog changes. Without the guesswork.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);await page.screenshot({path:'artifacts/premium-motion/mobile-home.png',fullPage:true});expect(errors).toEqual([]);expect(bad).toEqual([]);
});
test('Shopify current dialect stays diagnostic only; dark and reduced motion work',async({page})=>{
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tools/shopify-csv-validator/');
 await page.getByLabel('First file').setInputFiles({name:'sample-shopify.csv',mimeType:'text/csv',buffer:Buffer.from('URL handle,Title,Option1 name,Option1 value,SKU,Cost per item\nexample,Sample,Size,M,001,20.00\nexample,Sample,Size,M,001,=1+1')});
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.getByText(/Current headings · 2 records · 3 diagnostic issues; NOT import-ready/)).toBeVisible();
 await expect(page.getByRole('cell',{name:'Duplicate variant tuple'})).toBeVisible();
 await page.goto('/studio/');
 await expect(page.getByText(/Shopify.*disabled/i).first()).toBeVisible();
 await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog changes. Without the guesswork.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.screenshot({path:'artifacts/premium-motion/mobile-dark.png',fullPage:true});
});

test('analytics policy denies tracking throughout V1.1 and full-document links isolate tools',async({page,request})=>{
 const beacon='https://static.cloudflareinsights.com/beacon.min.js';
 for(const path of ['/','/tools/','/help/','/security/','/legal/'])expect((await request.get(path)).headers()['content-security-policy']).not.toContain(beacon);
 for(const path of ['/studio/','/tools/shopify-csv-validator/','/tools/csv-inspector/'])expect((await request.get(path)).headers()['content-security-policy']).not.toContain(beacon);
 await page.goto('/');
 await page.evaluate(()=>document.documentElement.setAttribute('data-document-marker','before'));
 await page.getByRole('link',{name:'Open Engineering Studio ↗'}).click();
 await expect(page.getByRole('heading',{name:'Prepare a catalog update'})).toBeVisible();
 expect(await page.locator('html').getAttribute('data-document-marker')).toBeNull();
});

test('colorful homepage task shortcuts, searchable directory, and all ten synthetic examples',async({page})=>{
 const external:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:360,height:800});await page.goto('/');
 await expect(page.getByRole('link',{name:/Find duplicate SKUs/})).toBeVisible();
 await expect(page.getByRole('button',{name:'Particle prism'})).toHaveCount(0);
 await page.getByRole('link',{name:'See all 10 tools →'}).click();
 await expect(page.getByRole('status')).toHaveText('10 of 10 tools');
 await page.getByRole('button',{name:'Compare',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('2 of 10 tools');
 await page.getByRole('searchbox').fill('supplier');await expect(page.getByRole('status')).toHaveText('2 of 10 tools');
 await page.getByRole('searchbox').fill('price');await expect(page.getByRole('link',{name:/Supplier Price Comparator/})).toBeVisible();
 await page.getByRole('searchbox').fill('not-a-tool');await expect(page.getByText('No matching tools')).toBeVisible();
 await page.getByRole('button',{name:'Show all tools'}).click();
 await expect(page.getByRole('status')).toHaveText('10 of 10 tools');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 const links=await page.locator('main .cards a').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));
 for(const href of links){await page.goto(href);await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();await expect(page.getByRole('button',{name:'Run analysis'})).toBeEnabled();await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();await expect(page.locator('.tool-workbench').getByRole('alert')).toHaveCount(0)}
 await page.goto('/tools/catalog-comparison/');await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();
 await page.getByLabel('First file').setInputFiles({name:'real.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\nReal,Product')});await expect(page.getByText(/Synthetic example loaded/)).toHaveCount(0);await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();expect(external).toEqual([]);
});

test('craft polish: all sixteen routes, responsive layouts, semantic contrast and motion preferences',async({page})=>{
 const paths=['/','/tools/','/studio/','/help/','/security/','/legal/',...['csv-inspector','shopify-csv-validator','duplicate-sku-finder','barcode-validator','csv-cleaner','xlsx-to-csv','catalog-comparison','supplier-price-comparator','missing-data-detector','variant-checker'].map(id=>'/tools/'+id+'/')];
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 // Narrow public views, desktop, dark mode and a narrow desktop-equivalent 200% reflow viewport.
 for(const [width,height,theme] of [[360,800,'light'],[1440,900,'light'],[640,900,'dark']] as const){
  await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});await page.setViewportSize({width,height});
  for(const path of paths){
   await page.goto(path);await expect(page.locator('main h1')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth),path+' '+width+'px').toBeLessThanOrEqual(width);
   const ratios=await page.evaluate(()=>{
    const tokens=getComputedStyle(document.documentElement);
    const luminance=(hex:string)=>{const raw=hex.trim().replace('#',''),n=raw.length===3?raw.split('').map(c=>c+c).join(''):raw;const rgb=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
    const ratio=(a:string,b:string)=>{const x=luminance(tokens.getPropertyValue(a)),y=luminance(tokens.getPropertyValue(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    return [['--text','--surface'],['--muted','--bg'],['--muted','--surface'],['--accent','--surface'],['--accent','--soft'],['--primary-ink','--accent'],['--cream','--ink'],['--ochre','--ink']].map(([a,b])=>ratio(a,b));
   });
   expect(Math.min(...ratios),path+' '+theme).toBeGreaterThanOrEqual(4.5);
   if(path==='/tools/'){
    const overlap=await page.locator('.tool-card-end').evaluateAll(footers=>footers.some(f=>{const a=f.querySelector('.category-tag')!.getBoundingClientRect(),b=f.querySelector('b')!.getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}));
    expect(overlap,'Directory category labels must not overlap tool actions').toBe(false);
   }
  }
 }
 await page.emulateMedia({colorScheme:'light',reducedMotion:'no-preference'});await page.setViewportSize({width:1440,height:900});
 await page.goto('/tools/');await expect(page.getByRole('link',{name:'All tools',exact:true})).toHaveAttribute('aria-current','page');
 const card=page.locator('.tool-card').first();await card.hover();
 await expect(card).not.toHaveAttribute('data-pointer-glow','true');
 expect(await card.evaluate(e=>getComputedStyle(e).backgroundImage)).toBe('none');
 await page.mouse.move(2,2);
 await page.getByRole('button',{name:'Compare',exact:true}).click();await expect(page.getByRole('status')).toHaveText('2 of 10 tools');
 await page.emulateMedia({reducedMotion:'reduce'});await card.hover();await expect(card).not.toHaveAttribute('data-pointer-glow','true');
 await page.goto('/');await expect(page.locator('.instrument-orbit')).toBeVisible();
 expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundImage)).toBe('none');
 expect(await page.locator('.hero-stage').evaluate(e=>getComputedStyle(e).backgroundImage)).toBe('none');
 expect(await page.locator('.instrument-orbit').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
 expect(await page.locator('.top').evaluate(e=>getComputedStyle(e,'::after').display)).toBe('none');
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('recording-derived interactions: stable preview, chapter index, control states and document isolation',async({page})=>{
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/tools/');
 const referenceRules=[...readFileSync('src/app/reference.css','utf8').matchAll(/\/\* CE-R\d{3} — [^\n]+ \*\/\n([^\n]+)\n/g)].map(m=>m[1]);
 expect(referenceRules).toHaveLength(200);
 expect(await page.evaluate(rules=>rules.filter(rule=>{const sheet=new CSSStyleSheet();sheet.replaceSync(rule);return sheet.cssRules.length===1&&sheet.cssRules[0] instanceof CSSStyleRule&&sheet.cssRules[0].style.length>0}).length,referenceRules)).toBe(200);
 const preview=page.locator('.index-preview');await expect(preview.getByRole('heading',{name:'CSV Inspector'})).toBeVisible();
 const cards=page.locator('.tool-card');expect(await cards.count()).toBe(10);
 await cards.nth(2).scrollIntoViewIfNeeded();await page.waitForTimeout(650);const original=await cards.nth(2).evaluate(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y+scrollY,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
 await cards.nth(2).hover();await expect(preview.getByRole('heading',{name:'Duplicate SKU Finder'})).toBeVisible();await expect(cards.nth(2)).toHaveAttribute('data-selected','true');
 expect(await cards.nth(2).evaluate(el=>({x:el.getBoundingClientRect().x,y:el.getBoundingClientRect().y+scrollY,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}))).toEqual(original);
 await cards.nth(3).focus();await expect(preview.getByRole('heading',{name:'Barcode Validator'})).toBeVisible();await expect(preview.locator('[data-kind=barcode]')).toBeVisible();
 await page.getByRole('button',{name:'Compare',exact:true}).click();await expect(page.getByRole('status')).toHaveText('2 of 10 tools');await expect(preview.getByRole('heading',{name:'Catalog Comparison'})).toBeVisible();
 await page.getByRole('searchbox').fill('price');await expect(preview.getByRole('heading',{name:'Supplier Price Comparator'})).toBeVisible();
 await expect(preview.locator('[data-kind=price]')).toBeVisible();
 await page.evaluate(()=>document.documentElement.dataset.documentMarker='before');await preview.getByRole('link',{name:/Open selected tool/}).click();await expect(page.getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();expect(await page.locator('html').getAttribute('data-document-marker')).toBeNull();
 await page.goto('/');const chapters=page.getByRole('navigation',{name:'Homepage sections'});await expect(chapters.getByRole('link')).toHaveCount(4);
 await chapters.getByRole('link',{name:/Method/}).click();await expect(chapters.getByRole('link',{name:/Method/})).toHaveAttribute('aria-current','location');
 await page.getByRole('button',{name:/03 Compare/}).click();await expect(page.locator('.workflow-progress i[data-complete=true]')).toHaveCount(3);
 await page.getByRole('button',{name:'Show proposed cost'}).click();await expect(page.locator('.specimen-registration')).toContainText('02 / OFFER');
 await page.goto('/help/');const info=page.getByRole('navigation',{name:'On this page'});await info.getByRole('link').first().click();await expect(page.locator('.info-section:target')).toBeVisible();
 await page.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});await page.setViewportSize({width:360,height:800});await page.goto('/tools/');
 await expect(page.locator('.index-preview')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(await page.locator('.preview-body').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('second reference pass: gallery, touch quick look, fixed comparison, scroll progress and keyboard carousel',async({page})=>{
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/tools/');
 await page.getByRole('button',{name:'Gallery',exact:true}).click();
 await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.tool-cover')).toHaveCount(10);
 expect(new Set(await page.locator('.tool-cover svg').evaluateAll(xs=>xs.map(x=>x.innerHTML))).size).toBe(10);
 await page.getByRole('button',{name:'Compare',exact:true}).click();await expect(page.getByRole('status')).toHaveText('2 of 10 tools');await expect(page.locator('.tool-cover')).toHaveCount(2);
 await page.getByRole('button',{name:'Preview Supplier Price Comparator'}).click();
 await expect(page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'})).toHaveAttribute('aria-expanded','true');
 await expect(page.locator('.inline-preview').getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'}).click();await expect(page.locator('.inline-preview')).toHaveCount(0);
 await page.getByRole('searchbox').fill('supplier');await expect(page.getByRole('status')).toHaveText('2 of 10 tools');
 await page.getByRole('button',{name:'Index',exact:true}).click();await expect(page.locator('.tool-cover')).toHaveCount(0);await expect(page.locator('.index-preview')).toBeVisible();
 await page.setViewportSize({width:360,height:800});await page.getByRole('button',{name:'Preview Supplier Price Comparator'}).click();
 await expect(page.locator('.inline-preview').getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'}).click();
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const comparison=page.locator('.cost-comparison'),slider=comparison.getByRole('slider');
 await comparison.scrollIntoViewIfNeeded();await expect(slider).toHaveValue('50');await slider.focus();await page.keyboard.press('ArrowRight');await expect(slider).toHaveValue('55');await expect(slider).toHaveAttribute('aria-valuetext','55 percent offer visible');
 await comparison.getByRole('button',{name:'Offer',exact:true}).click();await expect(slider).toHaveValue('100');await expect(comparison.getByRole('button',{name:'Offer',exact:true})).toHaveAttribute('aria-pressed','true');
 await comparison.getByRole('button',{name:'Baseline',exact:true}).click();await expect(slider).toHaveValue('0');
 const windowBox=await comparison.locator('.comparison-window').boundingBox();expect(windowBox).not.toBeNull();
 await page.mouse.click(windowBox!.x+windowBox!.width*.75,windowBox!.y+windowBox!.height*.5);await expect(slider).toHaveValue('75');
 await expect(comparison.locator('.cost-delta strong')).toContainText('+3.00');await expect(comparison.locator('.cost-delta b')).toHaveText('+15.00%');
 await page.getByRole('button',{name:'Next instrument'}).focus();await page.keyboard.press('End');await expect(page.locator('.cylinder-controls h3')).toHaveText('Variant checker');await page.keyboard.press('Home');await expect(page.locator('.cylinder-controls h3')).toHaveText('CSV inspector');
 await expect(page.locator('.chapter-progress')).toBeVisible();expect(await page.locator('.chapter-nav').evaluate(e=>parseFloat(getComputedStyle(e).getPropertyValue('--chapter-progress')))).toBeGreaterThan(0);
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.setViewportSize({width:360,height:800});await page.goto('/');await expect(page.locator('.comparison-instrument')).toHaveCSS('animation-name','none');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('V1.1 Studio policy, lineage, history and clear-all remain local',async({page})=>{
 const offOrigin:string[]=[],errors:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/studio/');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
 await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByText(/Advanced policy suite/).click();await page.getByLabel('Limit (integer) / field / currency').fill('0');await page.getByRole('button',{name:'Add run-scoped rule'}).click();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();
 const suite=JSON.parse(await page.getByRole('textbox',{name:'Suite JSON (edit parameters, scopes, or remove rules)'}).inputValue());suite.rules=[];await page.getByRole('textbox',{name:'Suite JSON (edit parameters, scopes, or remove rules)'}).fill(JSON.stringify(suite));await page.getByRole('button',{name:'Apply suite revision'}).click();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByText('Field lineage and policy results').click();await expect(page.getByRole('region',{name:'Changed field lineage'})).toBeVisible();
 await page.getByLabel('Project name').fill('V11 synthetic');await page.getByLabel('I reviewed this exact run').check();await page.getByText('Reviewed-run history (optional)').click();await expect(page.getByRole('button',{name:'Save reviewed summary'})).toBeDisabled();await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByRole('button',{name:'Save reviewed summary'}).click();await expect(page.getByText('1 / 20 records')).toBeVisible();await expect(page.getByRole('button',{name:'Save reviewed detail'})).toBeDisabled();await page.getByLabel('I also consent to saving changed-field evidence').check();await page.getByRole('button',{name:'Save reviewed detail'}).click();await expect(page.getByText('2 / 20 records')).toBeVisible();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export this project history'}).click()]);expect(download.suggestedFilename()).toBe('catalog-history-NOT-FOR-IMPORT.json');const report=JSON.parse(readFileSync((await download.path())!,'utf8'));expect(report.records.find((r:{evidenceMode:string})=>r.evidenceMode==='SUMMARY')).not.toHaveProperty('details');expect(report.records.find((r:{evidenceMode:string})=>r.evidenceMode==='DETAIL').details).toHaveLength(1);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore config as draft'}).first().click();await expect(page.getByText('Settings restored.')).toBeVisible();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();
 await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByText('Reviewed-run history (optional)').click();await page.getByRole('button',{name:'List history'}).click();await expect(page.getByText('2 / 20 records')).toBeVisible();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all local data'}).click();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByText('Reviewed-run history (optional)').click();await page.getByRole('button',{name:'List history'}).click();await expect(page.getByText('0 / 20 records')).toBeVisible();expect(offOrigin).toEqual([]);expect(errors).toEqual([]);
});

test('V1.1 explicit matching, conflict batch and stale review',async({page})=>{
 const offOrigin:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});
 await page.goto('/studio/');await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title,Brand,Model,Cost\nA,USB C Cable 2m,Acme,C2,20')});await expect(page.getByText('1 rows · 5 columns')).toBeVisible();await page.getByLabel('Supplier files').setInputFiles({name:'sup.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title,Brand,Model,Cost\nSUP,USB C Cable 2m,Acme,C2,23')});await expect(page.getByText('1 rows · 5 columns')).toHaveCount(2);await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Explainable identity suggestions').click();const fields=page.getByRole('region',{name:'Catalog Intelligence review'}).locator('fieldset');
 for(const field of ['title','brand','model'])for(let i=0;i<2;i++)await fields.nth(i).getByRole('combobox',{name:field,exact:true}).selectOption(field[0].toUpperCase()+field.slice(1));
 await page.getByRole('button',{name:'Find advisory candidates'}).click();await expect(page.getByText(/100 points/)).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByRole('radio').check();await expect(page.getByRole('button',{name:'Confirm this candidate & rerun'})).toBeDisabled();await page.getByLabel('I verified both product and variant identity.').check();await page.getByLabel('Verification reason').fill('Verified SKU and variant with synthetic fixture');await page.getByRole('button',{name:'Confirm this candidate & rerun'}).click();await expect(page.getByText(/Verified crosswalk applied/)).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.getByLabel('I reviewed this exact run').check();await page.getByLabel('Max increase').fill('1499');await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();expect(offOrigin).toEqual([]);
});

test('V1.1 six free intelligence tools, sample results, reports and 360px routes',async({page,request})=>{
 const bad:string[]=[],errors:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))bad.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/tools/');
 const hrefs=await page.locator('.intelligence-directory a').evaluateAll(a=>a.map(x=>x.getAttribute('href')!));expect(hrefs).toHaveLength(6);expect(await page.locator('.tool-card').count()).toBe(10);const sitemap=await (await request.get('/sitemap.xml')).text();expect(sitemap.match(/<loc>/g)).toHaveLength(21);
 for(const href of hrefs){await page.goto(href);await expect(page.locator('main h1')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);const r=await request.get(href);expect(r.ok()).toBeTruthy();expect(await r.text()).toContain('canonical');expect(sitemap).toContain(href);
 await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth),href).toBeLessThanOrEqual(360);const [f]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download report'}).click()]);const report=JSON.parse(readFileSync((await f.path())!,'utf8'));expect(report.kind).toBe('DIAGNOSTIC_NOT_FOR_IMPORT');expect(report.rows.length).toBeGreaterThan(0);expect(report).not.toHaveProperty('download');}
 expect(bad).toEqual([]);expect(errors).toEqual([]);
});

test('V1.1 batch decisions and undo are revision-bound',async({page})=>{
 await page.goto('/studio/');await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nA,20')});await expect(page.getByText('1 rows · 2 columns')).toBeVisible();await page.getByLabel('Supplier files').setInputFiles([{name:'s1.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost,Quantity\nA,22,10')},{name:'s2.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost,Quantity\nA,23,20')}]);await expect(page.getByText('1 rows · 3 columns')).toHaveCount(2);for(const check of await page.getByLabel('I verified this SKU uses the merchant namespace').all())await check.check();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Supplier conflict review and batch decisions').click();await page.getByRole('button',{name:'Show offer alternatives'}).click();await expect(page.getByRole('region',{name:'Supplier alternatives'})).toBeVisible();await expect(page.getByRole('region',{name:'Supplier alternatives'}).locator('tbody tr')).toHaveCount(2);
 await page.getByRole('button',{name:'Preview keep all unresolved conflicts'}).click();await expect(page.getByText('1 eligible variants to keep.')).toBeVisible();await expect(page.getByRole('button',{name:'Apply batch decision'})).toBeDisabled();await page.getByLabel('Batch reason').fill('Keep verified baseline');await page.getByLabel('Confirm exactly 1 entries').check();await page.getByRole('button',{name:'Apply batch decision'}).click();await expect(page.getByText('Batch decision recorded.')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Supplier conflict review and batch decisions').click();await page.getByRole('button',{name:'Undo last batch (new revision)'}).click();await expect(page.getByText('Undo created a new revision.')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Select a supplier offer or keep baseline')).toBeVisible();
});

test('V1.1 two-tab clear invalidates approval and discloses blocked deletion',async({page})=>{
 await page.goto('/studio/');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByLabel('Project name').fill('Two tabs');await page.getByLabel('I reviewed this exact run').check();await page.getByText('Reviewed-run history (optional)').click();await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByRole('button',{name:'Save reviewed summary'}).click();await expect(page.getByText('1 / 20 records')).toBeVisible();
 const tab=await page.context().newPage();await tab.goto('/studio/');await tab.getByRole('button',{name:'Load synthetic demo'}).click();await expect(tab.getByText('2 rows · 8 columns')).toBeVisible();await tab.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(tab.getByText('Eligible for fresh review')).toBeVisible();await tab.getByLabel('I reviewed this exact run').check();await tab.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('catalog-engineering-v1.1-history',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});(window as unknown as {heldDB:IDBDatabase}).heldDB=db});
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all local data'}).click();await expect(page.getByText(/Local deletion incomplete/)).toBeVisible();await expect(tab.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();await expect(tab.getByLabel('I reviewed this exact run')).toHaveCount(0);
 await tab.evaluate(()=>{(window as unknown as {heldDB:IDBDatabase}).heldDB.close()});page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all local data'}).click();await expect.poll(()=>page.evaluate(async()=>!(await indexedDB.databases()).some(d=>d.name==='catalog-engineering-v1.1-history'))).toBe(true);
});

test('V1.1 hostile strings stay text and cancellation prevents stale output',async({page})=>{
 const requests:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:')||r.url().includes('PRIVATE_MARKER'))requests.push(r.url())});
 await page.setViewportSize({width:360,height:800});await page.goto('/tools/catalog-quality-report/');await page.getByLabel('First file').setInputFiles({name:'PRIVATE_MARKER.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,<img src=x onerror=alert(1)>\n001,<script>PRIVATE_MARKER</script>')});await expect(page.getByText('First file: 1 records · 2 columns')).toBeVisible();await page.getByRole('combobox',{name:'First SKU (optional)'}).selectOption('SKU');await page.getByRole('checkbox',{name:'<img src=x onerror=alert(1)>'}).check();await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByText('Required <img src=x onerror=alert(1)>')).toBeVisible();expect(await page.locator('main img').count()).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole('button',{name:'Clear files'}).click();const big='SKU,Description\n'+Array.from({length:25000},(_,i)=>String(i)+','+'X'.repeat(300)).join('\n');await page.getByLabel('First file').setInputFiles({name:'large.csv',mimeType:'text/csv',buffer:Buffer.from(big)});const cancel=page.getByRole('button',{name:'Cancel processing'});const start=Date.now();await cancel.click({timeout:3000});await expect(page.getByText('Canceled; nothing applied.')).toBeVisible();expect(Date.now()-start).toBeLessThan(1000);await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();await expect(page.getByRole('button',{name:'Download report'})).toHaveCount(0);expect(requests).toEqual([]);expect(errors).toEqual([]);
});
