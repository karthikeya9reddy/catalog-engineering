import {test,expect,chromium,type Locator,type Page} from '@playwright/test';
import {readFileSync,existsSync,statSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
const fileToolsExpected=process.env.CE_FILE_UTILITIES_EXPECTED==='true';
const directorySize=fileToolsExpected?20:16;
async function openDetails(details:Locator){if(!await details.count())return;if(!await details.evaluate(e=>(e as HTMLDetailsElement).open))await details.locator('summary').first().click()}
async function openStudioSettings(page:Page){await openDetails(page.locator('.studio-local-settings details.studio-disclosure'))}
async function openWorkflowSettings(panel:Locator){for(const selector of ['.workflow-advanced','.workflow-library','.workflow-batch'])await openDetails(panel.locator(selector))}
test('Studio synthetic demo, guarded staging, stale review and no external requests',async({page})=>{
 const unexpected:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))unexpected.push(r.url())});
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByLabel('I reviewed this exact run').check();const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download generic staging CSV'}).click()]);expect(file.suggestedFilename()).toBe('STAGING-NOT-FOR-SHOPIFY.csv');await page.getByLabel('Max increase').fill('1499');await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await openStudioSettings(page);await page.getByLabel('Project name').fill('Synthetic test project');await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByRole('button',{name:'Synthetic test project'})).toBeVisible();await page.getByRole('button',{name:'Synthetic test project'}).click();await expect(page.getByText('Settings restored.')).toBeVisible();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();page.once('dialog',d=>d.accept());await openStudioSettings(page);await page.getByRole('button',{name:'Clear all local data'}).click();await expect(page.getByRole('button',{name:'Synthetic test project'})).toHaveCount(0);expect(unexpected).toEqual([]);
});
test('public tools, real uploaded file, all SEO pages and mobile layout',async({page,request})=>{
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');const links=await page.locator('main .cards a').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));expect(links).toHaveLength(directorySize);
 for(const link of links){const r=await request.get(link);expect(r.ok()).toBeTruthy();expect(await r.text()).toContain('canonical')}
 await page.setViewportSize({width:360,height:780});await page.goto('/tools/duplicate-sku-finder/?controls=all');await page.getByLabel('First file').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\n001,One\n001,Two\n1,Three')});await page.getByLabel('First identity column').selectOption('SKU');await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByText('1 duplicate or blank groups')).toBeVisible();await expect(page.getByRole('cell',{name:'001',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 const sitemap=await (await request.get('/sitemap.xml')).text();expect(sitemap).not.toContain('/studio/');expect(sitemap).toContain('/tools/duplicate-sku-finder/');expect((await request.get('/studio/')).headers()['x-robots-tag']).toContain('noindex')
});
test('premium scenes, pointer reveal, carousel, scroll reversibility and keyboard',async({page})=>{
 const errors:string[]=[],bad:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))bad.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toBeVisible();
 const surface=page.locator('.signature-hero');const box=await surface.boundingBox();expect(box).not.toBeNull();
 await page.mouse.move(box!.x+box!.width*.3,box!.y+box!.height*.4);await page.mouse.move(box!.x+box!.width*.6,box!.y+box!.height*.5,{steps:8});await expect.poll(async()=>Number(await surface.getAttribute('data-radius'))).toBeGreaterThan(100);await expect(surface.locator('.liquid-rim-light')).toHaveAttribute('d',/^M.*C.*Z$/);
 await expect(page.getByRole('button',{name:'Reveal mapping'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Particle prism'})).toHaveCount(0);
 await expect(page.locator('.particle-canvas')).toHaveCount(0);
 await expect(surface.locator('button')).toHaveCount(0);
 await page.screenshot({path:'artifacts/premium-motion/desktop-reveal.png'});
 await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-innerHeight*.83));await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Import');await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().bottom+window.scrollY-innerHeight*.12));await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Review');await page.locator('.workflow-chapter').evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-innerHeight*.83));await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Import');await page.locator('.workflow-chapter').scrollIntoViewIfNeeded();await page.locator('.workflow-stage').focus();await page.locator('.workflow-stage').press('Home');await page.locator('.workflow-stage').press('ArrowRight');await page.locator('.workflow-stage').press('ArrowRight');await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Compare');await expect(page.locator('.workflow-detail')).toHaveText('20.00 → 23.00 USD');await page.waitForTimeout(500);
 await expect(page.locator('.workflow-chapter button')).toHaveCount(0);await expect(page.locator('.workflow-chapter').getByRole('link',{name:'Open Studio'})).toHaveAttribute('href','/studio/');await page.screenshot({path:'artifacts/premium-motion/desktop-workflow.png'});
 await page.locator('.specimen-sequence').evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-parseFloat((e as HTMLElement).style.getPropertyValue('--scene-top'))+2,behavior:'instant'}));await expect(page.getByRole('button',{name:'Show proposed cost'})).toBeVisible();await page.getByRole('button',{name:'Show proposed cost'}).click();await expect(page.locator('.specimen-status')).toHaveText('Proposed: 23.00 USD');await page.waitForTimeout(900);await page.screenshot({path:'artifacts/premium-motion/desktop-specimen.png'});await page.getByRole('button',{name:'Show baseline'}).click();await expect(page.locator('.specimen-status')).toHaveText('Baseline: 20.00 USD');const instrumentRail=page.locator('.instrument-rail');await instrumentRail.scrollIntoViewIfNeeded();await instrumentRail.focus();await page.keyboard.press('End');await expect(instrumentRail.getByRole('link',{name:fileToolsExpected?'CSV to Excel Converter':'Catalog Quality Report',exact:true})).toBeFocused();await page.keyboard.press('Home');await expect(instrumentRail.getByRole('link',{name:'CSV Inspector',exact:true})).toBeFocused();await page.screenshot({path:'artifacts/premium-motion/desktop-instruments.png'});
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.workflow-stage').press('Home');await expect(page.locator('.workflow-detail')).toHaveText('Source file → immutable snapshot');expect(await page.locator('.workflow-row[data-current=true] .workflow-label').evaluate(e=>getComputedStyle(e).animationName)).toBe('none');await page.setViewportSize({width:360,height:800});await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);await page.screenshot({path:'artifacts/premium-motion/mobile-home.png',fullPage:true});expect(errors).toEqual([]);expect(bad).toEqual([]);
});
test('Shopify current dialect stays diagnostic only; dark and reduced motion work',async({page})=>{
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tools/shopify-csv-validator/?controls=all');
 await page.getByLabel('First file').setInputFiles({name:'sample-shopify.csv',mimeType:'text/csv',buffer:Buffer.from('URL handle,Title,Option1 name,Option1 value,SKU,Cost per item\nexample,Sample,Size,M,001,20.00\nexample,Sample,Size,M,001,=1+1')});
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.getByText(/Current headings · 2 records · 3 diagnostic issues; NOT import-ready/)).toBeVisible();
 await expect(page.getByRole('cell',{name:'Duplicate variant tuple'})).toBeVisible();
 await page.goto('/studio/?controls=all');
 await expect(page.getByText(/Shopify.*disabled/i).first()).toBeVisible();
 await page.goto('/');await expect(page.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.screenshot({path:'artifacts/premium-motion/mobile-dark.png',fullPage:true});
});

test('analytics policy denies tracking throughout V1.1 and full-document links isolate tools',async({page,request})=>{
 const beacon='https://static.cloudflareinsights.com/beacon.min.js';
 for(const path of ['/','/tools/','/help/','/security/','/legal/'])expect((await request.get(path)).headers()['content-security-policy']).not.toContain(beacon);
 for(const path of ['/studio/','/tools/shopify-csv-validator/','/tools/csv-inspector/'])expect((await request.get(path)).headers()['content-security-policy']).not.toContain(beacon);
 await page.goto('/');
 await page.evaluate(()=>document.documentElement.setAttribute('data-document-marker','before'));
 await page.locator('.workflow-studio-link[href="/studio/"]').click();
 await expect(page.getByRole('heading',{name:'Prepare a catalog update'})).toBeVisible();
 expect(await page.locator('html').getAttribute('data-document-marker')).toBeNull();
});

test('colorful homepage task shortcuts, searchable directory, and all enabled synthetic examples',async({page})=>{
 test.setTimeout(90000);
 const external:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:360,height:800});await page.goto('/');
 await expect(page.getByRole('link',{name:/Find duplicate SKUs/})).toBeVisible();
 await expect(page.getByRole('button',{name:'Particle prism'})).toHaveCount(0);
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'All tools',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 await page.getByRole('button',{name:'Illustrated gallery',exact:true}).click();
 await page.getByRole('button',{name:fileToolsExpected?'Compare & investigate':'Supplier costs & risk',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('supplier');await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('price');await expect(page.getByRole('link',{name:/Supplier Price Comparator/})).toBeVisible();
 await page.getByRole('searchbox').fill('not-a-tool');await expect(page.getByText('No matching tools')).toBeVisible();
 await page.getByRole('button',{name:'Show all tools'}).click();
 await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 const links=await page.locator('main .cards a').evaluateAll(as=>as.map(a=>a.getAttribute('href')!));
 for(const href of links){
 await page.goto(href+'?controls=all');
 if(['/tools/csv-merger/','/tools/csv-splitter/','/tools/csv-column-mapper/','/tools/csv-to-excel/'].includes(href)){
   await page.getByRole('button',{name:'Load synthetic example'}).click();
   await expect(page.getByText('Review prepared output',{exact:true})).toBeVisible();
   continue;
 }
 await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();await expect(page.getByRole('button',{name:'Run analysis'})).toBeEnabled();await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();await expect(page.locator('.tool-workbench').getByRole('alert')).toHaveCount(0)}
 await page.goto('/tools/catalog-comparison/?controls=all');await page.getByRole('button',{name:'Load example'}).click();await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();
 await page.getByLabel('First file').setInputFiles({name:'real.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\nReal,Product')});await expect(page.getByText(/Synthetic example loaded/)).toHaveCount(0);await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();expect(external).toEqual([]);
});

test('craft polish: all enabled routes, responsive layouts, semantic contrast and motion preferences',async({page})=>{
 const paths=['/','/tools/','/studio/','/help/','/security/','/legal/',...['csv-inspector','shopify-csv-validator','duplicate-sku-finder','barcode-validator','csv-cleaner','xlsx-to-csv','catalog-comparison','supplier-price-comparator','missing-data-detector','variant-checker','schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner','variant-relationship-inspector','catalog-quality-report'].map(id=>'/tools/'+id+'/')];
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
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');await expect(page.getByRole('link',{name:'All tools',exact:true})).toHaveAttribute('aria-current','page');
 const card=page.locator('.tool-card').first();await card.hover();
 await expect(card).not.toHaveAttribute('data-pointer-glow','true');
 expect(await card.evaluate(e=>getComputedStyle(e).backgroundImage)).toBe('none');
 await page.mouse.move(2,2);
 await page.getByRole('button',{name:fileToolsExpected?'Compare & investigate':'Supplier costs & risk',exact:true}).click();await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
 await page.emulateMedia({reducedMotion:'reduce'});await card.hover();await expect(card).not.toHaveAttribute('data-pointer-glow','true');
 await page.goto('/');await expect(page.locator('.signature-hero')).toBeVisible();
 expect(await page.evaluate(()=>getComputedStyle(document.body).backgroundImage)).toBe('none');
 expect(await page.locator('.signature-wave').evaluate(e=>getComputedStyle(e).backgroundImage)).toContain('/hero/wave.webp');
 expect(await page.locator('.signature-type span').first().evaluate(e=>getComputedStyle(e).animationName)).toBe('none');
 expect(await page.locator('.top').evaluate(e=>getComputedStyle(e,'::after').display)).toBe('none');
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('recording-derived interactions: stable preview, chapter index, control states and document isolation',async({page})=>{
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const referenceRules=[...readFileSync('src/app/reference.css','utf8').matchAll(/\/\* CE-R\d{3} — [^\n]+ \*\/\n([^\n]+)\n/g)].map(m=>m[1]);
 // The ledger preserves all historical details, including intentionally retired rules.
 const activeReferenceCount=readFileSync('docs/REFERENCE-DETAILS.md','utf8').split(/\r?\n/).filter(line=>line.startsWith('| CE-R')&&line.endsWith('| Active |')).length;
 expect(activeReferenceCount).toBeGreaterThan(0);
 expect(referenceRules).toHaveLength(activeReferenceCount);
 expect(await page.evaluate(rules=>rules.filter(rule=>{const sheet=new CSSStyleSheet();sheet.replaceSync(rule);return sheet.cssRules.length===1&&sheet.cssRules[0] instanceof CSSStyleRule&&sheet.cssRules[0].style.length>0}).length,referenceRules)).toBe(activeReferenceCount);
 await expect(page.locator('.index-preview,.view-switch')).toHaveCount(0);
 const cards=page.locator('.tool-card');await expect(cards).toHaveCount(directorySize);await expect(page.locator('.tool-cover')).toHaveCount(directorySize);
 await page.getByRole('button',{name:fileToolsExpected?'Compare & investigate':'Supplier costs & risk',exact:true}).click();await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('Supplier Price Comparator');await expect(cards).toHaveCount(1);
 await page.getByRole('button',{name:'Preview Supplier Price Comparator'}).click();
 const preview=page.locator('.inline-preview');await expect(preview.getByRole('heading',{name:'Supplier Price Comparator'})).toBeVisible();
 await expect(preview.locator('[data-kind=price]')).toBeVisible();
 await page.evaluate(()=>document.documentElement.dataset.documentMarker='before');await preview.getByRole('link',{name:/Open selected tool/}).click();await expect(page.getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();expect(await page.locator('html').getAttribute('data-document-marker')).toBeNull();
 await page.goto('/');await expect(page.getByRole('navigation',{name:'Homepage sections'})).toHaveCount(0);
 await page.locator('.workflow-chapter').scrollIntoViewIfNeeded();
 await page.locator('.workflow-stage').focus();await page.locator('.workflow-stage').press('Home');await page.locator('.workflow-stage').press('ArrowRight');await page.locator('.workflow-stage').press('ArrowRight');await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Compare');await expect(page.locator('.workflow-progress')).toHaveCount(0);await expect(page.locator('.workflow-row .workflow-label')).toHaveCount(5);await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Compare');await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveCSS('visibility','visible');await expect.poll(()=>page.locator('.workflow-row:not([data-current=true]) .workflow-band').evaluateAll(nodes=>nodes.every(n=>Number(getComputedStyle(n).opacity)<.03))).toBe(true);
 const scene=page.locator('.specimen-sequence');
 await expect.poll(()=>scene.evaluate(e=>Number.isFinite(parseFloat((e as HTMLElement).style.getPropertyValue('--scene-top'))))).toBe(true);
 await scene.evaluate(e=>scrollTo({top:scrollY+e.getBoundingClientRect().top-parseFloat((e as HTMLElement).style.getPropertyValue('--scene-top'))+2,behavior:'instant'}));
 const proposed=page.getByRole('button',{name:'Show proposed cost'});
 await expect(proposed).toBeInViewport();
 await expect.poll(()=>scene.evaluate(e=>Math.abs(e.getBoundingClientRect().top-parseFloat((e as HTMLElement).style.getPropertyValue('--scene-top'))+2))).toBeLessThan(1);
 await proposed.click();await expect(page.locator('.specimen')).toHaveAttribute('data-flipped','true');await expect(page.locator('.specimen-status')).toHaveText('Proposed: 23.00 USD');await expect(page.locator('.specimen-registration')).toHaveCount(0);
 await page.goto('/help/');const info=page.getByRole('navigation',{name:'On this page'});await info.getByRole('link').first().click();await expect(page.locator('.info-section:target')).toBeVisible();
 await page.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});await page.setViewportSize({width:360,height:800});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.index-preview,.view-switch')).toHaveCount(0);await page.getByRole('button',{name:'Preview CSV Inspector'}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(await page.locator('.preview-body').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('second reference pass: gallery, touch quick look, fixed comparison, scroll progress and keyboard carousel',async({page})=>{
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.setViewportSize({width:1440,height:900});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.tool-cover')).toHaveCount(directorySize);
 expect(new Set(await page.locator('.tool-cover svg').evaluateAll(xs=>xs.map(x=>x.innerHTML))).size).toBe(directorySize);
 await page.getByRole('button',{name:fileToolsExpected?'Compare & investigate':'Supplier costs & risk',exact:true}).click();await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');await expect(page.locator('.tool-cover')).toHaveCount(fileToolsExpected?5:3);
 await page.getByRole('button',{name:'Preview Supplier Price Comparator'}).click();
 await expect(page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'})).toHaveAttribute('aria-expanded','true');
 await expect(page.locator('.inline-preview').getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'}).click();await expect(page.locator('.inline-preview')).toHaveCount(0);
 await page.getByRole('searchbox').fill('supplier');await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
 await expect(page.locator('.tool-cover')).toHaveCount(fileToolsExpected?5:3);await expect(page.locator('.index-preview,.view-switch')).toHaveCount(0);
 await page.setViewportSize({width:360,height:800});await page.getByRole('button',{name:'Preview Supplier Price Comparator'}).click();
 await expect(page.locator('.inline-preview').getByRole('heading',{name:'Supplier Price Comparator',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole('button',{name:'Hide preview for Supplier Price Comparator'}).click();
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const comparison=page.locator('.cost-comparison'),slider=comparison.getByRole('slider');
 await comparison.scrollIntoViewIfNeeded();await slider.focus();await page.keyboard.press('Home');await expect(slider).toHaveAttribute('aria-valuenow','0');await page.keyboard.press('ArrowRight');await expect(slider).toHaveAttribute('aria-valuenow','1');await expect(slider).toHaveAttribute('aria-valuetext','1 percent incoming schema visible');
 await page.keyboard.press('End');await expect(slider).toHaveAttribute('aria-valuenow','100');await expect(comparison.getByRole('button')).toHaveCount(0);
 await page.keyboard.press('Home');await expect(slider).toHaveAttribute('aria-valuenow','0');
 const windowBox=await comparison.locator('.comparison-window').boundingBox();expect(windowBox).not.toBeNull();
 await page.mouse.click(windowBox!.x+windowBox!.width*.75,windowBox!.y+windowBox!.height*.5);await expect(slider).toHaveAttribute('aria-valuenow','75');
 await expect(comparison.locator('.schema-removed')).toContainText('GTIN');await expect(comparison.locator('.schema-added')).toContainText('Currency');await expect(comparison.getByRole('link',{name:/Compare your file schemas/})).toHaveAttribute('href','/tools/schema-drift-comparator/');
 const instruments=page.locator('.instrument-rail');await instruments.focus();await page.keyboard.press('End');await expect(instruments.getByRole('link',{name:fileToolsExpected?'CSV to Excel Converter':'Catalog Quality Report',exact:true})).toBeFocused();await page.keyboard.press('Home');await expect(instruments.getByRole('link',{name:'CSV Inspector',exact:true})).toBeFocused();
 await expect(page.locator('.chapter-progress,.chapter-trace,.instrument-progress,.workflow-progress')).toHaveCount(0);await expect(page.locator('.chapter-nav')).toHaveCount(0);
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});await page.setViewportSize({width:360,height:800});await page.goto('/');await expect(page.locator('.comparison-instrument')).toHaveCSS('animation-name','none');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('V1.1 Studio policy, lineage, history and clear-all remain local',async({page})=>{
 const offOrigin:string[]=[],errors:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
 await page.getByLabel('Enable optional Catalog Intelligence').check();await page.locator('#guard summary').filter({hasText:/Advanced policy suite/}).press('Enter');await page.getByRole('button',{name:'Duplicate suite'}).press('Enter');const [suiteFile]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export suite',exact:true}).press('Enter')]);expect(JSON.parse(readFileSync((await suiteFile.path())!,'utf8')).schemaVersion).toBe(1);await page.locator('#guard').getByLabel('Limit (integer) / field / currency').fill('0');await page.locator('#guard').getByRole('button',{name:'Add run-scoped rule'}).press('Enter');await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();
 const suite=JSON.parse(await page.getByRole('textbox',{name:'Suite JSON (edit parameters, scopes, or remove rules)'}).inputValue());suite.rules=[];await page.getByRole('textbox',{name:'Suite JSON (edit parameters, scopes, or remove rules)'}).fill(JSON.stringify(suite));await page.getByRole('button',{name:'Apply suite revision'}).press('Enter');await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByText('Field lineage and policy results').press('Enter');await expect(page.getByRole('region',{name:'Changed field lineage'})).toBeVisible();
 await openStudioSettings(page);await page.getByLabel('Project name').fill('V11 synthetic');await page.getByLabel('I reviewed this exact run').check();expect(await page.evaluate(async()=>await indexedDB.databases())).toEqual([]);await page.getByText('Reviewed-run history (optional)').press('Enter');await expect(page.getByRole('button',{name:'Save reviewed summary'})).toBeDisabled();await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByRole('button',{name:'Save reviewed summary'}).press('Enter');await expect(page.getByText('1 / 20 records')).toBeVisible();await expect(page.getByRole('button',{name:'Save reviewed detail'})).toBeDisabled();await page.getByLabel('I also consent to saving changed-field evidence').check();await page.getByRole('button',{name:'Save reviewed detail'}).press('Enter');await expect(page.getByText('2 / 20 records')).toBeVisible();
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export this project history'}).press('Enter')]);expect(download.suggestedFilename()).toBe('catalog-history-NOT-FOR-IMPORT.json');const report=JSON.parse(readFileSync((await download.path())!,'utf8'));expect(report.records.find((r:{evidenceMode:string})=>r.evidenceMode==='SUMMARY')).not.toHaveProperty('details');expect(report.records.find((r:{evidenceMode:string})=>r.evidenceMode==='DETAIL').details).toHaveLength(1);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore config as draft'}).first().press('Enter');await expect(page.getByText('Settings restored.')).toBeVisible();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();
 await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByText('Reviewed-run history (optional)').press('Enter');await page.getByRole('button',{name:'List history'}).press('Enter');await expect(page.getByText('2 / 20 records')).toBeVisible();
 page.once('dialog',d=>d.accept());await openStudioSettings(page);await page.getByRole('button',{name:'Clear all local data'}).press('Enter');await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByText('Reviewed-run history (optional)').press('Enter');await page.getByRole('button',{name:'List history'}).press('Enter');await expect(page.getByText('0 / 20 records')).toBeVisible();await openStudioSettings(page);await page.getByLabel('Project name').fill('V11 synthetic');await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByLabel('I also consent to saving changed-field evidence').check();await page.getByLabel('Restore history bundle JSON').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(report))});await expect(page.getByText('History restored as historical evidence, never current approval.')).toBeVisible();await expect(page.getByText('2 / 20 records')).toBeVisible();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();await page.getByLabel('Restore history bundle JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...report,schemaVersion:2}))});await expect(page.getByText(/Invalid or oversized portable history/)).toBeVisible();await expect(page.getByText('2 / 20 records')).toBeVisible();expect(offOrigin).toEqual([]);expect(errors).toEqual([]);
});

test('V1.1 explicit matching, conflict batch and stale review',async({page})=>{
 const offOrigin:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});
 await page.goto('/studio/?controls=all');await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title,Brand,Model,Cost\nA,USB C Cable 2m,Acme,C2,20')});await expect(page.getByText('1 rows · 5 columns')).toBeVisible();await page.getByLabel('Supplier files').setInputFiles({name:'sup.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title,Brand,Model,Cost\nSUP,USB C Cable 2m,Acme,C2,23')});await expect(page.getByText('1 rows · 5 columns')).toHaveCount(2);await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Explainable identity suggestions').press('Enter');const fields=page.getByRole('region',{name:'Catalog Intelligence review'}).locator('fieldset');
 for(const field of ['title','brand','model'])for(let i=0;i<2;i++)await fields.nth(i).getByRole('combobox',{name:field,exact:true}).selectOption(field[0].toUpperCase()+field.slice(1));
 await page.getByRole('button',{name:'Find advisory candidates'}).press('Enter');await expect(page.getByText(/100 points/)).toBeVisible();const [suggestions]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download suggestion diagnostics'}).press('Enter')]);expect(readFileSync((await suggestions.path())!,'utf8')).toContain('SUP');await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByRole('radio').check();await expect(page.getByRole('button',{name:'Confirm this candidate & rerun'})).toBeDisabled();await page.getByLabel('I verified both product and variant identity.').check();await page.getByLabel('Verification reason').fill('Verified SKU and variant with synthetic fixture');await page.getByLabel('Separately save a verified crosswalk JSON').check();const [crosswalkDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Confirm this candidate & rerun'}).press('Enter')]);const verified=JSON.parse(readFileSync((await crosswalkDownload.path())!,'utf8'));expect(verified.crosswalk).toEqual({SUP:'A'});expect(verified.save).toBe(true);await expect(page.getByText(/Verified crosswalk applied/)).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.getByLabel('I reviewed this exact run').check();await page.getByLabel('Max increase').fill('1499');await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Release blocked or no changes')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByLabel('Max increase').fill('1500');await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByLabel('I reviewed this exact run').check();await page.getByRole('combobox',{name:'SKU / identifier',exact:true}).nth(1).selectOption('Title');await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toHaveCount(0);await expect(page.getByRole('button',{name:'Verified crosswalk (0)'})).toBeVisible();await page.getByRole('combobox',{name:'SKU / identifier',exact:true}).nth(1).selectOption('SKU');await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'new-base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title,Brand,Model,Cost\nA,USB C Cable 2m,Acme,C2,20')});await expect(page.getByText('1 rows · 5 columns')).toHaveCount(2);await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toHaveCount(0);expect(offOrigin).toEqual([]);
});

test('V1.1 six free intelligence tools, sample results, reports and 360px routes',async({page,request})=>{
 const bad:string[]=[],errors:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))bad.push(r.url())});page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const hrefs=['schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner','variant-relationship-inspector','catalog-quality-report'].map(id=>'/tools/'+id+'/');await expect(page.locator('.tool-card')).toHaveCount(directorySize);for(const href of hrefs)await expect(page.locator('.tool-card').filter({has:page.locator('h3')}).and(page.locator('[href='+JSON.stringify(href)+']')).first()).toBeVisible();const sitemap=await (await request.get('/sitemap.xml')).text();expect(sitemap.match(/<loc>/g)).toHaveLength(directorySize+5);
 for(const href of hrefs){await page.goto(href+'?controls=all');await expect(page.locator('main h1')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);const r=await request.get(href);expect(r.ok()).toBeTruthy();expect(await r.text()).toContain('canonical');expect(sitemap).toContain(href);
 await page.getByRole('button',{name:'Load example'}).press('Enter');await expect(page.getByText(/Synthetic example loaded/)).toBeVisible();await page.getByRole('button',{name:'Run analysis'}).press('Enter');await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth),href).toBeLessThanOrEqual(360);const [f]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download report'}).press('Enter')]);const report=JSON.parse(readFileSync((await f.path())!,'utf8'));expect(report.kind).toBe('DIAGNOSTIC_NOT_FOR_IMPORT');expect(report.rows.length).toBeGreaterThan(0);expect(report).not.toHaveProperty('download');}
 expect(bad).toEqual([]);expect(errors).toEqual([]);
});

test('V1.1 batch decisions and undo are revision-bound',async({page})=>{
 await page.goto('/studio/?controls=all');await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nA,20')});await expect(page.getByText('1 rows · 2 columns')).toBeVisible();await page.getByLabel('Supplier files').setInputFiles([{name:'s1.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost,Quantity\nA,22,10')},{name:'s2.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost,Quantity\nA,23,20')}]);await expect(page.getByText('1 rows · 3 columns')).toHaveCount(2);for(const check of await page.getByLabel('I verified this SKU uses the merchant namespace').all())await check.check();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Supplier conflict review and batch decisions').press('Enter');await page.getByRole('button',{name:'Show offer alternatives'}).press('Enter');await expect(page.getByRole('region',{name:'Supplier alternatives'})).toBeVisible();await expect(page.getByRole('region',{name:'Supplier alternatives'}).locator('tbody tr')).toHaveCount(2);
 await page.getByRole('button',{name:'Preview exclude all clean unmatched'}).press('Enter');await expect(page.getByText(/Only eligible conflicts or clean unmatched rows may be batch reviewed/)).toBeVisible();await expect(page.getByRole('button',{name:'Apply batch decision'})).toHaveCount(0);await page.getByRole('button',{name:'Preview keep all unresolved conflicts'}).press('Enter');await expect(page.getByText('1 eligible variants to keep.')).toBeVisible();await expect(page.getByRole('button',{name:'Apply batch decision'})).toBeDisabled();await page.getByLabel('Batch reason').fill('Keep verified baseline');await page.getByLabel('Confirm exactly 1 entries').check();await page.getByRole('button',{name:'Apply batch decision'}).press('Enter');await expect(page.getByText('Batch decision recorded.')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Release blocked or no changes')).toBeVisible();await page.getByText('Supplier conflict review and batch decisions').press('Enter');await page.getByRole('button',{name:'Undo last batch (new revision)'}).press('Enter');await expect(page.getByText('Undo created a new revision.')).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Select a supplier offer or keep baseline')).toBeVisible();
});

test('V1.1 two-tab clear invalidates approval and discloses blocked deletion',async({page})=>{
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await openStudioSettings(page);await page.getByLabel('Project name').fill('Two tabs');await page.getByLabel('I reviewed this exact run').check();await page.getByText('Reviewed-run history (optional)').click();await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByRole('button',{name:'Save reviewed summary'}).click();await expect(page.getByText('1 / 20 records')).toBeVisible();
 const tab=await page.context().newPage();await tab.goto('/studio/?controls=all');await tab.getByRole('button',{name:'Load synthetic demo'}).click();await expect(tab.getByText('2 rows · 8 columns')).toBeVisible();await tab.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(tab.getByText('Eligible for fresh review')).toBeVisible();await tab.getByLabel('I reviewed this exact run').check();await tab.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('catalog-engineering-v1.1-history',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});(window as unknown as {heldDB:IDBDatabase}).heldDB=db});
 page.once('dialog',d=>d.accept());await openStudioSettings(page);await page.getByRole('button',{name:'Clear all local data'}).click();await expect(page.getByText(/Local deletion incomplete/)).toBeVisible();await expect(tab.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();await expect(tab.getByLabel('I reviewed this exact run')).toHaveCount(0);
 await tab.evaluate(()=>{(window as unknown as {heldDB:IDBDatabase}).heldDB.close()});page.once('dialog',d=>d.accept());await openStudioSettings(page);await page.getByRole('button',{name:'Clear all local data'}).click();await expect.poll(()=>page.evaluate(async()=>!(await indexedDB.databases()).some(d=>d.name==='catalog-engineering-v1.1-history'))).toBe(true);
});

test('V1.1 hostile strings stay text and cancellation prevents stale output',async({page})=>{
 const requests:string[]=[],errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:')||r.url().includes('PRIVATE_MARKER'))requests.push(r.url())});
 await page.setViewportSize({width:360,height:800});await page.goto('/tools/catalog-quality-report/?controls=all');await page.getByLabel('First file').setInputFiles({name:'PRIVATE_MARKER.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,<img src=x onerror=alert(1)>\n001,<script>PRIVATE_MARKER</script>')});await expect(page.getByText('First file: 1 records · 2 columns')).toBeVisible();await page.getByRole('combobox',{name:'First SKU (optional)'}).selectOption('SKU');await page.getByRole('checkbox',{name:'<img src=x onerror=alert(1)>'}).check();await page.getByRole('button',{name:'Run analysis'}).click();await expect(page.getByText('Required <img src=x onerror=alert(1)>')).toBeVisible();expect(await page.locator('main img').count()).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole('button',{name:'Clear files'}).click();const big='SKU,Description\n'+Array.from({length:25000},(_,i)=>String(i)+','+'X'.repeat(300)).join('\n');await page.getByLabel('First file').setInputFiles({name:'large.csv',mimeType:'text/csv',buffer:Buffer.from(big)});const cancel=page.getByRole('button',{name:'Cancel processing'});const start=Date.now();await cancel.click({timeout:3000});await expect(page.getByText('Canceled; nothing applied.')).toBeVisible();expect(Date.now()-start).toBeLessThan(1000);await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();await expect(page.getByRole('button',{name:'Download report'})).toHaveCount(0);expect(requests).toEqual([]);expect(errors).toEqual([]);
});

test('V1.1 acceptance profile lifecycle, denied storage and portable backup',async({page})=>{
 const offOrigin:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await openStudioSettings(page);await page.getByLabel('Project name').fill('Project A');await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByRole('button',{name:'Project A',exact:true})).toBeVisible();await openStudioSettings(page);await page.getByLabel('Project name').fill('Project B');await page.getByLabel('Max increase').fill('2000');await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByRole('button',{name:'Project B',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Project A',exact:true}).click();await expect(page.getByLabel('Max increase')).toHaveValue('1500');await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();const [f]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Back up settings'}).click()]);const profile=JSON.parse(readFileSync((await f.path())!,'utf8'));expect(profile.project).toBe('Project A');expect(profile.sources).toHaveLength(2);expect(profile).not.toHaveProperty('approval');expect(JSON.stringify(profile)).not.toContain('A001');
 await page.getByLabel('Restore settings JSON').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...profile,schemaVersion:2}))});await expect(page.getByText('Invalid or unsupported profile schema')).toBeVisible();await openStudioSettings(page);await page.getByRole('button',{name:'List saved projects'}).click();await expect(page.getByRole('button',{name:'Project A',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Project B',exact:true})).toBeVisible();await page.getByRole('button',{name:'Project A',exact:true}).locator('..').getByRole('button',{name:'Delete',exact:true}).click();await expect(page.getByRole('button',{name:'Project A',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Project B',exact:true})).toBeVisible();
 await page.getByLabel('Restore settings JSON').setInputFiles({name:'settings.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(profile))});await expect(page.getByText('Settings restored.')).toBeVisible();await expect(page.getByLabel('Project name')).toHaveValue('Project A');await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();let confirmation='';page.once('dialog',d=>{confirmation=d.message();void d.accept()});await page.getByLabel('Supplier files').setInputFiles({name:'new-supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,GTIN,Cost,Quantity\nA001,4006381333931,23,12')});await expect(page.getByText('1 rows · 4 columns')).toBeVisible();expect(confirmation).toContain('Verify supplier identity again');await expect(page.getByLabel('I verified this SKU uses the merchant namespace')).not.toBeChecked();
 await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await openStudioSettings(page);await page.getByLabel('Project name').fill('Denied storage');await page.evaluate(()=>{indexedDB.open=()=>{throw new DOMException('Synthetic quota denial','QuotaExceededError')}});await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByText(/Local storage unavailable/)).toBeVisible();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByLabel('I reviewed this exact run').check();const [staging]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download generic staging CSV'}).click()]);expect(staging.suggestedFilename()).toBe('STAGING-NOT-FOR-SHOPIFY.csv');expect(offOrigin).toEqual([]);
});

test('V1.1 acceptance actual V1 artifact same-origin profile upgrade and rollback',async({page})=>{
 const path=process.env.CATALOG_V1_STATIC;test.skip(!path,'Set CATALOG_V1_STATIC to the retained V1 baseline artifact');const root=resolve(path!);
 let version='v1';await page.route('http://127.0.0.1:4173/**',async route=>{if(version!=='v1')return route.continue();const url=new URL(route.request().url());let local=resolve(root,'.'+decodeURIComponent(url.pathname));if(!local.startsWith(root+sep)&&local!==root)return route.abort();if(existsSync(local)&&statSync(local).isDirectory())local=resolve(local,'index.html');if(!existsSync(local))return route.fulfill({status:404,body:'Not found'});await route.fulfill({path:local})});
 await page.goto('/studio/?controls=all');await openStudioSettings(page);await expect(page.getByRole('heading',{name:'Local projects'})).toBeVisible();await expect(page.getByLabel('Enable optional Catalog Intelligence')).toHaveCount(0);await openStudioSettings(page);await page.getByLabel('Project name').fill('V1 portable rollback');await page.getByLabel('Max increase').fill('1800');await page.getByRole('button',{name:'Save settings on device'}).click();await expect(page.getByRole('button',{name:'V1 portable rollback',exact:true})).toBeVisible();
 version='v11';await page.reload();await expect(page.getByLabel('Enable optional Catalog Intelligence')).toBeVisible();await openStudioSettings(page);await page.getByRole('button',{name:'List saved projects'}).click();await page.getByRole('button',{name:'V1 portable rollback',exact:true}).click();await expect(page.getByLabel('Max increase')).toHaveValue('1800');await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();await page.getByLabel('Max increase').fill('1900');await page.getByRole('button',{name:'Save settings on device'}).click();await expect.poll(()=>page.evaluate(()=>new Promise<string>((resolve,reject)=>{const req=indexedDB.open('catalog-engineering-v1',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('profiles','readonly'),get=tx.objectStore('profiles').get('V1 portable rollback');get.onsuccess=()=>resolve(get.result?.threshold);tx.oncomplete=()=>db.close();get.onerror=()=>reject(get.error)}}))).toBe('1900');
 version='v1';await page.reload();await expect(page.getByLabel('Enable optional Catalog Intelligence')).toHaveCount(0);await openStudioSettings(page);await page.getByRole('button',{name:'List saved projects'}).click();await page.getByRole('button',{name:'V1 portable rollback',exact:true}).click();await expect(page.getByLabel('Max increase')).toHaveValue('1900');await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();
});

test('V1.1 acceptance schema profile revision download and restore invalidates approval',async({page})=>{
 const outside:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))outside.push(r.url())});
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();await page.getByLabel('Enable optional Catalog Intelligence').check();await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();await page.getByLabel('I reviewed this exact run').check();await page.getByText('Schema and variant diagnostics').press('Enter');await page.getByLabel('Declared supplier identity').fill('Supplier A');await page.getByLabel('Declared cost unit').fill('each');await page.getByRole('button',{name:'Create schema descriptor'}).press('Enter');const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download schema descriptor (counts only)'}).press('Enter')]);const descriptor=JSON.parse(readFileSync((await file.path())!,'utf8'));expect(descriptor.revision).toBe(1);expect(descriptor).not.toHaveProperty('rows');
 await page.getByLabel('Compare prior descriptor JSON').setInputFiles({name:'prior.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...descriptor,revision:7}))});await expect(page.getByRole('region',{name:'Schema drift'})).toBeVisible();await page.getByLabel('Also download the new schema profile revision').check();const [revision]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Confirm reviewed drift / require new review'}).press('Enter')]);const saved=JSON.parse(readFileSync((await revision.path())!,'utf8'));expect(saved.revision).toBe(8);await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toHaveCount(0);
 await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toBeDisabled();await page.getByText('Schema and variant diagnostics').press('Enter');await page.getByLabel('Declared supplier identity').fill('Supplier A');await page.getByLabel('Declared cost unit').fill('each');await page.getByRole('button',{name:'Create schema descriptor'}).press('Enter');await page.getByLabel('Compare prior descriptor JSON').setInputFiles({name:'saved.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});await expect(page.getByRole('cell',{name:'UNCHANGED',exact:true})).toBeVisible();await page.getByRole('button',{name:'Inspect baseline variant relationships'}).press('Enter');const [variant]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download variant report'}).press('Enter')]);expect(JSON.parse(readFileSync((await variant.path())!,'utf8'))).toBeTruthy();expect(outside).toEqual([]);
});

test('V1.1 acceptance virtualized report windows and keyboard paging',async({page})=>{
 await page.goto('/tools/variant-relationship-inspector/?controls=all');await page.getByLabel('First file').setInputFiles({name:'variants.csv',mimeType:'text/csv',buffer:Buffer.from('Handle,Title,Option1 Name,Option1 Value\n'+Array.from({length:125},()=> 'a,A,Size,M').join('\n'))});await expect(page.getByText('First file: 125 records · 4 columns')).toBeVisible();await page.getByRole('button',{name:'Run analysis'}).click();const region=page.locator('.intelligence-virtual-report');await expect(region).toBeVisible();expect(await region.locator('tbody .report-window-row').count()).toBeLessThanOrEqual(12);await expect(region.getByRole('button',{name:'View row 1',exact:true})).toBeVisible();await region.getByRole('button',{name:'View row 1',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('region',{name:'Report row 1'})).toBeVisible();await page.getByRole('button',{name:'Close row evidence'}).click();
 await region.evaluate(el=>{el.scrollTop=2000});await expect(region.getByRole('button',{name:'View row 1',exact:true})).toHaveCount(0);expect(await region.locator('tbody .report-window-row').count()).toBeLessThanOrEqual(12);await page.getByRole('button',{name:'Next',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByText('51–100 of 124')).toBeVisible();await expect(region.getByRole('button',{name:'View row 51',exact:true})).toBeVisible();await page.getByRole('button',{name:'Previous',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByText('1–50 of 124')).toBeVisible();
});

test('V1.1 acceptance 100k Studio rows are bounded and report is diagnostic',async({page})=>{
 test.setTimeout(60000);const outside:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))outside.push(r.url())});await page.goto('/studio/?controls=all');
 const source=(supplier:boolean)=>'SKU,Cost\n'+Array.from({length:50000},(_,i)=>'ID'+i+','+(supplier&&i===0?'21':'20')).join('\n');
 await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'baseline-50k.csv',mimeType:'text/csv',buffer:Buffer.from(source(false))});await expect(page.getByText('50000 rows · 2 columns')).toHaveCount(1,{timeout:15000});await page.getByLabel('Supplier files').setInputFiles({name:'sup-50k.csv',mimeType:'text/csv',buffer:Buffer.from(source(true))});await expect(page.getByText('50000 rows · 2 columns')).toHaveCount(2,{timeout:15000});await page.getByLabel('I verified this SKU uses the merchant namespace').check();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible({timeout:20000});expect(await page.locator('#review tbody tr').count()).toBeLessThanOrEqual(100);await page.getByRole('button',{name:'Next',exact:true}).focus();await page.keyboard.press('Enter');expect(await page.locator('#review tbody tr').count()).toBeLessThanOrEqual(100);await expect(page.locator('#review').getByText('ID100',{exact:true})).toBeVisible();
 await page.getByLabel('Max increase').fill('0');await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Release blocked or no changes')).toBeVisible({timeout:20000});const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download diagnostic report'}).click()]);expect(d.suggestedFilename()).toMatch(/diagnostic/);const report=JSON.parse(readFileSync((await d.path())!,'utf8'));expect(report.schemaVersion).toBe(1);expect(report.canExport).toBe(false);expect(report.counts).toEqual({total:50000,ready:0,unchanged:49999,conflict:0,blocked:1});expect(outside).toEqual([]);
});

test('V1.1 acceptance legacy tool actionable error retry and keyboard accessibility smoke',async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.goto('/tools/duplicate-sku-finder/?controls=all');await page.getByLabel('First file').setInputFiles({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\n001')});await expect(page.getByText(/RAGGED: Record 2/)).toBeVisible();await page.getByLabel('First file').setInputFiles({name:'valid.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\n001,A\n001,B')});await expect(page.getByText(/2 records, 2 columns/)).toBeVisible();await page.getByLabel('First identity column').selectOption('SKU');await page.getByRole('button',{name:'Run analysis'}).focus();await page.keyboard.press('Enter');await expect(page.getByText('1 duplicate or blank groups')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('unified discovery: all enabled checkpoint entries, categories, searchable previews and gallery links',async({page})=>{
 const cases=[
  ['schema-drift-comparator','Schema Drift Comparator','Catalog comparison'],
  ['product-identity-inspector','Product Identity Inspector','Identity & variants'],
  ['supplier-conflict-analyzer','Supplier Conflict Analyzer','Supplier costs & risk'],
  ['cost-change-risk-scanner','Cost Change Risk Scanner','Supplier costs & risk'],
  ['variant-relationship-inspector','Variant Relationship Inspector','Identity & variants'],
  ['catalog-quality-report','Catalog Quality Report','Data quality']
 ];
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:360,height:800});await page.goto('/');
 const ring=page.locator('#instruments');
 await expect(ring.locator('.instrument-card')).toHaveCount(directorySize);
 await expect(ring.getByRole('button')).toHaveCount(0);
 for(const [id,title] of cases){
  const link=ring.getByRole('link',{name:title,exact:true});
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href','/tools/'+id+'/');
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await ring.getByRole('link',{name:new RegExp('View all '+directorySize+' tools')}).click();await page.getByRole('button',{name:'Illustrated gallery',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 const releaseGroup:Record<string,string>={
  'Catalog comparison':'Compare & investigate',
  'Supplier costs & risk':'Compare & investigate',
  'Identity & variants':'Identity & relationships',
  'Data quality':'Quality & reporting'
 };
 for(const [id,title,category] of cases){
  await page.getByRole('button',{name:fileToolsExpected?releaseGroup[category]:category,exact:true}).click();
  await page.getByRole('searchbox').fill(title);
  await expect(page.getByRole('status')).toHaveText('1 of '+directorySize+' tools');
  const card=page.locator('.tool-card[href="/tools/'+id+'/"]');
  await expect(card).toBeVisible();
  await page.getByRole('button',{name:'Preview '+title}).click();
  await expect(page.locator('.inline-preview').getByRole('heading',{name:title})).toBeVisible();
   await expect(card.locator('.tool-cover svg')).toBeVisible();
  await expect(card.locator('.tool-cover svg').locator('path,rect,circle,g').first()).toBeAttached();
  await page.getByRole('button',{name:'Clear filters'}).click();
 }
 await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 await expect(page.locator('.intelligence-directory')).toHaveCount(0);
});

test('paper ink identity: desktop color preference parity, original covers and native type',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 const appearances=[];
 for(const colorScheme of ['light','dark'] as const){
  await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.signature-hero')).toBeVisible();
  await expect(page.locator('.signature-wave')).toBeVisible();
  const appearance=await page.evaluate(()=>{
   const root=getComputedStyle(document.documentElement),hero=getComputedStyle(document.querySelector('.signature-hero')!),title=getComputedStyle(document.querySelector('h1')!);
   return {page:root.getPropertyValue('--bg').trim(),navy:hero.backgroundColor,heading:title.fontFamily,scheme:root.colorScheme,font:document.fonts.check('650 72px Catalog Grotesk'),width:document.documentElement.scrollWidth};
  });
  expect(appearance.font).toBe(true);
  expect(appearance.heading).toContain('Catalog Grotesk');
  expect(appearance.navy).toBe('rgb(19, 41, 76)');
  expect(appearance.width).toBeLessThanOrEqual(1920);
  appearances.push(appearance);
  await page.screenshot({path:'artifacts/premium-motion/editorial-'+colorScheme+'.png'});
 }
 expect(appearances[0]).toEqual(appearances[1]);
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.tool-cover')).toHaveCount(directorySize);
 await page.goto('/studio/?controls=all');
 await expect(page.locator('.related-tools a')).toHaveCount(6);
});

test('scroll-driven instruments: normal page scroll pins, traverses and reverses all enabled links',async({page})=>{
 await page.setViewportSize({width:1920,height:1080});
 await page.goto('/');const gallery=page.locator('#instruments'),rail=gallery.locator('.instrument-rail'),cards=rail.locator('.instrument-card'),track=gallery.locator('.instrument-track'),panel=track.locator('.instrument-panel');
 await expect(track).toHaveAttribute('data-pinned','true');
 await expect(cards).toHaveCount(directorySize);await expect(gallery.getByRole('button')).toHaveCount(0);
 await expect(gallery.getByRole('combobox')).toHaveCount(0);
 expect(new Set(await cards.evaluateAll(es=>es.map(e=>e.getAttribute('href')))).size).toBe(directorySize);
 const scroll=()=>rail.evaluate(e=>e.scrollLeft);const max=()=>rail.evaluate(e=>e.scrollWidth-e.clientWidth);
 const geometry=()=>track.evaluate(e=>({start:scrollY+e.getBoundingClientRect().top-parseFloat((e as HTMLElement).style.getPropertyValue('--pin-top')),travel:e.clientHeight-e.querySelector('.instrument-panel')!.clientHeight}));
 const {start,travel}=await geometry();await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start+2);
 await expect.poll(scroll).toBeLessThan(15);
 const pinnedY=(await panel.boundingBox())!.y;
 // Pointer is deliberately OUTSIDE the gallery: vertical document scrolling alone drives it.
 await page.mouse.move(15,550);await page.mouse.wheel(0,600);
 await expect.poll(scroll).toBeGreaterThan(300);expect(Math.abs((await panel.boundingBox())!.y-pinnedY)).toBeLessThan(3);
 const forward=await scroll();await page.mouse.wheel(0,-300);await expect.poll(scroll).toBeLessThan(forward-100);
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start+travel);
 await expect.poll(scroll).toBeGreaterThan((await max())-10);
 await expect(gallery.locator('.instrument-progress')).toHaveCount(0);
 await page.mouse.wheel(0,500);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(start+travel+50);
 expect((await panel.boundingBox())!.y).toBeLessThan(pinnedY-10);
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),start+2);await expect.poll(scroll).toBeLessThan(15);
 const first=(await cards.first().boundingBox())!;await page.mouse.move(first.x+first.width*.8,first.y+first.height*.5);await page.mouse.down();await page.mouse.move(first.x+first.width*.2,first.y+first.height*.5,{steps:6});await page.mouse.up();
 await expect.poll(scroll).toBeGreaterThan(100);await expect(page).toHaveURL(/\/$/);
 await rail.focus();await page.keyboard.press('End');await expect(cards.last()).toBeFocused();await expect.poll(scroll).toBeGreaterThan((await max())-10);
 await rail.focus();await page.keyboard.press('Home');await expect(cards.first()).toBeFocused();await expect.poll(scroll).toBeLessThan(15);
 await page.keyboard.press('ArrowRight');await expect(cards.nth(1)).toBeFocused();
 for(const width of [1920,1280,768,390,360]){
  await page.setViewportSize({width,height:900});
  await expect(track).toHaveAttribute('data-pinned','true');
  await expect.poll(()=>track.evaluate(e=>Math.abs(e.clientHeight-e.querySelector('.instrument-panel')!.clientHeight-Math.ceil(Math.min((e.querySelector('.instrument-rail')!.scrollWidth-e.querySelector('.instrument-rail')!.clientWidth)*.38,innerHeight*2.15))))).toBeLessThan(2);
  const g=await geometry();await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),g.start+g.travel*.5);
  await expect.poll(async()=>Math.abs(await scroll()/(await max())-.5)).toBeLessThan(.03);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  expect(await cards.evaluateAll(es=>es.every(e=>e.scrollHeight<=e.clientHeight+2&&e.scrollWidth<=e.clientWidth+2))).toBe(true);
 }
 await page.setViewportSize({width:390,height:330});await expect(track).not.toHaveAttribute('data-pinned','true');
 await page.setViewportSize({width:390,height:844});await expect(track).toHaveAttribute('data-pinned','true');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(track).not.toHaveAttribute('data-pinned','true');
 await rail.focus();await page.keyboard.press('End');await expect(cards.last()).toBeFocused();await expect.poll(scroll).toBeGreaterThan((await max())-10);
 await cards.last().click();await expect(page).toHaveURL(fileToolsExpected?/csv-to-excel\/$/:/catalog-quality-report\/$/);
});

test('scroll-led specimen and comparison: native scroll, mid-turn, reverse, manual control and responsive fallbacks',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const specimen=page.locator('.specimen'),comparison=page.locator('.cost-comparison'),slider=comparison.getByRole('slider');
 const specimenTrack=page.locator('.specimen-sequence'),compareTrack=page.locator('.comparison-sequence');
 const locate=async(track:import('@playwright/test').Locator)=>track.evaluate(e=>{const art=e.querySelector('.specimen-stage,.comparison-window')!;const r=art.getBoundingClientRect();const travel=Math.min(e.classList.contains('specimen-sequence')?340:380,innerHeight*.55);return {start:scrollY+r.top+r.height/2-innerHeight*.68-travel/2,travel}});
 const progress=(scene:import('@playwright/test').Locator)=>scene.evaluate(e=>Number(e.getAttribute('data-scene-progress')));
 const go=async(y:number)=>page.evaluate(top=>scrollTo({top,behavior:'instant'}),y);
 await expect(specimenTrack).not.toHaveAttribute('data-pinned','true');await expect(compareTrack).not.toHaveAttribute('data-pinned','true');await expect(specimen).not.toHaveCSS('position','sticky');await expect(comparison).not.toHaveCSS('position','sticky');
 await expect(page.locator('.demo-caption,.specimen-trackline,.specimen-ruler,.compare-scan-ruler,.comparison-range-label,.comparison-stops,.instrument-progress,.chapter-progress,.workflow-progress,.chapter-trace')).toHaveCount(0);
 await expect(comparison.locator('button,input[type=range]')).toHaveCount(0);await expect(specimen.locator('button')).toHaveCount(0);
 expect(await page.locator('.top').evaluate(e=>getComputedStyle(e,'::after').content)).toBe('none');
 let g=await locate(specimenTrack);await go(g.start);await expect.poll(()=>progress(specimen)).toBeLessThan(3);
 const y=(await specimen.boundingBox())!.y;
 await page.mouse.move(10,450);await page.mouse.wheel(0,170);await expect.poll(()=>progress(specimen)).toBeGreaterThan(40);
 expect((await specimen.boundingBox())!.y).toBeLessThan(y-100);
 expect(await specimen.locator('.specimen-rotor').evaluate(e=>getComputedStyle(e).transform)).not.toBe('none');
 await go(g.start+g.travel);await expect.poll(()=>progress(specimen)).toBeGreaterThan(97);await expect(specimen.locator('.specimen-status')).toHaveText('Proposed: 23.00 USD');
 await go(g.start+g.travel*.15);await expect.poll(()=>progress(specimen)).toBeLessThan(18);await expect(specimen.locator('.specimen-status')).toHaveText('Baseline: 20.00 USD');
 await specimen.getByRole('button',{name:'Show proposed cost'}).click();await expect(specimen).toHaveAttribute('data-scene-mode','manual');await go(g.start+g.travel*.25);await expect(specimen.locator('.specimen-status')).toHaveText('Proposed: 23.00 USD');
 g=await locate(compareTrack);await go(g.start);await expect.poll(()=>progress(comparison)).toBeLessThan(3);
 await go(g.start+g.travel*.5);await expect.poll(()=>progress(comparison)).toBeGreaterThan(45);await expect.poll(()=>progress(comparison)).toBeLessThan(55);
 await go(g.start+g.travel);await expect(slider).toHaveAttribute('aria-valuenow','100');await go(g.start+g.travel*.2);await expect.poll(()=>progress(comparison)).toBeLessThan(23);
 await slider.click({position:{x:(await slider.boundingBox())!.width*.5,y:(await slider.boundingBox())!.height*.5}});await go(g.start+g.travel*.8);await expect(slider).toHaveAttribute('aria-valuenow','50');await expect(comparison).toHaveAttribute('data-scene-mode','manual');
 await expect(comparison.locator('.schema-removed')).toContainText('GTIN');await expect(comparison.locator('.schema-added')).toContainText('Currency');await expect(comparison.getByRole('link',{name:/Compare your file schemas/})).toHaveAttribute('href','/tools/schema-drift-comparator/');
 // Leave and re-enter: the native scroll timeline re-arms.
 await go(0);await page.waitForTimeout(100);g=await locate(compareTrack);await go(g.start+g.travel*.8);await expect.poll(()=>progress(comparison)).toBeGreaterThan(75);
 for(const width of [1920,1280,768,390,360]){
  await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await expect(specimen.locator('.specimen-stage')).toBeVisible();await expect(comparison.locator('.comparison-window')).toBeVisible();
 }
 // A vertical finger swipe over the mask is page navigation, not manual comparison input.
 await page.setViewportSize({width:390,height:844});await go(0);await page.waitForTimeout(100);
 const mask=comparison.locator('.comparison-window');g=await locate(compareTrack);await go(g.start+g.travel*.25);await expect(comparison).toHaveAttribute('data-scene-mode','scroll');
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const touchSwipe=async(x:number,y:number,dx:number,dy:number)=>{
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/8,y:y+dy*i/8}]});await page.waitForTimeout(28);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 };
 let rect=(await mask.boundingBox())!,beforeTouch=await progress(comparison);
 await touchSwipe(rect.x+rect.width*.5,rect.y+rect.height*.65,0,-120);
 await expect.poll(()=>progress(comparison)).toBeGreaterThan(beforeTouch+5);await expect(comparison).toHaveAttribute('data-scene-mode','scroll');
 await mask.scrollIntoViewIfNeeded();rect=(await mask.boundingBox())!;
 await touchSwipe(rect.x+rect.width*.25,rect.y+rect.height*.5,rect.width*.45,0);
 await expect(comparison).toHaveAttribute('data-scene-mode','manual');await expect(slider).toHaveAttribute('aria-valuenow','70');
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();
 await page.emulateMedia({reducedMotion:'reduce'});await expect(specimenTrack).not.toHaveAttribute('data-pinned','true');await expect(compareTrack).not.toHaveAttribute('data-pinned','true');
 await slider.focus();await page.keyboard.press('End');await expect(slider).toHaveAttribute('aria-valuenow','100');
 await expect(comparison.locator('.comparison-instrument')).toHaveCSS('animation-name','none');
});

test('global editorial field responds only to presentation coordinates, respects reduced motion and never intercepts controls',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');
 const field=page.locator('.editorial-field');await expect(field).toHaveAttribute('aria-hidden','true');
 const read=()=>field.evaluate(e=>({x:(e as HTMLElement).style.getPropertyValue('--field-x'),y:(e as HTMLElement).style.getPropertyValue('--field-y'),progress:(e as HTMLElement).style.getPropertyValue('--field-progress')}));
 const start=await read();await page.mouse.move(1200,260);await expect.poll(async()=> (await read()).x).not.toBe(start.x);
 await page.locator('#instruments').scrollIntoViewIfNeeded();
 await expect.poll(async()=> (await read()).progress).not.toBe(start.progress);
 expect(await field.evaluate(e=>getComputedStyle(e).pointerEvents)).toBe('none');
 await expect(page.locator('.safety-chapter')).toHaveCount(0);
 await expect(page.locator('footer').getByRole('link',{name:'Privacy & security'})).toBeVisible();
 for(const route of ['/tools/','/studio/','/security/','/help/','/tools/csv-inspector/']){
  await page.goto(route);await expect(field).toHaveCount(1);await expect(page.locator('main h1')).toBeVisible();
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.mouse.move(100,100);
 await expect.poll(async()=> (await read()).x).toBe('');
 await expect(field.locator('.field-drift')).toHaveCSS('transition-duration','0s');
});

test('responsive composition fits desktop aspect ratios, short screens and portrait without clipping',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [width,height] of [[1920,1080],[2560,1080],[1366,768],[1280,720],[1024,600],[768,1024],[390,844],[360,640],[844,390]]){
  await page.setViewportSize({width,height});await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  const geometry=await page.evaluate(()=>{
   const box=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect();
   const hero=box('.signature-hero'),title=box('.signature-primary .signature-type'),duplicate=box('.signature-secondary .signature-type'),quick=box('.quick-grid');
   return {viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,heroWidth:hero.width,heroLeft:hero.left,heroTop:hero.top,heroHeight:hero.height,titleLeft:title.left,titleRight:title.right,titleTop:title.top,titleBottom:title.bottom,duplicateLeft:duplicate.left,duplicateTop:duplicate.top,quickRight:quick.right};
  });
  expect(geometry.document,width+'px viewport').toBeLessThanOrEqual(width);
  expect(Math.abs(geometry.heroLeft)).toBeLessThan(1);expect(Math.abs(geometry.heroTop)).toBeLessThan(1);
  expect(Math.abs(geometry.heroWidth-geometry.viewport)).toBeLessThan(2);expect(Math.abs(geometry.heroHeight-height)).toBeLessThan(2);
  expect(geometry.titleLeft).toBeGreaterThanOrEqual(0);expect(geometry.titleRight).toBeLessThanOrEqual(width);
  expect(geometry.titleTop).toBeGreaterThanOrEqual(0);expect(geometry.titleBottom).toBeLessThanOrEqual(height);
  expect(Math.abs(geometry.titleLeft-geometry.duplicateLeft)).toBeLessThan(1);expect(Math.abs(geometry.titleTop-geometry.duplicateTop)).toBeLessThan(1);
  expect(geometry.quickRight).toBeLessThanOrEqual(width);
  await expect(page.locator('main h1')).toBeVisible();
 }
});

test('crafted instruments share artwork, alternate demonstrations, and preserve motion accessibility',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await expect(page.locator('.quick-grid .tool-glyph')).toHaveCount(4);
 await expect(page.locator('.quick-grid .tool-glyph svg')).toHaveCount(4);
 await expect(page.locator('.workflow-row .workflow-photo')).toHaveCount(10);
 expect(new Set(await page.locator('.workflow-photo').evaluateAll(es=>es.map(e=>e.getAttribute('src')))).size).toBe(10);
 await page.locator('.workflow-stage').focus();await page.locator('.workflow-stage').press('Home');await page.locator('.workflow-stage').press('ArrowRight');await page.locator('.workflow-stage').press('ArrowRight');
 await expect(page.locator('.workflow-row[data-current=true] .workflow-label')).toHaveText('Compare');
 await expect.poll(()=>page.locator('.workflow-row:not([data-current=true]) .workflow-band').evaluateAll(nodes=>nodes.every(n=>Number(getComputedStyle(n).opacity)<.03))).toBe(true);
 const alternates=await page.evaluate(()=>{
  const rect=(s:string)=>document.querySelector(s)!.getBoundingClientRect();
  return rect('.specimen-stage').left>rect('.specimen h3').left&&rect('.comparison-instrument').left<rect('.cost-intro').left;
 });expect(alternates).toBe(true);
 const diagram=await page.locator('.quick-grid [data-glyph=csv-inspector] svg').evaluate(e=>e.innerHTML);
 expect(await page.locator('.instrument-rail [data-cover=csv-inspector] svg').evaluate(e=>e.innerHTML)).toBe(diagram);
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.directory-cards .tool-cover')).toHaveCount(directorySize);
 expect(await page.locator('.directory-cards [data-cover=csv-inspector] svg').evaluate(e=>e.innerHTML)).toBe(diagram);
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:360,height:800});await page.goto('/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(await page.locator('.quick-card').first().evaluate(e=>getComputedStyle(e).transitionDuration)).toBe('0s');
 const mobile=await page.evaluate(()=>document.querySelector('.comparison-instrument')!.getBoundingClientRect().top>document.querySelector('.cost-intro')!.getBoundingClientRect().top);expect(mobile).toBe(true);
});

test('instrument artwork has task-specific motion in directory and homepage card contexts',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const index=page.locator('.directory-cards .tool-card').filter({hasText:'Barcode Validator'});
 await index.hover();
 await expect(index.locator('.diagram-scan')).toHaveCSS('animation-name','instrument-scan');
 expect(new Set(await page.locator('.directory-cards .diagram-object').evaluateAll(es=>es.map(e=>e.innerHTML))).size).toBe(directorySize);
 const gallery=page.locator('.directory-cards .tool-card').filter({hasText:'Supplier Price Comparator'});
 await gallery.hover();
 await expect(gallery.locator('.diagram-bar').first()).toHaveCSS('animation-name','instrument-grow');
 await page.goto('/');
 const checkpoint=page.locator('.instrument-card').filter({hasText:'CSV Inspector'});
 await checkpoint.focus();
 await expect(checkpoint.locator('.diagram-paper')).toBeVisible();
 expect(await checkpoint.locator('.instrument-card-arrow').evaluate(e=>getComputedStyle(e,'::before').content)).not.toBe('none');
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(checkpoint.locator('.diagram-object')).toHaveCSS('transition-duration','0s');
});

test('homepage tracks are viewport-full-bleed and chromatic field spans every viewport at all scroll stops',async({page})=>{
 for(const [width,height] of [[390,844],[1440,900],[1920,900],[2133,1012],[2560,1080]]){
  await page.setViewportSize({width,height});await page.goto('/');
  const rail=page.locator('.instrument-rail'),stage=page.locator('.quick-flight-stage'),field=page.locator('.editorial-field');
  await expect(field).toHaveAttribute('data-field-driver','native');
  const full=async(e:typeof rail)=>{const r=(await e.boundingBox())!;expect(Math.abs(r.x)).toBeLessThan(1);expect(Math.abs(r.width-width)).toBeLessThan(2)};
  await full(rail);if(width>=900){await expect(page.locator('.quick-start')).toHaveAttribute('data-flight','active');await full(stage)}
  await expect(field.locator('.field-glow')).toHaveCSS('background-image',/chromatic-field\.webp/);
  await expect(field.locator('.field-fold')).toHaveCSS('background-image',/chromatic-veil\.webp/);
  const poses:string[]=[];
  for(const fraction of [.18,.38,.60,.82,1]){
   await page.evaluate(f=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f),fraction);
   await expect.poll(()=>field.evaluate((e,f)=>Math.abs(Number((e as HTMLElement).style.getPropertyValue('--field-progress'))-f),fraction)).toBeLessThan(.01);
   await page.waitForTimeout(80);
   const state=await field.evaluate(e=>({pose:getComputedStyle(e.querySelector('.field-motion')!).transform,cover:[...e.querySelectorAll('.field-glow,.field-fold')].every(el=>{const r=el.getBoundingClientRect();return r.left<=1&&r.right>=innerWidth-1&&r.top<=1&&r.bottom>=innerHeight-1})}));
   expect(state.cover).toBe(true);poses.push(state.pose);
  }
  expect(new Set(poses).size).toBe(5);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  await full(rail);
 }
});

test('editorial browsing avoids accidental selections without blocking tool data',async({page})=>{
 await page.goto('/');
 await expect(page.locator('.signature-type').first()).toHaveCSS('user-select','none');
 await expect(page.locator('.quick-card').first()).toHaveCSS('user-select','none');
 await expect(page.locator('.navigation-dock')).toHaveCSS('user-select','none');
 await page.goto('/tools/csv-inspector/?controls=all');
 const fields=page.locator('input,textarea,select');
 expect(await fields.count()).toBeGreaterThan(0);
 expect(await fields.evaluateAll(es=>es.every(e=>getComputedStyle(e).userSelect!=='none'))).toBe(true);
 await expect(page.locator('main')).not.toHaveCSS('user-select','none');
});

test('shared field uses a compositor timeline with a reversible finite fallback',async({page,browser})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const field=page.locator('.editorial-field'),motion=field.locator('.field-motion');
 await expect(field).toHaveAttribute('data-field-driver','native');
 await expect.poll(()=>motion.evaluate(e=>getComputedStyle(e).transform)).toMatch(/^matrix/);
 const initial=await motion.evaluate(e=>getComputedStyle(e).transform);
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight*.4));
 await expect.poll(()=>motion.evaluate(e=>getComputedStyle(e).transform)).not.toBe(initial);
 expect(await motion.evaluate(e=>(e as HTMLElement).style.transform)).toBe('');
 await page.evaluate(()=>scrollTo(0,0));
 await expect.poll(()=>motion.evaluate(e=>getComputedStyle(e).transform)).toBe(initial);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>motion.evaluate(e=>{const t=getComputedStyle(e).transform;return (t==='none'||new DOMMatrixReadOnly(t).isIdentity)&&e.getAnimations().length===0})).toBe(true);
 const older=await browser.newContext({viewport:{width:390,height:844}});
 await older.addInitScript(()=>Object.defineProperty(window,'ScrollTimeline',{value:undefined,configurable:true}));
 const p=await older.newPage();await p.goto('/');
 const fallback=p.locator('.editorial-field');await expect(fallback).toHaveAttribute('data-field-driver','fallback');
 const surface=fallback.locator('.field-motion');await expect.poll(()=>surface.evaluate(e=>(e as HTMLElement).style.transform)).not.toBe('');
 const rest=await surface.evaluate(e=>getComputedStyle(e).transform);
 await p.evaluate(()=>scrollTo(0,1000));
 await expect.poll(()=>surface.evaluate(e=>getComputedStyle(e).transform)).not.toBe(rest);
 await p.evaluate(()=>scrollTo(0,0));await expect.poll(()=>surface.evaluate(e=>getComputedStyle(e).transform)).toBe(rest);
 await older.close();
});

test('paper palette is exact and the composited tidal background moves reversibly',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const colors=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement);return ['paper','black','breezy','gold','blue'].map(k=>s.getPropertyValue('--palette-'+k).trim())});
 expect(colors).toEqual(['#f7f5ef','#20201d','#b8e1bd','#e4ee73','#514381']);
 await expect(page.locator('.tidal-surface [data-fold]')).toHaveCount(1);
 const field=page.locator('.editorial-field'),tide=page.locator('.field-fold');
 await expect(field).toHaveCSS('background-color','rgb(247, 245, 239)');
 await expect(tide).toHaveCount(1);
 const read=()=>field.evaluate(e=>(e as HTMLElement).style.getPropertyValue('--field-progress'));
 await expect.poll(read).toBe('0.0000');
 const fold=field.locator('[data-fold]').first();const initialFold=await fold.evaluate(e=>getComputedStyle(e).backgroundImage);
 const layers=field.locator('.field-fold');await expect(layers).toHaveCount(1);
 const moving=field.locator('.field-motion');await expect(moving).toHaveCount(1);
 const transform=()=>moving.evaluate(e=>getComputedStyle(e).transform);
 const localFold=await layers.first().evaluate(e=>getComputedStyle(e).transform);
 const initialTransform=await transform();
 await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await expect.poll(read).toBe('1.0000');
 await expect.poll(transform).not.toBe(initialTransform);
 expect(await layers.first().evaluate(e=>getComputedStyle(e).transform)).toBe(localFold);
 expect(await fold.evaluate(e=>getComputedStyle(e).backgroundImage)).toBe(initialFold);
 await page.evaluate(()=>window.scrollTo(0,0));await expect.poll(read).toBe('0.0000');
 await expect.poll(transform).toBe(initialTransform);
 expect(await fold.evaluate(e=>getComputedStyle(e).backgroundImage)).toBe(initialFold);
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');await expect(page.locator('.tool-cover')).toHaveCount(directorySize);await expect(page.locator('.index-preview,.view-switch')).toHaveCount(0);
 await expect(page.locator('.top .button')).toHaveCount(0);
 await expect(page.locator('.top .logo')).toHaveCSS('background-color','rgb(36, 36, 33)');
 expect(new Set(await page.locator('.directory-cards .tool-cover').evaluateAll(es=>es.map(e=>getComputedStyle(e).backgroundColor))).size).toBe(5);
 await page.goto('/studio/?controls=all');await expect(field).toHaveCount(1);
 await expect(field).toHaveAttribute('data-field-driver','native');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(tide.first()).toHaveCSS('transition-duration','0s');
 await expect(layers.first()).toHaveCSS('transform','none');
 await expect.poll(()=>moving.evaluate(e=>{const t=getComputedStyle(e).transform;return {identity:t==='none'||new DOMMatrixReadOnly(t).isIdentity,animations:e.getAnimations().map(a=>({state:a.playState,timeline:a.timeline?.constructor.name})),driver:e.parentElement?.getAttribute('data-field-driver')}})).toMatchObject({identity:true,animations:[]});
});

test('natural workflow index responds to both hover and scroll, flips photographs, reverses and settles',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const stage=page.locator('.workflow-stage'),section=page.locator('.workflow-chapter'),rows=stage.locator('.workflow-row');
 await expect(section).toHaveAttribute('data-reel','active');await expect(stage).not.toHaveCSS('position','sticky');await expect(rows).toHaveCount(5);await expect(stage.locator('.workflow-photo')).toHaveCount(10);
 expect(new Set(await stage.locator('.workflow-photo').evaluateAll(es=>es.map(e=>e.getAttribute('src')))).size).toBe(10);
 const seek=async(i:number)=>rows.nth(i).evaluate(e=>{const r=e.getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-innerHeight*.48,behavior:'instant'})});
 await seek(1);await expect(rows.nth(1)).toHaveAttribute('data-current','true');await expect.poll(()=>rows.nth(1).locator('.workflow-band').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBeGreaterThan(.95);
 const other=(await rows.nth(2).locator('.workflow-label').boundingBox())!;const yBefore=await page.evaluate(()=>scrollY);await page.mouse.move(other.x+other.width/2,other.y+other.height/2);await expect(rows.nth(2)).toHaveAttribute('data-current','true');await expect.poll(()=>rows.nth(2).locator('.workflow-band').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBeGreaterThan(.95);expect(await page.evaluate(()=>scrollY)).toBe(yBefore);
 // Real scroll movement takes precedence over a stationary pointer.
 await seek(0);await expect(rows.nth(0)).toHaveAttribute('data-current','true');await seek(1);await expect(rows.nth(1)).toHaveAttribute('data-current','true');
 const prior=(await rows.nth(1).boundingBox())!.y;await seek(2);await expect(rows.nth(2)).toHaveAttribute('data-current','true');expect((await rows.nth(1).boundingBox())!.y).toBeLessThan(prior-80);
 await expect.poll(()=>rows.nth(1).locator('.workflow-band').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBeLessThan(.03);
 await expect.poll(()=>rows.nth(2).locator('.workflow-band').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBeGreaterThan(.95);
 expect(await rows.nth(2).locator('.workflow-label').evaluate(e=>getComputedStyle(e).color)).not.toBe(await rows.nth(1).locator('.workflow-label').evaluate(e=>getComputedStyle(e).color));
 await seek(1);await expect(rows.nth(1)).toHaveAttribute('data-current','true');
 await stage.focus();for(const [i,name] of ['Import','Match','Compare','Guard','Review'].entries()){
  await stage.press(i===0?'Home':'ArrowRight');await expect(stage.locator('[data-current=true] .workflow-label')).toHaveText(name);
  await expect.poll(()=>rows.nth(i).locator('.workflow-photo').evaluateAll(es=>es.every(e=>e instanceof HTMLImageElement&&e.complete&&e.naturalWidth>0))).toBe(true);
 }
 await page.waitForTimeout(600);const settled=await rows.nth(4).locator('.workflow-band').first().evaluate(e=>e.getAttribute('style'));await page.waitForTimeout(250);expect(await rows.nth(4).locator('.workflow-band').first().evaluate(e=>e.getAttribute('style'))).toBe(settled);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(section).not.toHaveAttribute('data-reel','active');await stage.press('Home');await expect(rows.nth(0)).toHaveAttribute('data-current','true');await expect(rows.nth(0).locator('.workflow-band').first()).toHaveCSS('transform','none');
 await page.setViewportSize({width:360,height:800});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
test('signature liquid hero moves with inertia, retracts, shares type alignment, and supports reduced motion',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const hero=page.locator('.signature-hero'),secondary=hero.locator('.signature-secondary');
 await expect(hero.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toHaveCount(1);
 await expect(hero.locator('a,button')).toHaveCount(0);
 await expect(hero).toHaveAttribute('data-liquid','closed');
 await expect(hero.locator('h1 .signature-letter')).toHaveCount(18);
 const letters=hero.locator('h1 .signature-letter');
 await expect(letters.first()).toHaveCSS('animation-name','letter-settle');
 await page.mouse.move(850,360);await expect.poll(async()=>Number(await hero.getAttribute('data-radius'))).toBeGreaterThan(260);
 const first=await hero.getAttribute('data-center');const d=await hero.locator('.liquid-rim-light').getAttribute('d');
 await page.mouse.move(1130,490);await expect.poll(()=>hero.getAttribute('data-center')).not.toBe(first);
 await expect.poll(()=>hero.locator('.liquid-rim-light').getAttribute('d')).not.toBe(d);
 expect(await secondary.evaluate(e=>getComputedStyle(e).clipPath)).toContain('path(');
 await page.locator('.navigation-dock').hover();await expect.poll(async()=>Number(await hero.getAttribute('data-radius')),{timeout:5000}).toBeLessThan(1);
 await page.evaluate(()=>scrollTo(0,450));await expect.poll(()=>hero.evaluate(e=>Number((e as HTMLElement).style.getPropertyValue('--hero-travel')))).toBeGreaterThan(.4);
 await page.evaluate(()=>scrollTo(0,0));await expect.poll(()=>hero.evaluate(e=>Number((e as HTMLElement).style.getPropertyValue('--hero-travel')))).toBe(0);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(hero).toHaveAttribute('data-mode','reduced');await expect(hero).toHaveAttribute('data-liquid','open');
 const staticPath=await secondary.evaluate(e=>getComputedStyle(e).clipPath);
 await page.mouse.move(400,330);await page.waitForTimeout(300);expect(await secondary.evaluate(e=>getComputedStyle(e).clipPath)).toBe(staticPath);
 await expect(hero.locator('h1 span').first()).toHaveCSS('animation-name','none');
 await expect(hero.locator('h1 .signature-letter').first()).toHaveCSS('animation-name','none');
});
test('signature title settles with damped rebounds and perfectly aligned liquid typography',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/');
 const result=await page.locator('.signature-hero').evaluate(hero=>{
  const primary=[...hero.querySelectorAll('.signature-primary .signature-letter')];
  const secondary=[...hero.querySelectorAll('.signature-secondary .signature-letter')];
  const glyphs=[...primary,...secondary];
  const animations=glyphs.map(e=>e.getAnimations()[0]);
  const delays=primary.map(e=>parseFloat(getComputedStyle(e).animationDelay));
  const duration=Number(animations[0].effect!.getTiming().duration);
  for(const animation of animations)animation.pause();
  const samples=[0,.51,.7,.85,1].map(progress=>{
   animations.forEach(animation=>{
    const delay=Number(animation.effect!.getTiming().delay);
    animation.currentTime=delay+duration*progress;
   });
   const states=glyphs.map(e=>{
    const css=getComputedStyle(e),matrix=new DOMMatrix(css.transform==='none'?undefined:css.transform);
    return {transform:css.transform,y:matrix.m42,identity:matrix.isIdentity,opacity:Number(css.opacity)};
   });
   const aligned=primary.every((_,i)=>states[i].transform===states[i+primary.length].transform&&states[i].opacity===states[i+primary.length].opacity);
   return {aligned,y:states[0].y,opacity:states[0].opacity,settled:states.every(state=>state.identity&&state.opacity===1)};
  });
  animations.forEach(animation=>animation.finish());
  return {delays,duration,samples};
 });
 expect(result.delays[3]).toBeLessThan(result.delays[0]);
 expect(result.delays[12]).toBeGreaterThan(result.delays[3]);
 expect(result.duration+Math.max(...result.delays)*1000).toBeGreaterThanOrEqual(5000);
 expect(result.samples.every(sample=>sample.aligned)).toBe(true);
 expect(result.samples[0].opacity).toBe(0);
 expect(result.samples[0].y*result.samples[1].y).toBeLessThan(0);
 expect(result.samples[1].y*result.samples[2].y).toBeLessThan(0);
 expect(Math.abs(result.samples[2].y)).toBeLessThan(Math.abs(result.samples[1].y));
 expect(Math.abs(result.samples[3].y)).toBeLessThan(Math.abs(result.samples[2].y));
 expect(result.samples[4].settled).toBe(true);
});
test('the homepage settles together for at least five seconds without delaying interaction',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const motion=await page.evaluate(()=>{
  const selectors=['.signature-primary .signature-art','.signature-primary .signature-type','.navigation-dock'];
  return selectors.map(selector=>{const e=document.querySelector(selector)!,a=e.getAnimations().find(a=>(a as CSSAnimation).animationName?.startsWith('opening-'))!;return {selector,duration:a.effect!.getTiming().duration,running:a.playState==='running'}});
 });
 expect(motion.every(a=>Number(a.duration)>=5000&&a.running)).toBe(true);
 expect(new Set(motion.map(a=>a.duration)).size).toBe(1);
 const hero=page.locator('.signature-hero');
 await expect(hero).toHaveAttribute('data-mode','pointer');
 await page.mouse.move(600,300);await page.mouse.move(800,350,{steps:5});
 await expect.poll(async()=>Number(await hero.getAttribute('data-radius'))).toBeGreaterThan(150);
 const before=await page.evaluate(()=>scrollY);
 await page.mouse.wheel(0,180);
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThanOrEqual(before+175);
 await page.emulateMedia({reducedMotion:'reduce'});
 expect(await page.evaluate(()=>document.getAnimations().filter(a=>(a as CSSAnimation).animationName?.startsWith('opening-')||(a as CSSAnimation).animationName==='letter-settle').length)).toBe(0);
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'All tools',exact:true}).click();
 await expect(page).toHaveURL(/\/tools\/$/);
});
test('the cinematic signature is a coherent matte camera dolly with no shine and a static endpoint',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const state=await page.locator('.signature-hero').evaluate(hero=>{
  const letters=[...hero.querySelectorAll<HTMLElement>('.signature-primary .signature-letter')];
  const lifts=letters.map(e=>parseFloat(e.style.getPropertyValue('--letter-lift')));
  const tilts=letters.map(e=>Math.abs(parseFloat(e.style.getPropertyValue('--letter-turn'))));
  const type=[...hero.querySelectorAll('.signature-type')];
  const tracks=hero.getAnimations({subtree:true}).filter(a=>(a as CSSAnimation).animationName?.startsWith('opening-')||(a as CSSAnimation).animationName==='letter-settle');
  const names=tracks.map(a=>(a as CSSAnimation).animationName);
  const duration=Math.max(...tracks.map(a=>{const t=a.effect!.getTiming();return Number(t.duration)+Number(t.delay)}));
  for(const a of tracks){a.pause();a.currentTime=2000}
  const readability=letters.every(e=>Number(getComputedStyle(e).opacity)>=.95);
  const scaleAligned=getComputedStyle(type[0]).scale===getComputedStyle(type[1]).scale&&getComputedStyle(type[0]).translate===getComputedStyle(type[1]).translate;
  for(const a of tracks)a.finish();
  const art=hero.querySelector('.signature-primary .signature-art')!;
  return {lifts,tilts,names,duration,readability,scaleAligned,settled:letters.every(e=>getComputedStyle(e).transform==='none'&&getComputedStyle(e).opacity==='1'),reflection:getComputedStyle(art,'::after').content};
 });
 expect(state.lifts.slice(0,7).every(y=>y<0)).toBe(true);
 expect(state.lifts.slice(7).every(y=>y>0)).toBe(true);
 expect(Math.max(...state.tilts)).toBeLessThan(9);
 expect(state.names).not.toContain('opening-reflection');
 expect(state.names).toContain('opening-material');expect(state.names).toContain('opening-type');
 expect(state.duration).toBeGreaterThanOrEqual(6000);
 expect(state.readability&&state.scaleAligned&&state.settled).toBe(true);
 expect(state.reflection).toBe('none');
});
test('signature hero touch has a static fallback and does not trap scrolling',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const p=await context.newPage();await p.goto('/');const hero=p.locator('.signature-hero');
 await expect(hero).toHaveAttribute('data-mode','touch');await expect(hero).toHaveAttribute('data-liquid','open');
 const first=await hero.getAttribute('data-center');
 await p.touchscreen.tap(100,300);await expect.poll(()=>hero.getAttribute('data-center')).not.toBe(first);
 await p.evaluate(()=>scrollTo(0,500));await expect.poll(()=>p.evaluate(()=>scrollY)).toBeGreaterThan(400);
 expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await context.close();
});

test('editorial motion restores original train photographs, preserves geometry, and reverses on scroll',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const home=page.locator('.home-page'),hero=page.locator('.signature-hero'),quick=page.locator('.quick-flight'),art=page.locator('.pillar-illustration');
 await expect(home).toHaveAttribute('data-editorial-motion','active');
 await expect(page.locator('.chapter-nav')).toHaveCount(0);
 await expect(quick).toHaveCount(4);await expect(art).toHaveCount(3);
 await expect(art.locator('img,picture')).toHaveCount(0);
 await expect(art.locator('i')).toHaveCount(18);
 await expect(page.locator('.quick-grid .world-svg')).toHaveCount(4);
 const photos=await page.locator('.quick-photo').evaluateAll(es=>es.map(e=>({visibility:getComputedStyle(e).visibility,image:getComputedStyle(e).backgroundImage})));
 expect(photos).toHaveLength(4);
 expect(new Set(photos.map(p=>p.image)).size).toBe(4);
 for(const photo of photos){expect(photo.visibility).toBe('visible');const url=photo.image.match(/url\("([^"]+)"\)/)?.[1];expect(url).toContain('/editorial/');expect((await page.request.get(url!)).ok()).toBe(true)}
 const badgeSizes=await page.locator('.quick-card .tool-glyph').evaluateAll(es=>es.map(e=>({width:e.getBoundingClientRect().width,parent:e.parentElement!.getBoundingClientRect().width})));
 expect(badgeSizes.every(b=>b.width<b.parent*.75)).toBe(true);
 const progress=()=>hero.evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--title-progress')));
 await page.evaluate(()=>scrollTo(0,400));await expect.poll(progress).toBeGreaterThan(.2);
 await page.evaluate(()=>scrollTo(0,0));await expect.poll(progress).toBeLessThan(.01);
 const shortcuts=page.locator('.quick-start'),grid=shortcuts.locator('.quick-grid');
 const heading=shortcuts.getByRole('heading',{name:'Find your next tool.'});
 await expect(heading).toHaveCount(1);
 await expect(shortcuts.getByRole('link',{name:'More tools'})).toHaveAttribute('href','/tools/');
 await expect(shortcuts).toHaveAttribute('data-flight','active');
 await expect(shortcuts.locator('.quick-flight-stage')).toHaveCSS('position','relative');
 const sweep=()=>grid.evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m41);
 const seek=async(fraction:number)=>shortcuts.evaluate((e,f)=>{const s=e.querySelector<HTMLElement>('.quick-flight-stage')!,top=s.getBoundingClientRect().top+scrollY;const start=top-innerHeight*.72,end=top+s.offsetHeight-innerHeight*.33;scrollTo(0,start+(end-start)*f)},fraction);
 const titleX=()=>heading.evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m41);
 await seek(.05);await expect.poll(sweep).toBeGreaterThan(350);
 const firstX=await titleX();
 await seek(.55);await expect.poll(sweep).toBeLessThan(400);
 await expect.poll(titleX).toBeGreaterThan(firstX+100);
 await seek(1);await expect.poll(sweep).toBeLessThan(-1000);
 const tail=shortcuts.getByRole('link',{name:'More tools'});
 await expect.poll(async()=>{const r=await tail.boundingBox();return !!r&&r.x>=0&&r.x+r.width<=1440}).toBe(true);
 await expect.poll(async()=>{const r=await quick.last().boundingBox();return r ? r.x+r.width : Infinity}).toBeLessThanOrEqual(0);
 // Scroll up and down with the actual wheel, not hover or synthetic progress.
 await page.mouse.move(10,450);await page.mouse.wheel(0,-380);await expect.poll(sweep).toBeGreaterThan(-1300);
 await page.mouse.wheel(0,380);await expect.poll(async()=>{const r=await quick.last().boundingBox();return r?r.x+r.width:Infinity}).toBeLessThanOrEqual(0);

 await seek(.05);await expect.poll(sweep).toBeGreaterThan(350);
 await page.keyboard.press('Tab');await quick.last().getByRole('link').focus();
 await expect(grid).toHaveCSS('transform','none');
 await expect(quick.last().getByRole('link')).toBeFocused();
 await quick.last().getByRole('link').evaluate(e=>(e as HTMLElement).blur());
 await page.locator('.pillar-chapter').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY+300));
 await expect.poll(()=>art.first().evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--assembly')))).toBeGreaterThan(.5);
 await expect(page.locator('.instrument-panel .chapter-heading')).toHaveCount(1);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(home).not.toHaveAttribute('data-editorial-motion','active');
 await expect(shortcuts).not.toHaveAttribute('data-flight','active');
 await expect(grid).toHaveCSS('transform','none');
 await expect(quick.first()).toHaveCSS('transform','none');
 await expect(art.first().locator('i').first()).toHaveCSS('transition-duration','0s');
});

test('the rebuilt tool train enters from opposite edges and sweeps diagonally across a moving page',async({page})=>{
 for(const [width,height] of [[1024,768],[1440,900],[1920,1080]]){
  await page.setViewportSize({width,height});await page.goto('/');
  const section=page.locator('.quick-start'),stage=section.locator('.quick-flight-stage');
  await expect(section).toHaveAttribute('data-flight','active');await expect(stage).toHaveCSS('position','relative');
  await expect(stage).toHaveCSS('overflow-y','visible');
  const bounds=await section.evaluate(e=>{const s=e.querySelector<HTMLElement>('.quick-flight-stage')!,top=s.getBoundingClientRect().top+scrollY;return {start:top-innerHeight*.72,end:top+s.offsetHeight-innerHeight*.33,extra:(e as HTMLElement).offsetHeight-s.offsetHeight}});
  expect(bounds.extra).toBeLessThanOrEqual(2);
  const snapshot=()=>section.evaluate(e=>{
   const rail=e.querySelector('.quick-grid')!,title=e.querySelector('.quick-train-title')!,s=e.querySelector('.quick-flight-stage')!,tail=e.querySelector('.more-tools')!;
   const box=(el:Element)=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}};
   const m=(el:Element)=>new DOMMatrixReadOnly(getComputedStyle(el).transform);
   return {scroll:scrollY,stageTop:s.getBoundingClientRect().top,head:box(title),rail:box(rail),titleX:m(title).m41,gridX:m(rail).m41,tail:box(tail),cards:[...rail.querySelectorAll('.quick-flight')].map(el=>({...box(el),y:m(el).m42,angle:Math.atan2(m(el).b,m(el).a)*180/Math.PI}))};
  });
  const at=async(f:number)=>{await page.evaluate(y=>scrollTo(0,y),Math.round(bounds.start+(bounds.end-bounds.start)*f));await page.waitForTimeout(115);return snapshot()};
  const initial=await at(-.1);
  expect(initial.head.right).toBeLessThanOrEqual(1);expect(initial.cards[0].left).toBeGreaterThanOrEqual(width-1);
  const before=await at(-.08);expect(before.gridX).toBeCloseTo(initial.gridX,0);expect(before.titleX).toBeCloseTo(initial.titleX,0);
  const states:Awaited<ReturnType<typeof snapshot>>[]=[];
  for(let i=0;i<=20;i++)states.push(await at(i/20));
  const last=states.at(-1)!;
  expect(last.cards.at(-1)!.right).toBeLessThanOrEqual(0);
  expect(last.tail.left).toBeGreaterThanOrEqual(0);expect(last.tail.right).toBeLessThanOrEqual(width);
  expect(last.tail.top).toBeGreaterThan(0);expect(last.tail.bottom).toBeLessThan(height);
  for(let i=1;i<states.length;i++){
   const a=states[i-1],b=states[i];
   expect(b.gridX).toBeLessThan(a.gridX);expect(b.titleX).toBeGreaterThan(a.titleX-.02);
   expect(b.rail.top).toBeLessThan(a.rail.top);expect(b.head.top).toBeLessThan(a.head.top);
   expect(Math.abs((a.stageTop-b.stageTop)-(b.scroll-a.scroll))).toBeLessThan(2);
   expect((a.gridX-b.gridX)/(b.scroll-a.scroll)).toBeLessThan(3);
  }
  expect(states.some(s=>s.head.left>=0&&s.head.right<=width&&s.head.top>=72&&s.head.bottom<=height)).toBe(true);
  // None of the four links may skip its visible passage.
  for(let i=0;i<4;i++)expect(states.some(s=>{const c=s.cards[i];return c.left>=-2&&c.right<=width+2&&c.top>=0&&c.bottom<=height+2}),'card '+i+' at '+width).toBe(true);
  const curves=states.flatMap(s=>s.cards.filter(c=>c.right>0&&c.left<width&&c.top<height&&c.bottom>0));
  expect(Math.max(...curves.map(c=>c.y))).toBeGreaterThan(25);expect(Math.min(...curves.map(c=>c.y))).toBeLessThan(-25);
  expect(Math.max(...curves.map(c=>Math.abs(c.angle)))).toBeGreaterThan(5);
  if(width===1440){
   await at(.80);
   const hit=await section.evaluate(e=>{
    const stage=e.querySelector('.quick-flight-stage')!.getBoundingClientRect(),card=e.querySelectorAll('.quick-flight')[3],r=card.getBoundingClientRect();
    const x=(r.left+r.right)/2,y=Math.max(stage.bottom+3,r.top+4);
    return y<r.bottom&&card.contains(document.elementFromPoint(x,y));
   });
   expect(hit).toBe(true);
  }
  const a=await at(.35),next=page.locator('.pillar-chapter'),nextTop=(await next.boundingBox())!.y;
  await page.bringToFront();await page.mouse.move(width*.55,height*.65);await page.mouse.wheel(0,170);
  // Read geometry only once the native wheel animation has reached its endpoint.
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(a.scroll+170,0);
  await expect.poll(async()=> (await snapshot()).gridX).toBeLessThan(a.gridX-100);
  const b=await snapshot();
  expect(Math.abs((a.stageTop-b.stageTop)-170)).toBeLessThan(3);
  expect(Math.abs((await next.boundingBox())!.y-nextTop+170)).toBeLessThan(3);
  expect(b.rail.top).toBeLessThan(a.rail.top-50);
  expect(b.titleX).toBeGreaterThan(a.titleX+30);
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(a.scroll+170);
  await page.mouse.wheel(0,-170);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(a.scroll,0);
  await expect.poll(async()=> (await snapshot()).gridX).toBeCloseTo(a.gridX,0);
  const same=await snapshot();await page.waitForTimeout(240);expect((await snapshot()).gridX).toBe(same.gridX);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});

test('floating navigation dock and plain scrollbar keep every destination accessible',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const dock=page.locator('.navigation-dock'),nav=dock.getByRole('navigation');
 await expect(dock).toBeVisible();await expect(nav.getByRole('link')).toHaveCount(3);
 await expect(dock.getByRole('link',{name:'Open Studio'})).toHaveCount(0);
 const faces=await page.locator('.quick-train-title,.chapter-heading h2,.chapter-heading h2 em,.specimen h3,.cost-intro h3,.cost-intro h3 em').evaluateAll(es=>es.map(e=>({family:getComputedStyle(e).fontFamily,style:getComputedStyle(e).fontStyle})));
 expect(faces.length).toBeGreaterThan(5);
 expect(faces.every(f=>f.family.includes('Catalog Grotesk')&&f.style==='normal')).toBe(true);
 await expect(page.locator('html')).toHaveCSS('scrollbar-width','none');
 await expect(page.locator('.page-scrollbar')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 // All three color states must remain distinguishable and readable.
 const pigments=await dock.locator('.nav-tile').evaluateAll(tiles=>tiles.map(tile=>{
  const css=getComputedStyle(tile);
  return ['--tile-base','--tile-crest','--tile-fill'].map(key=>css.getPropertyValue(key).trim());
 }));
 const luminance=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
 expect(new Set(pigments.map(p=>p[0])).size).toBe(4);
 for(const palette of pigments){
  expect(new Set(palette).size).toBe(3);
  for(const color of palette)expect((luminance(color)+.05)/(luminance('#22221f')+.05)).toBeGreaterThanOrEqual(4.5);
 }
 const first=nav.getByRole('link',{name:'All tools',exact:true});
 const color=await first.evaluate(e=>getComputedStyle(e).backgroundColor);
 const box=(await first.boundingBox())!;
 await page.mouse.move(box.x-2,box.y+box.height*.75);
 await page.mouse.move(box.x+3,box.y+box.height*.75);
 await expect(first).toHaveAttribute('data-wave-phase','enter');
 await expect(first.locator('.nav-tile-front')).toHaveCount(2);
 const origin=(await first.getAttribute('data-wave-origin'))!.split(',').map(Number);
 expect(origin[0]).toBeLessThan(6);expect(origin[1]).toBeGreaterThan(box.height*.65);
 const starts=await first.locator('.nav-tile-front').evaluateAll(nodes=>nodes.map(n=>n.getAnimations()[0].effect?.getTiming().delay));
 expect(starts).toEqual([0,76]);
 await expect.poll(()=>first.evaluate(e=>getComputedStyle(e).backgroundColor)).not.toBe(color);
 await expect(first).toHaveAttribute('data-wave-phase','filled');
 await page.mouse.move(box.x+box.width+2,box.y+box.height*.75);
 await expect(first).toHaveAttribute('data-wave-phase','exit');
 await expect(first.locator('.nav-tile-front')).toHaveCount(2);
 await page.mouse.move(box.x+box.width-2,box.y+box.height*.75);
 await expect(first).toHaveAttribute('data-wave-phase','enter');
 await expect(first).toHaveAttribute('data-wave-phase','filled');
 await expect(first.locator('.nav-tile-front')).toHaveCount(0);
 await page.mouse.move(box.x+box.width+2,box.y+box.height+5);
 await expect(first).toHaveAttribute('data-wave-phase','rest');
 await first.focus();
 await expect(first).toBeFocused();
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(first.locator('.nav-tile-front')).toHaveCount(0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>scrollTo(0,2500));await expect(dock).toBeInViewport();
 await first.click();await expect(page).toHaveURL(/\/tools\/$/);
 await page.setViewportSize({width:360,height:640});await page.goto('/');
 const boxes=await dock.getByRole('link').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom]}));
 expect(boxes.every(([l,r,t,b])=>l>=0&&r<=360&&t>=0&&b<=106)).toBe(true);
});

 test('homepage keeps compact horizontal scenes, native workflow scrolling and responsive glow',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await expect(page.locator('.workflow-chapter')).toHaveAttribute('data-reel','active');
 for(const selector of ['.quick-flight-stage','.workflow-stage','.specimen','.cost-comparison'])await expect(page.locator(selector)).not.toHaveCSS('position','sticky');
 await expect(page.locator('.instrument-panel')).toHaveCSS('position','sticky');
 // The approved editorial feature rows and new timeline extend the page; bound the added sequence itself.
 expect((await page.locator('.story-transfer-stage').boundingBox())!.height).toBeLessThan(1500);
 expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThan(15000);
 await expect(page.locator('.workflow-chapter')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await page.locator('.workflow-row').nth(1).evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-innerHeight*.4));
 // The shared parent is the actual native scroll compositor; its child texture is intentionally static.
 const glow=page.locator('.field-motion');await page.waitForTimeout(350);const prior=await glow.evaluate(e=>getComputedStyle(e).transform);const before=await page.evaluate(()=>scrollY);
 await page.mouse.move(25,450);await page.mouse.wheel(0,600);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThanOrEqual(before+590);await expect.poll(()=>glow.evaluate(e=>getComputedStyle(e).transform)).not.toBe(prior);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect.poll(()=>glow.evaluate(e=>{const t=getComputedStyle(e).transform;return (t==='none'||new DOMMatrix(t).isIdentity)&&e.getAnimations().length===0})).toBe(true);
 await page.mouse.wheel(0,300);
 await expect.poll(()=>glow.evaluate(e=>{const t=getComputedStyle(e).transform;return (t==='none'||new DOMMatrix(t).isIdentity)&&e.getAnimations().length===0})).toBe(true);
 });

test('engineered controls share directional fronts, semantic colors, accessible state and editorial type',async({page,request})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto('/tools/csv-inspector/?controls=all');
 const logo=page.locator('.top .logo img');
 await expect(logo).toBeVisible();await expect(logo).toHaveAttribute('src','/favicon.svg');
 expect((await request.get('/favicon.svg')).ok()).toBe(true);
 // Both formats are required: retain the vector brand icon and the crawler-compatible ICO.
 await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href',/^\/icon\.svg(?:\?.*)?$/);
 await expect(page.locator('link[rel="icon"][type="image/x-icon"]')).toHaveAttribute('href',/^\/favicon\.ico(?:\?.*)?$/);
 const run=page.getByRole('button',{name:'Run analysis'}),sample=page.getByRole('button',{name:'Load example'});
 await expect(run).toBeDisabled();
 const fronts=()=>sample.evaluate(e=>['::before','::after'].map(p=>getComputedStyle(e,p).clipPath));
 expect((await fronts()).every(p=>p.startsWith('circle(0px'))).toBe(true);
 await expect(sample).toBeEnabled();await sample.scrollIntoViewIfNeeded();
 const box=(await sample.boundingBox())!;
 await page.mouse.move(box.x-3,box.y+box.height*.75);await page.mouse.move(box.x+3,box.y+box.height*.75);
 await expect.poll(()=>sample.evaluate(e=>parseFloat(getComputedStyle(e).getPropertyValue('--control-x')))).toBeLessThan(10);
 await expect.poll(()=>fronts()).toEqual(expect.arrayContaining([expect.stringContaining('150%')]));
 await expect.poll(async()=>(await fronts()).every(p=>p.includes('150%'))).toBe(true);
 expect(await sample.evaluate(e=>getComputedStyle(e,'::after').transitionDelay)).toBe('0.072s');
 await page.mouse.move(1,1);await expect.poll(async()=>(await fronts()).every(p=>p.startsWith('circle(0px'))).toBe(true);
 await sample.click();await expect(run).toBeEnabled();
 await run.click();await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();
 const controls=await page.locator('main button:not(:disabled)').evaluateAll(es=>es.map(e=>{
  const s=getComputedStyle(e);return {base:s.getPropertyValue('--control-base').trim(),crest:s.getPropertyValue('--control-crest').trim(),fill:s.getPropertyValue('--control-fill').trim(),ink:s.getPropertyValue('--control-ink').trim(),family:s.fontFamily};
 }));
 const lum=(hex:string)=>{const raw=hex==='#fff'?'ffffff':hex.slice(1);return [0,2,4].map(i=>parseInt(raw.slice(i,i+2),16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0)};
 expect(new Set(controls.map(c=>c.base)).size).toBeGreaterThanOrEqual(4);
 for(const c of controls){expect(c.family).toContain('Catalog Grotesk');for(const pigment of [c.base,c.crest,c.fill]){const a=lum(pigment),b=lum(c.ink);expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5)}}
 await page.emulateMedia({reducedMotion:'reduce'});await sample.hover();
 expect(await sample.evaluate(e=>getComputedStyle(e,'::before').transitionDuration)).toBe('0s');
 for(const path of ['/tools/','/studio/','/security/','/help/','/legal/']){
  await page.goto(path);const title=page.locator('main h1');
  await expect(title).toHaveCSS('font-weight','400');expect(await title.evaluate(e=>getComputedStyle(e).fontFamily)).toContain('Catalog Grotesk');
 }
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');await page.keyboard.press('Tab');
 const filter=page.getByRole('button',{name:fileToolsExpected?'Compare & investigate':'Supplier costs & risk',exact:true});await filter.focus();
 await expect(filter).toBeFocused();await expect(filter).toHaveCSS('outline-style','solid');
 await filter.press('Enter');await expect(filter).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('status')).toHaveText((fileToolsExpected?5:3)+' of '+directorySize+' tools');
});

test('editorial story chapters explain the product, animate inline art and keep the instrument gallery last',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const markers=page.locator('.home-content .story-marker b');
 await expect(markers).toHaveText(['01','02','03','04','05','06','07','08']);
 await expect(page.locator('.story-purpose')).toHaveCSS('background-color','rgb(247, 245, 239)');
 await expect(page.locator('.story-capabilities')).toHaveCSS('background-color','rgb(32, 32, 29)');
 await expect(page.locator('.story-train-band')).toHaveCSS('background-color','rgb(238, 239, 186)');
 await expect(page.locator('.story-demonstrations')).toHaveCSS('background-color','rgb(36, 36, 33)');
 expect(await page.locator('.home-content').evaluate(e=>Array.from(e.children).map(x=>x.className.match(/story-(?:purpose|capabilities|train-band|method|demonstrations|recipes|evidence|gallery-label)|instrument-gallery/)?.[0]))).toEqual(['story-purpose','story-capabilities','story-train-band','story-method','story-demonstrations','story-recipes','story-evidence','story-gallery-label','instrument-gallery']);
 expect(await page.locator('.home-content').evaluate(el=>el.lastElementChild?.id)).toBe('instruments');
 await expect(page.locator('#instruments .instrument-rail a')).toHaveCount(directorySize);
 const manifesto=page.locator('.story-manifest');
 await expect(manifesto.getByRole('heading')).toContainText('brings product data into focus');
 await expect(manifesto.locator('.story-stamp-frame')).toHaveCount(15);
 await manifesto.scrollIntoViewIfNeeded();
 await expect(manifesto).toHaveAttribute('data-story-visible','true');
 const film=manifesto.locator('.story-stamp-film').first();
 await expect(film).toHaveCSS('animation-name','story-stamp-film');
 const initial=await film.evaluate(e=>getComputedStyle(e).transform);await expect.poll(()=>film.evaluate(e=>getComputedStyle(e).transform)).not.toBe(initial);
 await manifesto.locator('.story-stamp').first().hover();
 await expect(film).toHaveCSS('animation-name','story-stamp-hover-film');
 await expect(page.locator('.story-process-ledger article h3')).toHaveText(['Import','Match','Compare','Guard','Review']);
 await expect(page.locator('.story-trust,.story-questions')).toHaveCount(0);
 await expect(page.locator('.story-gallery-label .story-marker b')).toHaveText('08');
 expect(await page.locator('a[href="/security/"]').count()).toBeGreaterThan(0);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(film).toHaveCSS('animation-name','none');
 for(const width of [360,768,1920]){
  await page.setViewportSize({width,height:850});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  const band=await page.locator('.story-purpose').boundingBox();expect(band!.x).toBeLessThanOrEqual(1);expect(band!.width).toBeGreaterThan(width-20);
 }
});

test('homepage demonstrations need no visible interaction instructions and preserve accessible controls',async({page})=>{
 await page.goto('/');
 for(const copy of ['Scroll or select to turn the sample card.','Scroll or drag to reveal a changed file structure.','Swipe or drag to explore','Scroll down to explore']){
  await expect(page.getByText(copy,{exact:false})).toHaveCount(0);
 }
 await expect(page.locator('.specimen-stage')).toHaveAttribute('role','button');
 await expect(page.locator('.comparison-window')).toHaveAttribute('aria-describedby','schema-example-description');
 await expect(page.locator('.instrument-rail')).toHaveAttribute('aria-describedby','instrument-instructions');
 await expect(page.locator('#instrument-instructions')).toHaveClass('visually-hidden');
 await expect(page.getByText('Sample data only.',{exact:true})).toBeVisible();
 await expect(page.locator('.instrument-rail .instrument-card')).toHaveCount(directorySize);
});

test('reference timeline transfers all five stamps in both scroll directions and capability scenes are live',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
 const stage=page.locator('.story-transfer-stage'),manifest=stage.locator('.story-manifest'),timeline=stage.locator('.story-timeline');
 await expect(stage.locator('.story-flight')).toHaveCount(5);
 const limits=await stage.evaluate(e=>{const a=e.querySelector('.story-manifest')!.getBoundingClientRect(),b=e.querySelector('.story-timeline')!.getBoundingClientRect();const start=scrollY+a.top+a.height/2-innerHeight/2+32;return {start,end:Math.max(start+100,scrollY+b.top+b.height/2-innerHeight/2)}});
 const go=async(y:number)=>{await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y)};
 await go(limits.start-60);await expect(stage).toHaveAttribute('data-transfer','inline');
 await expect(manifest.locator('.story-stamp').first()).not.toHaveCSS('opacity','0');
 await go((limits.start+limits.end)/2);await expect(stage).toHaveAttribute('data-transfer','travel');
 await expect(stage.locator('.story-flight').first()).toBeVisible();
 const first=await stage.locator('.story-flight').first().evaluate(e=>(e as HTMLElement).style.transform);
 await expect.poll(()=>stage.locator('.story-flight').first().evaluate(e=>(e as HTMLElement).style.transform)).not.toBe(first);
 await go(limits.end+60);await expect(stage).toHaveAttribute('data-transfer','docked');
 await expect(timeline.locator('.story-stamp').first()).toHaveCSS('opacity','1');
 await expect(timeline).toHaveAttribute('data-story-visible','true');
 const dockedFilms=timeline.locator('.story-stamp-film');
 await expect(dockedFilms).toHaveCount(5);
 const sampleFilms=()=>dockedFilms.evaluateAll(es=>es.map(e=>getComputedStyle(e).transform));
 for(const film of await dockedFilms.all()){
  await expect(film).toHaveCSS('animation-name','story-stamp-film');
  await expect(film).toHaveCSS('animation-play-state','running');
  await expect(film).toHaveCSS('animation-iteration-count','infinite');
 }
 const landedBoxes=await timeline.locator('.story-timeline-slot .story-stamp').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
 const initialFilms=await sampleFilms();
 await expect.poll(async()=>{const now=await sampleFilms();return now.some((v,i)=>v!==initialFilms[i])}).toBe(true);
 expect(await timeline.locator('.story-timeline-slot .story-stamp').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}))).toEqual(landedBoxes);
 await go(limits.end+1200);
 await expect(timeline).not.toHaveAttribute('data-story-visible','true');
 await expect(dockedFilms.first()).toHaveCSS('animation-play-state','paused');
 await go(limits.end+60);
 await expect(dockedFilms.first()).toHaveCSS('animation-play-state','running');
 await page.screenshot({path:'artifacts/premium-motion/story-timeline.png'});
 await go(limits.start-60);await expect(stage).toHaveAttribute('data-transfer','inline');
 const art=page.locator('.pillar-illustration[data-artwork]');
 await expect(art).toHaveCount(3);
 for(const panel of await art.all()){await expect(panel).toHaveCSS('background-image','none');await expect(panel.locator('.capability-row')).toHaveCount(3)}
 const panel=art.first();await panel.scrollIntoViewIfNeeded();
 const target=panel.locator('.capability-sheet');
 const before=await target.evaluate(e=>getComputedStyle(e).transform);
 await panel.hover();await expect.poll(()=>target.evaluate(e=>getComputedStyle(e).transform)).not.toBe(before);
 await page.screenshot({path:'artifacts/premium-motion/capability-art.png'});
 await page.emulateMedia({reducedMotion:'reduce'});await expect(stage).not.toHaveAttribute('data-transfer',/./);
 await expect(stage.locator('.story-flight').first()).toBeHidden();
 await expect(dockedFilms.first()).toHaveCSS('animation-name','none');
 for(const width of [360,768,1920]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)}
});


test('75 percent navigation dock scales proportionately without clipping',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const dock=page.locator('.navigation-dock'),tiles=dock.locator('.nav-tile');
 await expect(tiles).toHaveCount(4);
 const d=await dock.boundingBox();expect(d!.width).toBeCloseTo(400,0);
 const tileBoxes=await tiles.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {x:r.x,right:r.right,height:r.height,scroll:e.scrollWidth,width:e.clientWidth}}));
 for(const box of tileBoxes)expect(box.height).toBeGreaterThanOrEqual(48);
 expect(tileBoxes.every((b,i)=>i===0||Math.abs(b.x-tileBoxes[i-1].right)<2)).toBe(true);
 await expect(dock.locator('.logo')).toHaveCSS('width','25px');
 for(const width of [320,360,390,768,1920]){
  await page.setViewportSize({width,height:850});
  const boxes=await tiles.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),label=e.querySelector('.nav-tile-label')!.getBoundingClientRect();return {left:r.left,right:r.right,labelLeft:label.left,labelRight:label.right}}));
  expect(boxes.every(b=>b.left>=0&&b.right<=width&&b.labelLeft>=b.left-1&&b.labelRight<=b.right+1)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});


test('illustrated tool worlds have unique symbols for every enabled tool and responsive hover motion',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const worlds=page.locator('.directory-cards .world-svg');await expect(worlds).toHaveCount(directorySize);
 expect(new Set(await worlds.evaluateAll(es=>es.map(e=>e.getAttribute('data-illustrated-tool')))).size).toBe(directorySize);
 expect(new Set(await worlds.evaluateAll(es=>es.map(e=>e.getAttribute('data-world-motion')))).size).toBe(directorySize);
 const card=page.locator('.directory-cards .tool-card').filter({hasText:'CSV Cleaner'});
 const broom=card.locator('.world-actor');await card.hover();
 await expect(broom).toHaveCSS('animation-name','world-sweep');
 const start=await broom.evaluate(e=>getComputedStyle(e).transform);
 await expect.poll(()=>broom.evaluate(e=>getComputedStyle(e).transform)).not.toBe(start);
 await page.mouse.move(1,1);await expect(broom).toHaveCSS('animation-name','none');
 await page.emulateMedia({reducedMotion:'reduce'});await card.hover();await expect(broom).toHaveCSS('animation-name','none');
 await page.setViewportSize({width:360,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.goto('/');await expect(page.locator('.instrument-rail .world-svg')).toHaveCount(directorySize);
 await expect(page.locator('.quick-grid .world-svg')).toHaveCount(4);
 await expect(page.locator('.story-timeline .world-svg')).toHaveCount(0);
 await page.screenshot({path:'artifacts/premium-motion/illustrated-tool-gallery.png',fullPage:true});
});


test('normal page navigation has no transition overlay, keeps tools accessible, and produces no runtime errors',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['/tools/','/tools/csv-inspector/','/studio/','/security/','/help/','/legal/']){
  await page.goto(route);await expect(page.locator('.page-entrance,#route-liquid-mask')).toHaveCount(0);
  await expect(page.locator('main')).toBeVisible();
  expect(await page.evaluate(()=>document.getAnimations().some(a=>/opening-|route-liquid|letter-settle|signature-register/.test((a as CSSAnimation).animationName||'')))).toBe(false);
 }
 expect(errors).toEqual([]);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:360,height:800});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await expect(page.locator('.page-entrance')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});


test('comparison pagination preserves evidence fields that first appear after row 100',async({page})=>{
 await page.goto('/tools/catalog-comparison/?controls=all');
 const first='SKU,Name\n'+Array.from({length:100},(_,i)=>'missing'+i+',Old').join('\n')+'\nmatch,Before';
 const second='SKU,Name\nmatch,After';
 await page.getByLabel('First file').setInputFiles({name:'first.csv',mimeType:'text/csv',buffer:Buffer.from(first)});
 await expect(page.getByText(/First file: 101 records/)).toBeVisible();
 await page.getByLabel('Second file').setInputFiles({name:'second.csv',mimeType:'text/csv',buffer:Buffer.from(second)});
 await expect(page.getByText(/Second file: 1 records/)).toBeVisible();
 await page.getByLabel('First identity column').selectOption('SKU');
 await page.getByLabel('Second identity column').selectOption('SKU');
 await page.getByRole('checkbox',{name:'Name',exact:true}).check();
 await page.getByRole('button',{name:'Run analysis',exact:true}).click();
 await expect(page.getByText(/101 differences/)).toBeVisible();
 await page.getByRole('button',{name:'Next',exact:true}).click();
 const report=page.getByRole('region',{name:'Tool results'});
 await expect(report.getByRole('columnheader',{name:'before',exact:true})).toBeVisible();
 await expect(report.getByRole('cell',{name:'Before',exact:true})).toBeVisible();
 await expect(report.getByRole('cell',{name:'After',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Previous',exact:true}).click();
 await expect(report.getByRole('cell',{name:'missing0',exact:true})).toBeVisible();
});


test('diamond motion budget: responsive liquid, settled idle DOM, offscreen train and frame pacing',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');const hero=page.locator('.signature-hero');
 await expect(hero).toHaveAttribute('data-mode','pointer');
 await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
 // Separate steady-state pointer pacing from the intentional one-time cinematic opening.
 await hero.evaluate(h=>{for(const a of h.getAnimations({subtree:true}))if(/opening-|letter-settle/.test((a as CSSAnimation).animationName||''))a.finish()});
 const trace=await page.evaluate(async()=>{
  const hero=document.querySelector('.signature-hero')!;
  const rect=hero.getBoundingClientRect();
  const intervals:number[]=[];let last=0;
  for(let i=0;i<100;i++){
   const time=await new Promise<number>(resolve=>requestAnimationFrame(resolve));
   if(last)intervals.push(time-last);last=time;
   hero.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:rect.left+rect.width*(.25+.5*i/99),clientY:rect.top+rect.height*(.48+.09*Math.sin(i/12)),bubbles:true}));
  }
  intervals.sort((a,b)=>a-b);
  return {samples:intervals.length,medianMs:intervals[Math.floor(intervals.length*.5)],p95Ms:intervals[Math.floor(intervals.length*.95)],maxMs:intervals.at(-1)!};
 });
 console.log('DIAMOND_FRAME_PACING '+JSON.stringify(trace));
 expect(trace.samples).toBe(99);
 // Broad CI regression guard, not a universal 60fps promise. The runner is shared.
 expect(trace.p95Ms).toBeLessThan(80);
 await expect.poll(async()=>Number(await hero.getAttribute('data-radius'))).toBeGreaterThan(200);
 await page.mouse.move(700,350);await page.locator('.navigation-dock').hover();
 await expect.poll(async()=>Number(await hero.getAttribute('data-radius')),{timeout:5000}).toBeLessThan(1);
 const idle=await hero.evaluate(async e=>{
  let writes=0;const observer=new MutationObserver(records=>{writes+=records.length});
  observer.observe(e,{attributes:true,subtree:true,attributeFilter:['style','d','data-radius','data-center','data-liquid']});
  await new Promise(resolve=>setTimeout(resolve,350));observer.disconnect();return writes;
 });
 expect(idle).toBe(0);
 const train=page.locator('.quick-flight-stage');await expect(train).toHaveAttribute('data-train-visible','false');
 const rail=train.locator('.quick-grid');
 const before=await rail.evaluate(e=>e.getAttribute('style'));
 await page.evaluate(()=>scrollTo(0,120));
 await expect.poll(()=>hero.evaluate(e=>Number((e as HTMLElement).style.getPropertyValue('--title-progress')))).toBeGreaterThan(0);
 expect(await rail.evaluate(e=>e.getAttribute('style'))).toBe(before);
 const y=await train.evaluate(e=>e.getBoundingClientRect().top+scrollY-innerHeight*.4);
 await page.evaluate(y=>scrollTo(0,y),y);
 await expect(train).toHaveAttribute('data-train-visible','true');
 await expect(rail).toHaveCSS('will-change','transform');
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
 await expect(train).toHaveAttribute('data-train-visible','false');
 const end=await rail.evaluate(e=>e.getAttribute('style'));
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight-150));
 expect(await rail.evaluate(e=>e.getAttribute('style'))).toBe(end);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(hero).toHaveAttribute('data-mode','reduced');
 await expect(rail).toHaveCSS('transform','none');
 expect(errors).toEqual([]);
});


test('cinematic opening finishes and releases temporary compositor hints on the homepage only',async({page})=>{
 await page.goto('/');const hero=page.locator('.signature-hero'),art=hero.locator('.signature-primary .signature-art');
 await expect(hero).toHaveAttribute('data-opening','true');await expect(art).toHaveCSS('animation-duration','6.52s');
 await expect(hero).not.toHaveAttribute('data-opening','true',{timeout:10000});
 await expect(art).toHaveCSS('will-change','auto');
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');await expect(page.locator('.page-entrance,.signature-hero')).toHaveCount(0);
 expect(await page.evaluate(()=>document.getAnimations().some(a=>/opening-|letter-settle/.test((a as CSSAnimation).animationName||'')))).toBe(false);
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await expect(hero).not.toHaveAttribute('data-opening','true');
 await expect(art).toHaveCSS('animation-name','none');
});

test('audit: real intelligence files cannot inherit synthetic currency, unit, identity or risk declarations',async({page})=>{
 await page.goto('/tools/cost-change-risk-scanner/?controls=all');
 const run=page.getByRole('button',{name:'Run analysis',exact:true});
 await page.getByRole('button',{name:'Load example'}).click();await expect(run).toBeEnabled();
 await page.getByLabel('Maximum increase (basis points)').fill('');await expect(run).toBeDisabled();
 await page.getByLabel('Maximum increase (basis points)').fill('0');await expect(run).toBeEnabled();
 await page.getByLabel('First file',{exact:true}).setInputFiles({name:'real.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,1.00')});
 await expect(page.getByText(/First file: 1 records/)).toBeVisible();await expect(run).toBeDisabled();
 await expect(page.getByLabel('First declared currency')).toHaveValue('');await expect(page.getByLabel('Second declared currency')).toHaveValue('');
 await expect(page.getByLabel('First cost unit')).toHaveValue('');await expect(page.getByLabel('Second cost unit')).toHaveValue('');
 await expect(page.getByLabel('I verified a shared exact SKU namespace')).not.toBeChecked();
});

test('audit: changing Studio identity mapping requires renewed namespace confirmation',async({page})=>{
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();
 const verified=page.getByLabel('I verified this SKU uses the merchant namespace');await expect(verified).toBeChecked();
 await page.getByLabel('SKU / identifier').last().selectOption('GTIN');await expect(verified).not.toBeChecked();
 await page.getByLabel('SKU / identifier').last().selectOption('SKU');await verified.check();
 await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'new-baseline.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,5.00')});
 await expect(page.getByText('1 rows · 2 columns')).toBeVisible();await expect(verified).toHaveCount(0);
 // Replacing a synthetic source clears the entire example. A subsequent real-to-real
 // replacement must still invalidate the retained real supplier's prior trust.
 await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();
 await page.getByLabel('Supplier files').setInputFiles({name:'real-supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,6.00')});
 await expect(verified).not.toBeChecked();await verified.check();
 await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:'replacement-baseline.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,5.00\n002,7.00')});
 await expect(page.getByText('2 rows · 2 columns')).toBeVisible();await expect(verified).not.toBeChecked();
});

test('audit: unsupported file extension fails with actionable retry; preview remains bounded',async({page})=>{
 await page.goto('/tools/duplicate-sku-finder/?controls=all');const input=page.getByLabel('First file',{exact:true});
 await input.setInputFiles({name:'not-a-csv.txt',mimeType:'text/plain',buffer:Buffer.from('SKU\n001')});
 await expect(page.getByRole('alert').filter({hasText:'Choose a CSV or XLSX file'})).toBeVisible();
 const sku='A'.repeat(6000);await input.setInputFiles({name:'data.csv',mimeType:'text/csv',buffer:Buffer.from('SKU\n'+sku+'\n'+sku)});
 await page.getByLabel('First identity column').selectOption('SKU');await page.getByRole('button',{name:'Run analysis',exact:true}).click();
 await expect(page.getByRole('region',{name:'Tool results'})).toContainText('full evidence in report');
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download report'}).click()]);
 expect(download.suggestedFilename()).toBe('catalog-tool-report.json');
});

test('audit: homepage scroll scenes keep fractional geometry, native page movement and stop writing at rest',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const scene=page.locator('.cost-comparison'),slider=scene.getByRole('slider');
 await expect(scene).toHaveAttribute('data-scene-mode','scroll');
 const start=await slider.evaluate(e=>{const r=e.getBoundingClientRect();return scrollY+r.top+r.height/2-innerHeight*.68-190});
 await page.evaluate(y=>scrollTo(0,y),start);await expect(slider).toHaveAttribute('aria-valuenow','0');
 const trace=await page.evaluate(async y=>{
  const el=document.querySelector<HTMLElement>('.comparison-window')!;let prev=0;const intervals:number[]=[];let fractional=false;
  for(let i=0;i<72;i++){
   await new Promise<void>(resolve=>requestAnimationFrame(t=>{if(prev)intervals.push(t-prev);prev=t;scrollTo(0,y+i*4);const v=parseFloat(el.style.getPropertyValue('--split'));fractional||=Number.isFinite(v)&&v%1!==0;resolve()}));
  }
  intervals.sort((a,b)=>a-b);return {fractional,scroll:scrollY,median:intervals[Math.floor(intervals.length/2)],p95:intervals[Math.floor(intervals.length*.95)]};
 },start);
 console.log('AUDIT_SCROLL_FRAME_PACING '+JSON.stringify(trace));expect(trace.fractional).toBe(true);expect(trace.scroll).toBeGreaterThan(start+250);expect(trace.p95).toBeLessThan(100);
 await page.evaluate(y=>scrollTo(0,y+380),start);await expect(slider).toHaveAttribute('aria-valuenow','100');
 await expect.poll(()=>slider.evaluate(e=>parseFloat((e as HTMLElement).style.getPropertyValue('--split')))).toBe(100);
 const writes=await scene.evaluate(async e=>{let count=0;const observer=new MutationObserver(records=>{count+=records.length});observer.observe(e,{attributes:true,subtree:true,attributeFilter:['style','data-scene-progress','aria-valuenow']});await new Promise(resolve=>setTimeout(resolve,350));observer.disconnect();return count});expect(writes).toBe(0);
 await slider.focus();await page.keyboard.press('Home');await expect(slider).toHaveAttribute('aria-valuenow','0');await page.keyboard.press('ArrowRight');await expect(slider).toHaveAttribute('aria-valuenow','1');
});

test('public route metadata preserves existing navigation and sitemap', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/help/');
  await expect(page.locator('main h1')).toHaveText('Help & workflow guide');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(directorySize+5);
  expect(sitemap).not.toContain('/studio/');
  expect(sitemap).not.toContain('/learn/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/help\/$/);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', /\/help\/$/);
});

test('maintenance release preserves existing static production screenshots', async () => {
  test.skip(process.env.GITHUB_REF_NAME !== 'maintained-discovery-20261206', 'One-time before/after deployment check; reusable script in scripts/verify-visual-parity.mjs.');
  test.setTimeout(360_000);
  const { execFileSync, spawn } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const path = await import('node:path');
  const baseline = 'bb2e9517d838cd859d9712410281dfa761b82fe2';
  const dir = mkdtempSync(path.join(tmpdir(), 'catalog-parity-'));
  const checkout = path.join(dir, 'baseline');
  const run = (command: string, args: string[], cwd = process.cwd()) => execFileSync(command, args, { cwd, stdio: 'inherit', timeout: 90_000 });
  let server: ReturnType<typeof spawn> | undefined;
  try {
    run('git', ['fetch', '--depth=1', 'origin', baseline]);
    run('git', ['worktree', 'add', '--detach', checkout, baseline]);
    run('npm', ['ci', '--ignore-scripts'], checkout);
    run('npm', ['run', 'build'], checkout);
    server = spawn('python3', ['-m', 'http.server', '4174', '--bind', '127.0.0.1', '--directory', path.join(checkout, 'out')], { stdio: 'ignore' });
    await expect.poll(async () => { try { return (await fetch('http://127.0.0.1:4174/')).ok; } catch { return false; } }).toBe(true);
    execFileSync('node', ['scripts/verify-visual-parity.mjs'], { stdio: 'inherit', timeout: 240_000, env: { ...process.env, CATALOG_BASELINE_URL: 'http://127.0.0.1:4174' } });
  } finally {
    server?.kill();
    try { run('git', ['worktree', 'remove', '--force', checkout]); } finally { rmSync(dir, { recursive: true, force: true }); }
  }
});

test.describe('classic scrollbar without a gutter',()=>{
 test('neutral thumb overlays actual page pixels and native scrolling remains responsive',async({baseURL})=>{
  const browser=await chromium.launch({ignoreDefaultArgs:['--hide-scrollbars'],...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:process.platform==='win32'?[]:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}:{})});
  const page=await browser.newPage({baseURL});
  try{
  await page.setViewportSize({width:1280,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const rail=page.locator('.page-scrollbar');
  await expect(rail).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('scrollbar-width','none');
  const thumb=rail.locator('.page-scrollbar-thumb');
  await expect(thumb).toBeVisible();
  await expect(rail).toHaveCSS('pointer-events','none');
  await expect(thumb).toHaveCSS('background-color',await page.evaluate(()=>{const probe=document.createElement('span');probe.style.color='GrayText';document.body.append(probe);const color=getComputedStyle(probe).color;probe.remove();return color}));
  await expect(rail).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  expect(await page.evaluate(()=>document.documentElement.clientWidth)).toBe(1280);
  await expect.poll(()=>thumb.evaluate(el=>Math.abs(el.getBoundingClientRect().height-Math.max(24,innerHeight*innerHeight/document.documentElement.scrollHeight)))).toBeLessThan(1);
  await page.mouse.move(100,100);
  await page.evaluate(()=>document.fonts.ready);
  // Compare the painted edge with the same underlying page and the scrollbar
  // temporarily invisible. The bottom of the track must be pixel-transparent,
  // and the visible native thumb must actually change pixels near the top.
  const clip={x:1264,y:0,width:16,height:800};
  const shown=await page.screenshot({clip});
  await rail.evaluate(el=>{(el as HTMLElement).style.visibility='hidden'});
  const bare=await page.screenshot({clip});
  await rail.evaluate(el=>{(el as HTMLElement).style.removeProperty('visibility')});
  const pixels=await page.evaluate(async({shown,bare})=>{
   async function decode(value:string){
    const image=await createImageBitmap(new Blob([Uint8Array.from(atob(value),c=>c.charCodeAt(0))],{type:'image/png'}));
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0);return ctx.getImageData(0,0,image.width,image.height).data;
   }
   const a=await decode(shown),b=await decode(bare);let thumb=0,track=0;
   for(let i=0;i<a.length;i+=4){const y=Math.floor(i/4/16);const changed=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>5;if(changed){if(y<120)thumb++;if(y>240)track++}}
   return {thumb,track};
  },{shown:shown.toString('base64'),bare:bare.toString('base64')});
  expect(pixels.thumb).toBeGreaterThan(20);
  expect(pixels.track).toBeLessThan(20);
  // Drag the visible thumb; the page itself continues to scroll natively.
  await page.mouse.move(1277,12);await page.mouse.down();await page.mouse.move(1277,170,{steps:8});await page.mouse.up();
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(500);
  await page.bringToFront();await page.mouse.move(500,300);
  // Send Home to the document, not the captured scrollbar or an offscreen link.
  await page.locator('body').focus();
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(500);
  await page.keyboard.press('Home');
  await expect.poll(()=>page.evaluate(()=>document.hasFocus())).toBe(true);
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
  await expect.poll(()=>thumb.evaluate(el=>el.getBoundingClientRect().top)).toBe(0);
  await page.mouse.wheel(0,600);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(400);
  await expect.poll(()=>thumb.evaluate(el=>Math.abs(el.getBoundingClientRect().top-scrollY/(document.documentElement.scrollHeight-innerHeight)*(innerHeight-el.getBoundingClientRect().height)))).toBeLessThanOrEqual(1);
  await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');await expect(rail).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.clientWidth)).toBe(1280);
  await page.emulateMedia({forcedColors:'active'});
  await expect(rail).toBeHidden();await expect(page.locator('html')).not.toHaveCSS('scrollbar-width','none');
  }finally{await browser.close()}
 });
});

test('initial HTML eliminates the desktop gutter before hydration; no-script fallback remains native',async({browser,baseURL})=>{
 const context=await browser.newContext({baseURL,viewport:{width:1280,height:800}});
 try{
  const page=await context.newPage();
  await page.route('**/*.js',route=>route.abort());
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-page-scrollbar','');
  await expect(page.locator('html')).toHaveCSS('scrollbar-width','none');
  expect(await page.evaluate(()=>document.documentElement.clientWidth)).toBe(1280);
 }finally{await context.close()}
 const fallback=await browser.newContext({baseURL,javaScriptEnabled:false});
 try{
  const page=await fallback.newPage();await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scrollbar-width','auto');
  await expect(page.locator('.page-scrollbar')).toBeHidden();
 }finally{await fallback.close()}
});

test('workflow preview: keyboard, explicit file mappings, blocked run and responsive layout',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await page.goto('/studio/?controls=all#workflow-studio');
 const panel=page.locator('section[aria-labelledby="workflow-title"]');
 test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await openWorkflowSettings(panel);
 await expect(panel).toBeVisible();
 await expect(panel.getByRole('button',{name:'Run workflow',exact:true})).toBeEnabled();
 await panel.getByRole('button',{name:'Move VALIDATE_INPUTS earlier'}).focus();await page.keyboard.press('Enter');
 await expect(panel.getByRole('alert')).toContainText('dependency order');
 const observed:string[]=[];page.on('request',r=>observed.push(r.url()+' '+(r.postData()??'')));
 const files=['sku,cost,currency\nPRIVATE_WORKFLOW_SENTINEL,20.00,USD\nA004,0.00,USD','sku,cost,currency\nPRIVATE_WORKFLOW_SENTINEL,23.00,USD\nA004,2.00,USD'];
 const slotPanels=panel.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 for(let i=0;i<2;i++){
  const slot=slotPanels.nth(i);
  await slot.locator('input[type=file]').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from(files[i])});
  await expect(slot.getByText('2 rows parsed.')).toBeVisible();
  await slot.getByLabel('SKU',{exact:true}).selectOption('sku');await slot.getByLabel('COST',{exact:true}).selectOption('cost');
  await slot.getByLabel('Identity namespace').fill('fixture');await slot.getByLabel('Verified shared SKU namespace').check();await slot.getByLabel('Confirm mapping, identity, currency and unit').check();
 }
 await panel.getByRole('button',{name:'Run workflow',exact:true}).click();
 await expect(panel.getByRole('status').first()).toContainText('BLOCKED');
 await expect(panel.getByText(/^BLOCK MAX_INCREASE:/)).toBeVisible();
 const healthRow=panel.getByRole('row').filter({hasText:'MAX_INCREASE · RUN_POLICIES'});
 await expect(healthRow).toHaveCount(1);
 const inspect=healthRow.getByRole('button',{name:'Inspect source row 3',exact:true});
 await expect(inspect).toBeVisible();await inspect.focus();await page.keyboard.press('Enter');
 await expect(panel.getByRole('heading',{name:'Source record 3'})).toBeFocused();
 await panel.getByRole('button',{name:'Close source record'}).focus();await page.keyboard.press('Enter');
 await expect(panel.getByRole('heading',{name:'Source record 3'})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(observed.join(' ')).not.toContain('PRIVATE_WORKFLOW_SENTINEL');
 await page.reload();await expect(panel.getByText('2 rows parsed.')).toHaveCount(0);
});

test('visual evidence: existing hero, directory and studio desktop/mobile',async({page})=>{
 const prefix=process.env.CE_SCREENSHOT_PREFIX;test.skip(!prefix,'Visual evidence capture is opt-in');
 const timings:unknown[]=[];mkdirSync('artifacts/visual',{recursive:true});
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const [label,width,height] of [['desktop',1440,900],['mobile',360,800]] as const){
  await page.setViewportSize({width,height});
  for(const [route,name] of [['/','hero'],['/tools/','tools'],['/studio/','studio']] as const){
   await page.goto(route);await page.evaluate(()=>document.fonts.ready);if(name==='hero'&&label==='desktop'&&prefix?.startsWith('v13-'))await expect(page.locator('.liquid-rim-light')).toHaveAttribute('d',/^M.*C.*Z$/);await page.screenshot({path:'artifacts/visual/'+prefix+'-'+label+'-'+name+'.png',animations:'disabled'});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
   timings.push({label,route,metrics:await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;return {domContentLoaded:n.domContentLoadedEventEnd,load:n.loadEventEnd,transferSize:n.transferSize}})});
  }
 }
 writeFileSync('artifacts/visual/'+prefix+'-timings.json',JSON.stringify(timings,null,2));
});

test('workflow preview: recipe config consent, revision collision and clear across tabs',async({page,context})=>{
 await page.goto('/studio/?controls=all#workflow-studio');
 const panel=page.locator('section[aria-labelledby="workflow-title"]');test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await openWorkflowSettings(panel);
 const save=panel.getByRole('button',{name:'Save recipe configuration'});
 await expect(save).toBeDisabled();
 await panel.getByLabel('Save configuration on this device',{exact:false}).check();
 await save.click();await expect(panel.getByRole('alert')).toContainText('Configuration saved');
 const second=await context.newPage();await second.goto('/studio/?controls=all#workflow-studio');
 const other=second.locator('section[aria-labelledby="workflow-title"]');await openWorkflowSettings(other);
 await other.getByRole('button',{name:'List saved revisions'}).click();
 await other.getByRole('button',{name:'Supplier catalog workflow revision 1',exact:true}).click();
 await panel.getByLabel('Recipe name').fill('First tab edit');await save.click();
 await expect(panel.getByRole('alert')).toContainText('Configuration saved');
 await other.getByLabel('Recipe name').fill('Stale tab edit');await other.getByLabel('Save configuration on this device',{exact:false}).check();
 await other.getByRole('button',{name:'Save recipe configuration'}).click();
 await expect(other.getByRole('alert')).toContainText('Revision conflict');
 page.once('dialog',dialog=>dialog.accept());
 await panel.getByRole('link',{name:/Just need a one-time/}).click();await openStudioSettings(page);await page.getByRole('button',{name:'Clear all local data',exact:true}).click();
 await expect(other.getByRole('alert')).toContainText('Local workflow reset');
 await other.getByRole('button',{name:'List saved revisions'}).click();
 await expect(other.getByRole('button',{name:'Supplier catalog workflow revision 1',exact:true})).toHaveCount(0);
 await second.close();
});

test('workflow preview: quota transaction failure preserves previously saved configuration',async({page})=>{
 await page.goto('/studio/?controls=all#workflow-studio');const panel=page.locator('section[aria-labelledby="workflow-title"]');test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await openWorkflowSettings(panel);
 await panel.getByLabel('Save configuration on this device',{exact:false}).check();
 await panel.getByRole('button',{name:'Save recipe configuration'}).click();await expect(panel.getByRole('alert')).toContainText('Configuration saved');
 await page.evaluate(()=>{IDBObjectStore.prototype.add=function(){throw new DOMException('Synthetic quota failure','QuotaExceededError')}});
 await panel.getByLabel('Recipe name').fill('Quota test draft');await panel.getByRole('button',{name:'Save recipe configuration'}).click();
 await expect(panel.getByRole('alert')).toContainText('Synthetic quota failure');
 await page.reload();await openWorkflowSettings(panel);await panel.getByRole('button',{name:'List saved revisions'}).click();
 await expect(panel.getByRole('button',{name:'Supplier catalog workflow revision 1',exact:true})).toBeVisible();
 await expect(panel.getByRole('button',{name:'Quota test draft revision 2',exact:true})).toHaveCount(0);
});

test('workflow preview: batch jobs require separate fresh review even with identical inputs',async({page})=>{
 test.setTimeout(60000); // Two worker jobs and a separate recomputation, including browser interactions.
 await page.goto('/studio/?controls=all#workflow-studio');const panel=page.locator('section[aria-labelledby="workflow-title"]');test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 const slots=panel.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 for(let i=0;i<2;i++){
  const slot=slots.nth(i);
  await slot.locator('input[type=file]').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from('sku,cost\nITEM,'+(i?'23.00':'20.00'))});
  await expect(slot.getByText('1 rows parsed.')).toBeVisible();
  await slot.getByLabel('SKU',{exact:true}).selectOption('sku');await slot.getByLabel('COST',{exact:true}).selectOption('cost');
  await slot.getByLabel('Identity namespace').fill('fixture');await slot.getByLabel('Verified shared SKU namespace').check();await slot.getByLabel('Confirm mapping, identity, currency and unit').check();
 }
 await openDetails(panel.locator('.workflow-batch'));
 console.info('BATCH_FIXTURE_BINDINGS_CONFIRMED');
 await panel.getByRole('button',{name:'Queue current bindings'}).click();
 await panel.getByRole('button',{name:'Queue current bindings'}).click();
 await panel.getByRole('button',{name:'Start queue'}).click();
 await expect(panel.getByRole('cell',{name:'WAITING_REVIEW',exact:true})).toHaveCount(2,{timeout:15000});
 console.info('BATCH_TWO_JOBS_WAITING_REVIEW');
 const reviewAction=panel.getByRole('button',{name:'Recompute current bindings for individual review'}).first();
 expect(await reviewAction.evaluate(e=>{const cell=e.closest('td')!.getBoundingClientRect(),b=e.getBoundingClientRect();return b.left>=cell.left&&b.right<=cell.right&&b.top>=cell.top&&b.bottom<=cell.bottom})).toBe(true);
 await reviewAction.click({timeout:10000});
 await expect(panel.getByRole('heading',{name:'Review individual run · batch job 1'})).toBeVisible({timeout:15000});
 console.info('BATCH_FIRST_JOB_RECOMPUTED');
 await panel.getByLabel('I reviewed this exact result').check();
 await panel.getByRole('button',{name:'Confirm fresh review'}).click();
 await expect(panel.getByRole('cell',{name:'COMPLETED',exact:true})).toHaveCount(1);
 await expect(panel.getByRole('cell',{name:'WAITING_REVIEW',exact:true})).toHaveCount(1);
});

test('workflow preview: explicit same-origin supplier comparison handoff',async({page,context})=>{
 await page.goto('/tools/supplier-price-comparator/?controls=all');
 await page.getByRole('button',{name:'Load example'}).click();
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.locator('#tool-result')).toBeVisible();
 await expect(page.getByRole('button',{name:'Send inputs to Workflow Studio (local draft)'})).toHaveCount(0);
 await page.goto('/tools/supplier-price-comparator/?controls=all');
 for(const [index,side] of ['First','Second'].entries()){
  await page.getByLabel(side+' file',{exact:true}).setInputFiles({name:side+'.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,'+(index?'23.00':'20.00'))});
  await page.getByLabel(side+' identity column').selectOption('SKU');
  await page.getByLabel(side+' price column').selectOption('Cost');
 }
 await page.getByRole('button',{name:'Run analysis'}).click();
 await expect(page.locator('#tool-result')).toContainText('1 common items');
 const send=page.getByRole('button',{name:'Send inputs to Workflow Studio (local draft)'});
 test.skip(!await send.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await expect(send).toBeVisible();
 const opened=context.waitForEvent('page');await send.click();const studio=await opened;
 await expect(studio.locator('section[aria-labelledby="workflow-title"]').getByRole('alert')).toContainText('Local inputs received');
 expect(new URL(studio.url()).pathname).toBe('/studio/');expect(new URL(studio.url()).search).toBe('');expect(new URL(studio.url()).hash).toBe('#workflow-studio');
 const confirms=studio.locator('section[aria-labelledby="workflow-title"]').getByLabel('Confirm mapping, identity, currency and unit');
 await expect(confirms).toHaveCount(2);await expect(confirms.first()).not.toBeChecked();await expect(confirms.last()).not.toBeChecked();await studio.close();
});

test('workflow preview: keyboard review, portable export, safe import and stale health',async({page,context})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const observed:string[]=[];page.on('request',r=>observed.push(r.url()+' '+(r.postData()??'')));
 await page.goto('/studio/?controls=all#workflow-studio');const panel=page.locator('section[aria-labelledby="workflow-title"]');
 test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await openWorkflowSettings(panel);
 const slotPanels=panel.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 const {createHash}=await import('node:crypto');
 const hashes:string[]=[];
 async function key(control:ReturnType<typeof panel.getByRole>,press='Space'){await control.focus();await page.keyboard.press(press)}
 await key(panel.getByLabel('SIMULATE',{exact:true}),'Space');
 // The file chooser is supplied by Playwright; all form and review controls use keyboard.
 for(let i=0;i<2;i++){
  const slot=slotPanels.nth(i),content=Buffer.from('sku,cost\nKEYBOARD_PRIVATE_SENTINEL,'+(i?'23.00':'20.00'));
  hashes.push(createHash('sha256').update(content).digest('hex'));
  await slot.locator('input[type=file]').setInputFiles({name:'PRIVATE_FILENAME_901.csv',mimeType:'text/csv',buffer:content});
  await expect(slot.getByText('1 rows parsed.')).toBeVisible();
  await key(slot.getByLabel('SKU',{exact:true}),'ArrowDown');await key(slot.getByLabel('COST',{exact:true}),'End');
  await slot.getByLabel('Identity namespace').focus();await page.keyboard.type('keyboard-fixture');
  await key(slot.getByLabel('Verified shared SKU namespace'));await key(slot.getByLabel('Confirm mapping, identity, currency and unit'));
 }
 await key(panel.getByRole('button',{name:'Run workflow',exact:true}),'Enter');
 await expect(panel.getByRole('heading',{name:'Catalog Health',exact:true})).toBeVisible();
 await expect(panel.getByText('2 of 2 source records evaluated.')).toBeVisible();
 await key(panel.getByRole('combobox',{name:'Offer for KEYBOARD_PRIVATE_SENTINEL'}),'Home');
 await expect(panel.getByRole('heading',{name:'Catalog Health',exact:true})).toHaveCount(0);
 await key(panel.getByRole('button',{name:'Run workflow',exact:true}),'Enter');
 await expect(panel.getByRole('heading',{name:'Catalog Health',exact:true})).toBeVisible();
 await key(panel.getByLabel('I reviewed this exact result'));
 // Explicit selected offer may trigger a warning in the inherited engine.
 await key(panel.getByLabel('Acknowledge all warnings and exclusions'));
 await key(panel.getByRole('button',{name:'Confirm fresh review'}),'Enter');
 await expect(panel.getByRole('status').first()).toContainText('REVIEWED');
 const [download]=await Promise.all([page.waitForEvent('download'),key(panel.getByRole('button',{name:'Download configuration JSON'}),'Enter')]);
 const portable=readFileSync((await download.path())!,'utf8');
 for(const secret of ['KEYBOARD_PRIVATE_SENTINEL','PRIVATE_FILENAME_901.csv',...hashes,'approval','runDigest'])expect(portable).not.toContain(secret);
 expect(observed.filter(r=>!r.startsWith('http://127.0.0.1:4173/')&&!r.startsWith('blob:'))).toEqual([]);
 for(const secret of ['KEYBOARD_PRIVATE_SENTINEL','PRIVATE_FILENAME_901.csv',...hashes])expect(observed.join(' ')).not.toContain(secret);
 await key(panel.getByLabel('Save configuration on this device',{exact:false}));
 await key(panel.getByRole('button',{name:'Save recipe configuration'}),'Enter');
 await expect(panel.getByRole('alert')).toContainText('Configuration saved');
 for(const invalid of [portable.replace('"schemaVersion":1','"schemaVersion":999'),'{"__proto__":{"x":1}}']){
  await panel.getByLabel('Import recipe JSON').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(invalid)});
  await expect(panel.getByRole('alert')).toContainText(/Unsupported|Forbidden/);
  await expect(panel.getByRole('button',{name:'Supplier catalog workflow revision 1'})).toBeVisible();
 }
 await panel.getByLabel('Import recipe JSON').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(portable)});
 await expect(panel.getByRole('alert')).toContainText('rebind and confirm');
 await expect(panel.getByText('1 rows parsed.')).toHaveCount(0);
 await panel.getByRole('button',{name:'Queue current bindings'}).click();
 await expect(panel.getByRole('cell',{name:'QUEUED',exact:true})).toBeVisible();
 await page.close();
 const reopened=await context.newPage();await reopened.goto('/studio/?controls=all#workflow-studio');
 const fresh=reopened.locator('section[aria-labelledby="workflow-title"]');
 await expect(fresh.getByText('1 rows parsed.')).toHaveCount(0);
 await expect(fresh.getByRole('cell',{name:'QUEUED',exact:true})).toHaveCount(0);
 await expect(fresh.getByText('Nothing runs after closing this tab.',{exact:false})).toBeVisible();
 await reopened.close();
});

test('workflow preview: active parsing cancellation and bounded large review',async({page},testInfo)=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:360,height:800});
 await page.goto('/studio/?controls=all#workflow-studio');const panel=page.locator('section[aria-labelledby="workflow-title"]');
 test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow development flag is false');
 await openWorkflowSettings(panel);
 const slots=panel.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 const big=Buffer.from('sku,cost\n'+Array.from({length:10000},(_,i)=>'SKU'+i+',20.00').join('\n'));
 // Hold the actual worker request for a deterministic cancellation window; the real Worker is still created and terminated.
 await page.evaluate(()=>{const native=Worker.prototype.postMessage;
  Object.defineProperty(Worker.prototype,'postMessage',{value:function(this:Worker,...args:unknown[]){const owner=this;setTimeout(()=>Reflect.apply(native,owner,args),750)},configurable:true});
 });
 await slots.first().locator('input[type=file]').setInputFiles({name:'large.csv',mimeType:'text/csv',buffer:big});
 const cancel=panel.getByRole('button',{name:'Cancel active work'});
 await expect(cancel).toBeEnabled();const start=Date.now();await cancel.click();
 await expect(panel.getByRole('status').first()).toContainText('CANCELLED');
 const cancelMs=Date.now()-start;expect(cancelMs).toBeLessThan(1000);
 await page.waitForTimeout(850);await expect(panel.getByText('10000 rows parsed.')).toHaveCount(0);
 await page.reload();
 // Dispatch a genuine parser work message and immediately cancel via the actual UI
 // handler. Record the actual native terminate interval, not a simulated timer.
 await page.evaluate(()=>{
  const send=Worker.prototype.postMessage,stop=Worker.prototype.terminate;
  const state={began:0,terminated:0};
  Object.defineProperty(window,'__ceCancelEvidence',{value:state,configurable:true});
  Object.defineProperty(Worker.prototype,'postMessage',{value:function(this:Worker,...args:unknown[]){
   Reflect.apply(send,this,args);
   if((args[0] as {operation?:string})?.operation==='parse'){
    state.began=performance.now();
    const button=[...document.querySelectorAll<HTMLButtonElement>('section[aria-labelledby="workflow-title"] button')].find(b=>b.textContent==='Cancel active work');
    button?.click();
   }
  },configurable:true});
  Worker.prototype.terminate=function(){if(state.began&&!state.terminated)state.terminated=performance.now();return stop.call(this)};
 });
 await slots.first().locator('input[type=file]').setInputFiles({name:'real-cancel.csv',mimeType:'text/csv',buffer:big});
 await expect(panel.getByRole('status').first()).toContainText('CANCELLED');
 const nativeCancel=await page.evaluate(()=>{const e=(window as unknown as {__ceCancelEvidence:{began:number;terminated:number}}).__ceCancelEvidence;return e.terminated-e.began});
 expect(nativeCancel).toBeGreaterThanOrEqual(0);expect(nativeCancel).toBeLessThan(1000);
 await openWorkflowSettings(panel);await panel.getByLabel('Recipe name').fill('Edited after cancellation');
 await expect(panel.getByRole('status').first()).toContainText('DRAFT');
 await expect(panel.getByText('10000 rows parsed.')).toHaveCount(0);
 await page.reload();
 for(let i=0;i<2;i++){
  const slot=slots.nth(i);
  await slot.locator('input[type=file]').setInputFiles({name:'large.csv',mimeType:'text/csv',buffer:i?Buffer.from(big.toString().replaceAll('20.00','23.00')):big});
  await expect(slot.getByText('10000 rows parsed.')).toBeVisible();
  await slot.getByLabel('SKU',{exact:true}).selectOption('sku');await slot.getByLabel('COST',{exact:true}).selectOption('cost');
  await slot.getByLabel('Identity namespace').fill('large-fixture');await slot.getByLabel('Verified shared SKU namespace').check();await slot.getByLabel('Confirm mapping, identity, currency and unit').check();
 }
 const started=Date.now();await panel.getByRole('button',{name:'Run workflow',exact:true}).click();
 await expect(panel.getByRole('heading',{name:'Review individual run',exact:true})).toBeVisible({timeout:30000});
 const elapsed=Date.now()-started;
 const table=panel.locator('table').first();await expect(table.locator('tbody tr')).toHaveCount(100);
 await panel.getByRole('button',{name:'Next',exact:true}).click();await expect(table.getByRole('cell',{name:'SKU100',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 const timing=JSON.stringify({cancelMs,nativeCancel,elapsed,sourceRecords:20000,viewport:'360x800'});
 mkdirSync('artifacts/visual',{recursive:true});writeFileSync('artifacts/visual/workflow-timing.json',timing);
 console.info('WORKFLOW_BROWSER_TIMING '+timing);
 await testInfo.attach('workflow-timing',{body:timing,contentType:'application/json'});
});

test('workflow preview: old static build rollback preserves old Studio and new configuration',async({page})=>{
 const baselineRoot=process.env.CE_BASELINE_EXPORT;
 test.skip(!baselineRoot,'Original static build required for rollback test');
 await page.goto('/studio/?controls=all#workflow-studio');
 const panel=page.locator('section[aria-labelledby="workflow-title"]');
 await expect(panel).toBeVisible();await openWorkflowSettings(panel);
 await panel.getByLabel('Recipe name').fill('Rollback configuration');
 await panel.getByLabel('Save configuration on this device',{exact:false}).check();
 await panel.getByRole('button',{name:'Save recipe configuration'}).click();
 await expect(panel.getByRole('alert')).toContainText('Configuration saved');
 await page.route('http://127.0.0.1:4173/**',async route=>{
  const pathname=decodeURIComponent(new URL(route.request().url()).pathname);
  let file=resolve(baselineRoot!,'.'+pathname),root=resolve(baselineRoot!);
  if(!file.startsWith(root+sep)&&file!==root){await route.abort();return}
  if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');
  if(!existsSync(file)){await route.fulfill({status:404,body:'Not found'});return}
  await route.fulfill({path:file});
 });
 await page.reload();await expect(panel).toHaveCount(0);
 await page.getByRole('button',{name:'Load synthetic demo'}).click();
 await page.getByRole('button',{name:'Reconcile & run checks'}).click();
 await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.unrouteAll();await page.reload();
 await expect(panel).toBeVisible();await openWorkflowSettings(panel);
 await panel.getByRole('button',{name:'List saved revisions'}).click();
 await expect(panel.getByRole('button',{name:'Rollback configuration revision 1',exact:true})).toBeVisible();
 await panel.getByRole('button',{name:'Rollback configuration revision 1',exact:true}).click();
 await expect(panel.getByRole('alert')).toContainText('rebind and confirm');
 page.once('dialog',d=>d.accept());
 await panel.getByRole('button',{name:'Clear workflow project configuration'}).click();
 await expect(panel.getByRole('alert')).toContainText('Workflow project configuration deleted');
 await panel.getByRole('button',{name:'List saved revisions'}).click();
 await expect(panel.getByRole('button',{name:'Rollback configuration revision 1',exact:true})).toHaveCount(0);
});

test('V1.1 public hardening: reviewed catalog and history data never enters network requests',async({page,context})=>{
 const traffic:string[]=[];const errors:string[]=[];
 context.on('request',r=>traffic.push(r.url()+' '+(r.postData()??'')+' '+JSON.stringify(r.headers())));
 page.on('pageerror',e=>errors.push(e.message));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all');
 const key='V11_PRIVATE_ROW_SENTINEL_84217',base=Buffer.from('SKU,Cost,Title\n'+key+',20.00,Private title 98723'),supplier=Buffer.from('SKU,Cost,Title\n'+key+',23.00,Private title 98723');
 const {createHash}=await import('node:crypto');const hash=(v:Buffer)=>createHash('sha256').update(v).digest('hex');
 const privateValues=[key,'Private title 98723','SECRET_BASE_84217.csv','SECRET_SUPPLIER_84217.csv',hash(base),hash(supplier),'PRIVATE_PROJECT_84217'];
 await page.getByLabel('Baseline CSV/XLSX').setInputFiles({name:privateValues[2],mimeType:'text/csv',buffer:base});
 await expect(page.getByText('1 rows · 3 columns')).toBeVisible();
 await page.getByLabel('Supplier files').setInputFiles({name:privateValues[3],mimeType:'text/csv',buffer:supplier});
 await expect(page.getByText('1 rows · 3 columns')).toHaveCount(2);
 await page.getByLabel('I verified this SKU uses the merchant namespace').press('Space');
 await page.getByLabel('Enable optional Catalog Intelligence').press('Space');
 await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');
 await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.getByText('Field lineage and policy results').press('Enter');
 await expect(page.getByRole('region',{name:'Changed field lineage'})).toBeVisible();
 const lineage=page.getByRole('button',{name:'Download intelligence diagnostics'});
 const [report]=await Promise.all([page.waitForEvent('download'),lineage.press('Enter')]);
 expect(readFileSync((await report.path())!,'utf8')).toContain(key);
 await openStudioSettings(page);await page.getByLabel('Project name').fill(privateValues[6]);
 await page.getByLabel('I reviewed this exact run').press('Space');
 await page.getByText('Reviewed-run history (optional)').press('Enter');
 await page.getByLabel('I choose to save reviewed history locally.').press('Space');
 await page.getByLabel('I also consent to saving changed-field evidence').press('Space');
 await page.getByRole('button',{name:'Save reviewed summary'}).press('Enter');await expect(page.getByText('1 / 20 records')).toBeVisible();
 await page.getByRole('button',{name:'Save reviewed detail'}).press('Enter');await expect(page.getByText('2 / 20 records')).toBeVisible();
 await page.getByLabel('Earlier record').press('Home');await page.getByLabel('Earlier record').press('ArrowDown');
 await page.getByLabel('Later record').press('End');
 await page.getByRole('button',{name:'Compare history'}).press('Enter');
 await expect(page.getByText('Summary only; detailed evidence not recorded')).toBeVisible();
 const [history]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export this project history'}).press('Enter')]);
 const bundle=JSON.parse(readFileSync((await history.path())!,'utf8'));
 expect(JSON.stringify(bundle)).toContain(key);
 expect(bundle.records.find((r:{evidenceMode:string})=>r.evidenceMode==='SUMMARY')).not.toHaveProperty('details');
 const [record]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export record',exact:true}).first().press('Enter')]);
 expect(JSON.parse(readFileSync((await record.path())!,'utf8')).records).toHaveLength(1);
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear this project history'}).press('Enter');await expect(page.getByText('0 / 20 records')).toBeVisible();
 await page.getByLabel('Restore history bundle JSON').setInputFiles({name:'PRIVATE_BACKUP_84217.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bundle))});
 await expect(page.getByText('2 / 20 records')).toBeVisible();
 privateValues.push('PRIVATE_BACKUP_84217.json',...bundle.records.map((r:{runDigest:string})=>r.runDigest));
 expect(traffic.filter(r=>!r.startsWith('http://127.0.0.1:4173/')&&!r.startsWith('blob:'))).toEqual([]);
 for(const value of privateValues)expect(traffic.join('\n')).not.toContain(value);
 expect(errors).toEqual([]);
});

test('V1.1 public hardening: real IndexedDB history cap and atomic quota rollback',async({page})=>{
 test.setTimeout(120000);
 await page.goto('/studio/?controls=all');await page.getByLabel('Enable optional Catalog Intelligence').check();
 await openStudioSettings(page);await page.getByLabel('Project name').fill('Capacity fixture');await page.getByText('Reviewed-run history (optional)').press('Enter');
 await page.getByLabel('I choose to save reviewed history locally.').check();await page.getByLabel('I also consent to saving changed-field evidence').check();
 const details=Array.from({length:60},(_,i)=>({variantKey:String(i)+'x'.repeat(65000),field:'cost',before:'2000',after:'2300',sourceRef:{source:'synthetic-supplier',hash:'a'.repeat(64),row:i+2,column:'Cost',raw:'23.00',typed:'2300'},ruleIds:['MAX_INCREASE_BPS'],decisionReason:'Synthetic capacity fixture'}));
 const make=(n:number)=>({schemaVersion:1,recordId:'r'+n,localProjectId:'Capacity fixture',savedAt:'2026-12-04T12:00:00Z',runDigest:'b'.repeat(64),baselineHash:'c'.repeat(64),engineVersion:'1.1',adapterVersion:'disabled',policySuiteVersion:1,currency:'USD',summary:{total:60,ready:60,unchanged:0,conflict:0,blocked:0},warnings:0,exclusions:0,status:'REVIEWED',evidenceMode:'DETAIL',configRevision:'c'+n,details});
 const config=(n:number)=>({schemaVersion:1,id:'c'+n,localProjectId:'Capacity fixture',profile:{schemaVersion:1,project:'Capacity fixture',currency:'USD',threshold:'1500',absoluteDelta:'',multiplier:'1/1',offset:'0',sources:[]}});
 const put=async(ns:number[])=>{
  const buffer=Buffer.from(JSON.stringify({schemaVersion:1,records:ns.map(make),configs:ns.map(config)}));
  expect(buffer.length).toBeLessThan(10*1024*1024);
  await page.getByLabel('Restore history bundle JSON').setInputFiles({name:'synthetic-capacity.json',mimeType:'application/json',buffer});
 };
 for(let n=0;n<12;n+=2){await put([n,n+1]);await expect(page.getByText((n+2)+' / 20 records')).toBeVisible({timeout:30000})}
 await put([12]);await expect(page.getByText('13 / 20 records')).toBeVisible({timeout:30000});
 await put([13]);await expect(page.getByText(/Total exceeds 50 MiB/)).toBeVisible({timeout:30000});
 await expect(page.getByText('13 / 20 records')).toBeVisible();
 // A real partial transaction write must roll back both stores on quota failure.
 await page.evaluate(()=>{
  const original=IDBObjectStore.prototype.add;
  IDBObjectStore.prototype.add=function(value:unknown,key?:IDBValidKey){if(this.name==='configs')throw new DOMException('Synthetic browser quota failure','QuotaExceededError');return original.call(this,value,key)};
 });
 // Free one large record so the next transaction reaches actual IDB add rather than the app limit.
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Delete record',exact:true}).first().press('Enter');
 await expect(page.getByText('12 / 20 records')).toBeVisible({timeout:30000});
 await put([14]);await expect(page.getByText(/Synthetic browser quota failure/)).toBeVisible({timeout:30000});
 const state=await page.evaluate(async()=>{const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('catalog-engineering-v1.1-history',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  try{return await new Promise<{records:IDBValidKey[];configs:IDBValidKey[]}>((resolve,reject)=>{const tx=db.transaction(['records','configs'],'readonly'),a=tx.objectStore('records').getAllKeys(),b=tx.objectStore('configs').getAllKeys();tx.oncomplete=()=>resolve({records:a.result,configs:b.result});tx.onerror=()=>reject(tx.error)})}finally{db.close()}
 });
 expect(state.records).toHaveLength(12);expect(state.configs).toHaveLength(12);expect(state.records).not.toContain('r13');expect(state.records).not.toContain('r14');expect(state.configs).not.toContain('c14');
 const [exported]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export record',exact:true}).first().press('Enter')]);
 expect(JSON.parse(readFileSync((await exported.path())!,'utf8')).records).toHaveLength(1);
});

test('workflow preview: scoped configuration clearing preserves V1.1 live review in both tabs',async({page,context})=>{
 await page.goto('/studio/?controls=all');
 const workflow=page.locator('section[aria-labelledby="workflow-title"]');
 test.skip(!await workflow.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow flag is false');
 const second=await context.newPage();await second.goto('/studio/?controls=all');
 for(const tab of [page,second]){await tab.getByRole('button',{name:'Load synthetic demo'}).click();await expect(tab.getByText('2 rows · 8 columns')).toBeVisible();await tab.getByLabel('Enable optional Catalog Intelligence').check();await tab.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(tab.getByText('Eligible for fresh review')).toBeVisible();await tab.getByLabel('I reviewed this exact run').check()}
 for(const tab of [page,second]){await tab.getByRole('link',{name:/Repeat a workflow/}).click();await openWorkflowSettings(tab.locator('#workflow-studio'))}
 await workflow.getByLabel('Save configuration on this device',{exact:false}).check();
 await workflow.getByRole('button',{name:'Save recipe configuration'}).click();await expect(workflow.getByRole('alert')).toContainText('Configuration saved');
 page.once('dialog',d=>d.accept());await workflow.getByRole('button',{name:'Clear workflow project configuration'}).click();
 await expect(workflow.getByRole('alert')).toContainText('Workflow project configuration deleted');
 await expect(second.locator('section[aria-labelledby="workflow-title"]').getByRole('alert')).toContainText('Local workflow reset');
 for(const tab of [page,second]){await tab.getByRole('link',{name:/Just need a one-time/}).click();await expect(tab.getByLabel('I reviewed this exact run')).toBeChecked();await expect(tab.locator('#review').getByRole('button',{name:'Download generic staging CSV'})).toBeEnabled()}
 await second.close();
});

test('V1.1 public hardening: actual intelligence desktop and mobile control visuals',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all');
 await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
 await page.getByLabel('Enable optional Catalog Intelligence').press('Space');
 await page.getByRole('button',{name:'Reconcile & run checks'}).press('Enter');await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.getByText('Field lineage and policy results').press('Enter');
 await page.getByText('Schema and variant diagnostics').press('Enter');
 await page.getByText('Reviewed-run history (optional)').press('Enter');
 const focus=page.getByRole('button',{name:'Inspect baseline variant relationships'});
 for(const [name,width,height] of [['desktop',1440,900],['mobile',360,800]] as const){
  await page.setViewportSize({width,height});await focus.focus();await expect(focus).toBeFocused();
  await expect.poll(()=>focus.evaluate(el=>{const s=getComputedStyle(el);return s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0||s.boxShadow!=='none'})).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  mkdirSync('artifacts/visual',{recursive:true});
  await page.screenshot({path:'artifacts/visual/v11-'+name+'-intelligence.png',animations:'disabled'});
 }
});

test('first-use guidance: tool and Studio explain the next missing action',async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.goto('/tools/duplicate-sku-finder/');
 await expect(page.getByText('Next step: Choose the first file or load the example.')).toBeVisible();
 await page.getByLabel('First file').setInputFiles({name:'catalog.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Title\n001,A\n001,B')});
 await expect(page.getByText('Next step: Select the first identity column in Review settings.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();
 await page.getByLabel('First identity column').selectOption('SKU');
 await expect(page.getByRole('button',{name:'Run analysis'})).toBeEnabled();
 await page.getByRole('button',{name:'Run analysis'}).press('Enter');await expect(page.getByText('1 duplicate or blank groups')).toBeVisible();
 await page.goto('/tools/cost-change-risk-scanner/');await expect(page.getByText('Next step: Choose the first file or load the example.')).toBeVisible();
 await page.getByLabel('First file').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,20.00')});
 await expect(page.getByText('Next step: Choose the second file to compare.')).toBeVisible();
 await page.getByLabel('Second file').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\n001,23.00')});
 await expect(page.getByText('Next step: Select the identity column in both files.')).toBeVisible();
 await page.getByRole('button',{name:'01 Choose files',exact:true}).press('Enter');page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Load example',exact:true}).press('Enter');await expect(page.getByRole('button',{name:'Run analysis'})).toBeEnabled();
 await page.getByRole('button',{name:'Run analysis'}).press('Enter');await expect(page.getByRole('heading',{name:'Review your results'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.goto('/studio/');await expect(page.getByText('Next step: Choose your current catalog or load the synthetic demo.')).toBeVisible();
 await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeEnabled();
 await expect(page.getByText('Next step: Choose your current catalog or load the synthetic demo.')).toHaveCount(0);
});

test('workflow preview: first-use example, explicit review and real-file isolation',async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.goto('/studio/?controls=all');
 const panel=page.locator('section[aria-labelledby="workflow-title"]');test.skip(!await panel.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow feature flag is false');
 const entry=page.getByRole('navigation',{name:'Choose a way to work'});
 await expect(entry.getByRole('link',{name:/One-time catalog update/})).toBeVisible();
 await entry.getByRole('link',{name:/Repeat a workflow/}).press('Enter');await expect(page).toHaveURL(/#workflow-studio$/);
 await panel.getByRole('button',{name:'Load workflow example'}).press('Enter');
 await expect(panel.getByText('Synthetic example active.',{exact:false})).toBeVisible();
 const slots=panel.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 await expect(slots.nth(0).getByText('Loaded: synthetic-catalog.csv',{exact:false})).toBeVisible();
 await expect(slots.nth(1).getByText('Loaded: synthetic-supplier.csv',{exact:false})).toBeVisible();
 const confirmations=panel.getByLabel('Confirm mapping, identity, currency and unit');
 await expect(confirmations.nth(0)).not.toBeChecked();await expect(confirmations.nth(1)).not.toBeChecked();
 await panel.getByRole('button',{name:'Run workflow',exact:true}).press('Enter');await expect(panel.getByRole('status').first()).toContainText('WAITING MAPPING');
 await confirmations.nth(0).check();await confirmations.nth(1).check();
 await panel.getByRole('button',{name:'Run workflow',exact:true}).press('Enter');
 await expect(panel.getByRole('status').first()).toContainText('WAITING REVIEW');
 await expect(panel.getByRole('row').filter({hasText:'A001'})).toContainText('20.00');
 await expect(panel.getByRole('row').filter({hasText:'A001'})).toContainText('23.00');
 await expect(panel.getByRole('button',{name:'Confirm fresh review'})).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await slots.nth(0).locator('input[type=file]').setInputFiles({name:'real-catalog.csv',mimeType:'text/csv',buffer:Buffer.from('sku,cost\nOWN-001,4.00')});
 await expect(slots.nth(0).getByText('Loaded: real-catalog.csv',{exact:false})).toBeVisible();
 await expect(panel.getByText('Synthetic example active.',{exact:false})).toHaveCount(0);
 await expect(panel.getByText('synthetic-supplier.csv',{exact:false})).toHaveCount(0);
 await expect(panel.getByRole('heading',{name:/Review individual run/})).toHaveCount(0);
 await expect(panel.getByText(/Next step: Choose Supplier 1 file/)).toBeVisible();
 await page.reload();await expect(panel.getByText('Loaded: real-catalog.csv',{exact:false})).toHaveCount(0);
});

test('first-use guidance: one-time Studio never mixes synthetic and user files',async({page})=>{
 await page.goto('/studio/?controls=all');await page.getByRole('button',{name:'Load synthetic demo'}).click();
 await expect(page.getByText('Synthetic catalog example active.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.getByLabel('Supplier files').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nREAL-01,3.00')});
 await expect(page.getByText('1 rows · 2 columns')).toBeVisible();
 await expect(page.getByText('Synthetic catalog example active.',{exact:false})).toHaveCount(0);
 await expect(page.getByText('2 rows · 8 columns')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Reconcile & run checks'})).toBeDisabled();
 await expect(page.getByText('Next step: Choose your current catalog or load the synthetic demo.')).toBeVisible();
});

test('first-use instant practice results use the real tool engine on all enabled routes',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const hrefs=await page.locator('.tool-card').evaluateAll(es=>es.map(e=>e.getAttribute('href')!));expect(hrefs).toHaveLength(directorySize);
 for(const href of hrefs){
  await page.goto(href);
  if(['/tools/csv-merger/','/tools/csv-splitter/','/tools/csv-column-mapper/','/tools/csv-to-excel/'].includes(href)){
   await page.getByRole('button',{name:'Load synthetic example'}).click();
   await expect(page.getByRole('heading',{name:'Review prepared output'})).toBeVisible();
   await expect(page.getByText(/Synthetic example\./)).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

   continue;
  }
  await page.getByRole('button',{name:'Try example & see results',exact:true}).click();
  await expect(page.getByRole('button',{name:'Download report',exact:true}),href).toBeVisible();
  await expect(page.getByText(/Synthetic example loaded/),href).toBeVisible();
  await expect(page.locator('#tool-result')).not.toBeEmpty();
  await page.getByRole('link',{name:'Go to result ↓'}).click();await expect(page.locator('#tool-result')).toBeInViewport();
  await expect(page.locator('.tool-workbench').getByRole('alert')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),href).toBeLessThanOrEqual(390);
 }
 await page.goto('/tools/duplicate-sku-finder/');
 await page.getByRole('button',{name:'Try example & see results',exact:true}).click();await expect(page.locator('#tool-result')).toBeVisible();
 await page.getByRole('button',{name:'01 Choose files',exact:true}).click();await page.getByLabel('First file',{exact:true}).setInputFiles({name:'real.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Name\n009,Hat')});
 await expect(page.locator('#tool-result')).toHaveCount(0);await expect(page.getByRole('button',{name:'Run analysis'})).toBeDisabled();
 await page.getByRole('button',{name:'01 Choose files',exact:true}).click();await page.locator('.tool-input-preview summary').click();await expect(page.getByRole('region',{name:'First input preview'}).getByRole('cell',{name:'009',exact:true})).toBeVisible();
});

test('capability artwork stays in distinct lanes and price theme reverses on native scroll',async({page})=>{
 await page.setViewportSize({width:1920,height:900});await page.goto('/');
 for(const width of [1920,1440,768,390,360]){
  await page.setViewportSize({width,height:900});
  for(const art of await page.locator('.capability-art').all()){
   await art.scrollIntoViewIfNeeded();await art.locator("..").hover();await page.waitForTimeout(750);
   const boxes=await art.evaluate(e=>{const b=e.getBoundingClientRect(),chip=e.querySelector('.capability-chip-stack')!.getBoundingClientRect(),result=e.querySelector('.capability-result')!.getBoundingClientRect(),sheet=e.querySelector('.capability-sheet')!.getBoundingClientRect();return {gap:result.top-chip.bottom,sheetBottom:b.bottom-sheet.bottom,side:chip.left-sheet.right}});
   expect(boxes.gap,'stack/result separation').toBeGreaterThan(0);expect(boxes.sheetBottom,'complete table').toBeGreaterThanOrEqual(0);expect(boxes.side,'table/stack separation').toBeGreaterThanOrEqual(0);
  }
 }
 await page.setViewportSize({width:1440,height:900});const stage=page.locator('.specimen-stage');
 const range=await stage.evaluate(e=>{const r=e.getBoundingClientRect(),travel=Math.min(340,innerHeight*.55);return {start:scrollY+r.top+r.height/2-innerHeight*.68-travel/2,travel}});
 const go=async(y:number)=>page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
 const theme=()=>page.evaluate(()=>Number(getComputedStyle(document.body).getPropertyValue('--price-theme')));
 await go(range.start-15);await expect.poll(theme).toBeLessThan(.03);
 await go(range.start+range.travel*.5);await expect.poll(theme).toBeGreaterThan(.4);await expect.poll(theme).toBeLessThan(.6);
 await go(range.start+range.travel+15);await expect.poll(theme).toBeGreaterThan(.97);
 const isolated=await page.evaluate(()=>{
  const value=(selector:string)=>Number(getComputedStyle(document.querySelector(selector)!).getPropertyValue('--local-price-theme'));
  return {story:value('.story-demonstrations'),gallery:value('.instrument-gallery'),hero:value('.signature-hero'),body:Number(getComputedStyle(document.body).getPropertyValue('--price-theme'))};
 });
 expect(isolated.story).toBeCloseTo(isolated.body,2);expect(isolated.gallery).toBeCloseTo(isolated.body,2);expect(isolated.hero).toBe(0);
 await expect.poll(async()=>page.evaluate(async()=>{
  let writes=0;const observer=new MutationObserver(records=>{writes+=records.length});
  observer.observe(document.body,{attributes:true,attributeFilter:['data-price-theme','style']});
  await new Promise(resolve=>setTimeout(resolve,160));observer.disconnect();return writes;
 })).toBe(0);

 await go(range.start-15);await expect.poll(theme).toBeLessThan(.03);
 await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(theme).toBe(0);
});

test('experience rework: first-use modes isolate options and preserve a live one-time draft',async({page})=>{
 await page.goto('/studio/?controls=all');const workflow=page.locator('#workflow-studio');
 test.skip(!await workflow.count()&&process.env.CE_WORKFLOW_EXPECTED!=='true','Workflow flag off');
 await expect(workflow).toBeHidden();
 await expect(page.locator('#guard').getByLabel('Cost multiplier (fraction)')).toBeHidden();
 await expect(page.getByLabel('Baseline CSV/XLSX')).toBeVisible();
 await page.getByRole('button',{name:'Load synthetic demo'}).click();
 await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
 await page.getByRole('link',{name:/Repeat a workflow/}).click();
 await expect(workflow).toBeVisible();await expect(page.locator('.workspace')).toBeHidden();
 await expect(workflow.getByLabel('Recipe name')).toBeHidden();
 await expect(workflow.getByLabel('Baseline file')).toBeVisible();
 await expect(workflow.getByRole('button',{name:'Queue current bindings'})).toBeHidden();
 await workflow.getByText('Customize recipe (optional)',{exact:true}).press('Enter');
 await expect(workflow.getByLabel('Recipe name')).toBeVisible();
 await workflow.getByRole('link',{name:/Just need a one-time/}).click();
 await expect(page.locator('.workspace')).toBeVisible();await expect(workflow).toBeHidden();
 await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
 await page.goBack();await expect(workflow).toBeVisible();
});

test('experience rework: motion chapters reveal progressively and reverse with native scroll',async({page},testInfo)=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await expect(page.locator('.home-page')).toHaveAttribute('data-editorial-motion','active');
 const samples:Record<string,{mid:number,reverse:number,medianMs:number,p95Ms:number}>={};
 for(const scene of await page.locator('[data-feature-scene]').all()){
  const name=(await scene.getAttribute('data-feature-scene'))!;
  const top=await scene.evaluate(e=>e.getBoundingClientRect().top+scrollY);
  const progress=()=>scene.evaluate(e=>Number(getComputedStyle(e).getPropertyValue('--feature-progress')));
  const go=async(y:number)=>page.evaluate(v=>scrollTo({top:v,behavior:'instant'}),y);
  await go(top-970);await expect.poll(progress).toBeLessThan(.05);
  await go(top-590);await expect.poll(progress).toBeGreaterThan(.25);await expect.poll(progress).toBeLessThan(.75);
  const mid=await progress();
  const timing=await page.evaluate(async y=>{
   const intervals:number[]=[];let previous=0;
   for(let i=0;i<60;i++)await new Promise<void>(done=>requestAnimationFrame(t=>{if(previous)intervals.push(t-previous);previous=t;scrollTo({top:y+i*10,behavior:'instant'});done()}));
   intervals.sort((a,b)=>a-b);return {medianMs:intervals[Math.floor(intervals.length*.5)],p95Ms:intervals[Math.floor(intervals.length*.95)]};
  },top-865);
  expect(timing.p95Ms).toBeLessThan(100);
  await go(top-290);await expect.poll(progress).toBeGreaterThan(.95);
  if(process.env.CE_SCREENSHOT_PREFIX){mkdirSync('artifacts/visual',{recursive:true});await scene.screenshot({path:'artifacts/visual/experience-'+name+'.png'})}
  await go(top-970);await expect.poll(progress).toBeLessThan(.05);samples[name]={mid,reverse:await progress(),...timing};
 }
 for(const width of [360,768,1920]){
  await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const scene of await page.locator('[data-feature-scene]').all())await expect(scene).toHaveCSS('--p','1');
 console.info('EXPERIENCE_SCROLL_PACING '+JSON.stringify(samples));
 await testInfo.attach('progress',{body:JSON.stringify(samples),contentType:'application/json'});
});

test('hero exit frame budget: native scroll matches fallback geometry and avoids inherited paint writes',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Native scroll timeline and CDP performance evidence use Chromium');
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const hero=page.locator('.signature-hero');
 const read=async()=>page.evaluate(()=>{
  const matrix=(el:Element,pseudo?:string)=>{const s=getComputedStyle(el,pseudo),m=new DOMMatrixReadOnly(s.transform==='none'?undefined:s.transform);return [m.a,m.d,m.e,m.f,Number(s.opacity)]};
  return [...document.querySelectorAll('.signature-art,.signature-type,.signature-word')].flatMap(el=>el.matches('.signature-word')?[matrix(el),matrix(el,'::before'),matrix(el,'::after')]:[matrix(el)]);
 });
 const prepare=async(driver:string)=>{
  await expect(hero).toHaveAttribute('data-hero-scroll',driver);
  await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
  await hero.evaluate(h=>{for(const a of h.getAnimations({subtree:true}))if(/opening-|letter-settle/.test((a as CSSAnimation).animationName||''))a.finish()});
  await page.mouse.move(700,20);
 };
 const sample=async()=>{
  const results:number[][][]=[];
  for(const y of [0,113,337,560,712,899,450,0]){
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
   await expect.poll(()=>page.evaluate(y=>Math.abs(scrollY-y),y)).toBeLessThanOrEqual(1);
   await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   results.push(await read());
  }
  return results;
 };
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Performance.enable');
 const metric=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 const measure=async()=>{
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const before=await metric();
  const frames=await page.evaluate(async()=>{
   const intervals:number[]=[];let last=0;
   for(let i=0;i<120;i++)await new Promise<void>(done=>requestAnimationFrame(t=>{if(last)intervals.push(t-last);last=t;const step=i<60?i:119-i;scrollTo({top:step*24,behavior:'instant'});done()}));
   intervals.sort((a,b)=>a-b);return {samples:intervals.length,p95IntervalMs:intervals[Math.floor(intervals.length*.95)],medianIntervalMs:intervals[Math.floor(intervals.length*.5)]};
  });
  const after=await metric(),perFrame=(key:string)=>((after[key]??0)-(before[key]??0))*1000/120;
  return {...frames,mainThreadMsPerFrame:perFrame('TaskDuration'),scriptMsPerFrame:perFrame('ScriptDuration'),styleMsPerFrame:perFrame('RecalcStyleDuration'),layoutMsPerFrame:perFrame('LayoutDuration')};
 };
 await prepare('native');
 const native=await sample(),nativeTiming=await measure();
 expect(await hero.evaluate(e=>(e as HTMLElement).style.getPropertyValue('--title-progress-local'))).toBe('');
 // Disable only the new hero effects; all other native drivers stay identical.
 await page.addInitScript(()=>{const animate=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(typeof options==='object'&&options?.id==='catalog-hero-scroll')throw Error('native hero unavailable');return animate.call(this,frames,options)}});
 await page.reload();await prepare('fallback');
 const fallback=await sample(),fallbackTiming=await measure();
 for(let i=0;i<native.length;i++){
  expect(native[i]).toHaveLength(fallback[i].length);
  for(let j=0;j<native[i].length;j++)for(let k=0;k<native[i][j].length;k++){
   // Translation error is below a subpixel, scale and opacity are equivalent.
   const tolerance=k===2||k===3?.35:.002;
   expect(Math.abs(native[i][j][k]-fallback[i][j][k])).toBeLessThan(tolerance);
  }
 }
 console.info('HERO_EXIT_FRAME_COST '+JSON.stringify({native:nativeTiming,fallback:fallbackTiming}));
 expect(nativeTiming.samples).toBe(119);
 expect(nativeTiming.p95IntervalMs).toBeLessThan(80);
 await cdp.detach();
});

test('recording follow-through: small wheel bursts complete the transfer, reverse and idle',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 const stage=page.locator('.story-transfer-stage'),flight=stage.locator('.story-flight').first();
 await expect(stage).toHaveAttribute('data-transfer',/inline|travel|docked/);
 const limits=await stage.evaluate(e=>{const a=e.querySelector('.story-manifest')!.getBoundingClientRect(),b=e.querySelector('.story-timeline')!.getBoundingClientRect(),start=scrollY+a.top+a.height/2-innerHeight/2+32;return {start,end:Math.max(start+100,scrollY+b.top+b.height/2-innerHeight/2)}});
 const enter=Math.min(72,Math.max(16,(limits.end-limits.start)*.18));
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),limits.start-20);
 await expect(stage).toHaveAttribute('data-transfer','inline');
 // All three representations share the original film clock; none restarts at handoff.
 const filmTimes=()=>stage.locator('.story-stamp-film').evaluateAll(es=>es.map(e=>{
  const animation=e.getAnimations()[0];return {time:Number(animation?.currentTime),running:animation?.playState==='running'};
 }));
 await expect(stage).toHaveAttribute('data-story-visible','true');
 const checkClocks=(clocks:Awaited<ReturnType<typeof filmTimes>>)=>{
  expect(clocks).toHaveLength(15);expect(clocks.every(c=>c.running&&Number.isFinite(c.time))).toBe(true);
  expect(Math.max(...clocks.map(c=>c.time))-Math.min(...clocks.map(c=>c.time))).toBeLessThan(50);
 };
 const inlineClocks=await filmTimes();checkClocks(inlineClocks);
 await page.mouse.move(1350,450);await page.mouse.wheel(0,Math.ceil(enter+30));
 await expect(stage).toHaveAttribute('data-transfer','travel');
 const samples=await flight.evaluate(async e=>{
  const poses:string[]=[],positions:number[]=[],art:string[]=[];const started=performance.now();
  do {await new Promise<void>(done=>requestAnimationFrame(()=>{poses.push((e as HTMLElement).style.transform);positions.push(scrollY);art.push([...e.closest('.story-transfer-stage')!.querySelectorAll('.story-flight .story-stamp-film')].map(f=>getComputedStyle(f).transform).join('|'));done()}));} while(performance.now()-started<650);
  return {poses,positions,art,state:e.closest('.story-transfer-stage')?.getAttribute('data-transfer')};
 });
 expect(new Set(samples.poses).size).toBeGreaterThan(3);
 expect(samples.positions.at(-1)).toBeGreaterThan(limits.start);
 // The transfer should remain perceptibly in motion, not finish within a brief scroll burst.
 expect(samples.state).toBe('travel');
 expect(new Set(samples.art).size).toBeGreaterThan(3);
 const travelClocks=await filmTimes();checkClocks(travelClocks);expect(travelClocks[0].time).toBeGreaterThan(inlineClocks[0].time);
 expect(samples.poses.at(-1)).not.toBe(samples.poses[Math.floor(samples.poses.length/2)]);
 // It must finish with no additional scroll, not stall at the raw scroll fraction.
 await expect(stage).toHaveAttribute('data-transfer','docked');
 expect(await page.evaluate(()=>scrollY)).toBeLessThan(limits.end);
 const dockedClocks=await filmTimes();checkClocks(dockedClocks);expect(dockedClocks[0].time).toBeGreaterThan(travelClocks[0].time);
 const writes=await flight.evaluate(async e=>{let count=0;const o=new MutationObserver(rs=>count+=rs.length);o.observe(e,{attributes:true,attributeFilter:['style']});await new Promise(r=>setTimeout(r,180));o.disconnect();return count});
 expect(writes).toBe(0);
 await page.mouse.wheel(0,-Math.ceil(enter+40));await expect(stage).toHaveAttribute('data-transfer','travel');
 const reverseClocks=await filmTimes();checkClocks(reverseClocks);expect(reverseClocks[0].time).toBeGreaterThan(dockedClocks[0].time);
 await expect(stage).toHaveAttribute('data-transfer','inline');const returnedClocks=await filmTimes();checkClocks(returnedClocks);expect(returnedClocks[0].time).toBeGreaterThan(reverseClocks[0].time);
 await page.mouse.wheel(0,Math.ceil(enter+60));await expect(stage).toHaveAttribute('data-transfer','docked');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(flight).toBeHidden();
 await expect(stage).not.toHaveAttribute('data-transfer',/./);
});

const realJourneyCases=[
 ['csv-inspector',/3 records · 4 columns/],
 ['shopify-csv-validator',/2 records · 0 diagnostic issues; NOT import-ready/],
 ['duplicate-sku-finder',/1 duplicate or blank groups/],
 ['barcode-validator',/1 invalid or blank GTINs/],
 ['csv-cleaner',/1 changed cells; no rows removed/],
 ['xlsx-to-csv',/1 text records converted/],
 ['catalog-comparison',/1 differences/],
 ['supplier-price-comparator',/2 common items compared/],
 ['missing-data-detector',/1 missing or blank cells/],
 ['variant-checker',/2 distinct variant tuples/],
 ['schema-drift-comparator',/schema diagnostics/],
 ['product-identity-inspector',/2 supplier records/],
 ['supplier-conflict-analyzer',/2 distinct keys/],
 ['cost-change-risk-scanner',/2 distinct keys/],
 ['variant-relationship-inspector',/2 variant records/],
 ['catalog-quality-report',/3 catalog records/],
] as const;
for(const [id,summary] of realJourneyCases)test('customer journey: '+id+' — malformed upload, real input, exported evidence and revisit',async({page})=>{
 const errors:string[]=[],external:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 await page.getByRole('searchbox').fill(id.replaceAll('-',' '));
 const tool=page.locator('main .tool-card[href="/tools/'+id+'/"]');
 await expect(tool).toBeVisible();await tool.click();
 // The default flow intentionally hides premature run actions. Use the explicit
 // expert view for this inherited, simultaneous-input export/recovery regression.
 await expect(page.getByRole('button',{name:'Run analysis',exact:true})).toBeHidden();
 await page.getByRole('button',{name:'Show all controls'}).click();
 await expect(page.getByRole('button',{name:'Run analysis',exact:true})).toBeDisabled();
 const run=page.getByRole('button',{name:'Run analysis',exact:true}),input=page.getByLabel(id==='xlsx-to-csv'?'XLSX file':'First file',{exact:true});
 const file=(name:string,data:string)=>({name,mimeType:'text/csv',buffer:Buffer.from(data)});
 if(id==='xlsx-to-csv'){
  await page.getByLabel('XLSX worksheet name').fill('Sheet1');await input.setInputFiles('tests/fixtures/formula.xlsx');
 }else await input.setInputFiles(file('malformed.csv','SKU,SKU\nA,B'));
 const alert=page.locator('.tool-workbench').getByRole('alert');
 await expect(alert).toBeVisible();await expect(run).toBeDisabled();
 const [diagnostic]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download diagnostic'}).click()]);
 expect(JSON.parse(readFileSync((await diagnostic.path())!,'utf8')).error).toBeTruthy();
 const base='SKU,Description,Barcode,Cost\n0007,Pen,4006381333931,10.00\n0008,Book,5901234123457,20.00';
 const changed='SKU,Description,Barcode,Cost\n0007,Blue pen,4006381333931,12.00\n0008,Book,5901234123457,20.00';
 const bad='SKU,Description,Barcode,Cost\n0007, Pen ,4006381333931,10.00\n0007,,4006381333932,20.00\n7,Book,5901234123457,30.00';
 const variants=['shopify-csv-validator','variant-checker','variant-relationship-inspector'].includes(id);
 const two=['catalog-comparison','supplier-price-comparator','schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner'].includes(id);
 if(id==='xlsx-to-csv')await input.setInputFiles('tests/fixtures/text.xlsx');
 else if(variants)await input.setInputFiles('tests/fixtures/baseline.csv');
 else await input.setInputFiles(file('catalog.csv',two?base:bad));
 await expect(page.locator('.tool-input-preview').first()).toBeVisible();await expect(alert).toHaveCount(0);
 if(two){await page.getByLabel('Second file',{exact:true}).setInputFiles(file('supplier.csv',id==='schema-drift-comparator'?changed.replace('Description','Product title'):changed));await expect(page.locator('.tool-input-preview')).toHaveCount(2)}
 await page.locator('.tool-input-preview summary').first().click();
 await expect(page.getByRole('region',{name:'First input preview'})).toBeVisible();
 // Selects are nested in labels, whose DOM text can also contain option text.
 // Required controls must be found and set, never conditionally skipped.
 const select=async(label:string,value:string)=>{const e=page.getByLabel(label);await expect(e).toBeVisible();await e.selectOption(value);await expect(e).toHaveValue(value)};
 const fill=async(label:string,value:string)=>{const e=page.getByLabel(label);await expect(e).toBeVisible();await e.fill(value);await expect(e).toHaveValue(value)};
 const dualKey=['catalog-comparison','supplier-price-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner'].includes(id);
 if(dualKey||id==='duplicate-sku-finder'||id==='barcode-validator')await select('First identity column',id==='barcode-validator'?'Barcode':'SKU');
 if(dualKey)await select('Second identity column','SKU');
 if(id==='supplier-price-comparator')for(const label of ['First price column','Second price column'])await select(label,'Cost');
 if(id==='supplier-conflict-analyzer'||id==='cost-change-risk-scanner')for(const label of ['First cost column','Second cost column'])await select(label,'Cost');
 if(['schema-drift-comparator','supplier-conflict-analyzer','cost-change-risk-scanner'].includes(id)){
  for(const label of ['First declared currency','Second declared currency'])await select(label,'USD');
  for(const label of ['First cost unit','Second cost unit'])await fill(label,'each');
 }
 if(id==='schema-drift-comparator')for(const label of ['First declared supplier ID','Second declared supplier ID'])await fill(label,'supplier-17');
 if(['product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner'].includes(id))await page.getByLabel('I verified a shared exact SKU namespace').check();
 if(['csv-cleaner','missing-data-detector','catalog-comparison','schema-drift-comparator','catalog-quality-report'].includes(id))await page.getByRole('checkbox',{name:'Description',exact:true}).check();
 if(id==='catalog-quality-report'){await select('First SKU (optional)','SKU');await select('First GTIN (optional)','Barcode')}
 await expect(run,await page.locator('.tool-help').allTextContents().then(x=>x.join(' '))).toBeEnabled();await run.click();await expect(page.locator('#tool-result')).toHaveText(summary);await expect(alert).toHaveCount(0);
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download report'}).click()]);
 const report=JSON.parse(readFileSync((await download.path())!,'utf8'));expect(report.summary).toMatch(summary);expect(Array.isArray(report.rows)).toBe(true);
 if(id==='duplicate-sku-finder')expect(report.rows).toEqual([{value:'0007',rows:[2,3],issue:'duplicate'}]);
 if(id==='supplier-price-comparator')expect(report.rows[0]).toMatchObject({key:'0007',before:'10.00',after:'12.00',delta:'2.00'});
 if(id==='cost-change-risk-scanner')expect(report.rows[0]).toMatchObject({key:'0007',status:'BLOCK'});
 if(id==='supplier-conflict-analyzer')expect(report.rows[0]).toMatchObject({key:'0007',status:'COST_CONFLICT'});
 if(id==='product-identity-inspector')expect(report.rows.every((r:{status:string})=>r.status==='EXACT')).toBe(true);
 if(id==='schema-drift-comparator')expect(report.rows).toEqual(expect.arrayContaining([expect.objectContaining({kind:'REMOVED',field:'Description',severity:'BLOCK'})]));
 if(id==='csv-cleaner'||id==='xlsx-to-csv'){
  const [csv]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download CSV',exact:true}).click()]);
  expect(csv.suggestedFilename()).toBe('transformed-not-for-shopify.csv');expect(readFileSync((await csv.path())!,'utf8')).toContain(id==='csv-cleaner'?'"0007","Pen"':'"001","Product"');
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole('button',{name:'Clear files'}).click();await expect(run).toBeDisabled();await expect(page.locator('#tool-result')).toHaveCount(0);
 await page.reload();await expect(run).toBeHidden();
 await page.getByRole('button',{name:'Show all controls'}).click();await expect(run).toBeDisabled();
 await page.getByRole('button',{name:'Try example & see results'}).click();await expect(page.getByRole('button',{name:'Download report'})).toBeVisible();
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('quality preview: local import, exact checks, explicit metadata repair, undo and mobile',async({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');
 const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag is disabled');
 const requests:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:')||r.url().includes('CE_PRIVATE_SENTINEL')||r.postData()?.includes('CE_PRIVATE_SENTINEL'))requests.push(r.url())});
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category,cost\n001, Home ,20.00\n1,CE_PRIVATE_SENTINEL,23.00')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');
 await q.getByLabel(/Confirm selected header/).check();
 await q.getByRole('button',{name:'Import confirmed source'}).click();
 await expect(q.getByText('2 rows · 3 columns · immutable source')).toBeVisible();
 await q.getByRole('combobox',{name:'Column',exact:true}).selectOption('f1');await q.getByLabel('Exact unique key').check();
 await q.getByRole('combobox',{name:'Column',exact:true}).selectOption('f2');await q.getByRole('combobox',{name:'Field role',exact:true}).selectOption('SUPPLIER_METADATA');
 await q.getByRole('button',{name:'Profile current data'}).click();
 await expect(q.locator('[aria-label="Column profiles"]')).toBeVisible();
 await q.getByRole('button',{name:'Create isolated supplier draft'}).click();await expect(q.getByText(/Revision 1. Only explicitly/)).toBeVisible();
 await q.getByLabel('Reason',{exact:true}).fill('Remove surrounding spaces');
 await q.getByRole('button',{name:'Preview exact changes'}).click();
 await expect(q.getByText('1 changed cells. Inspect every value before approval.')).toBeVisible();
 await expect(q.getByRole('button',{name:'Apply approved changes'})).toBeDisabled();
 await q.getByLabel(/I reviewed all 1 changes/).check();
 await q.getByRole('button',{name:'Apply approved changes'}).click();await expect(q.getByText(/Revision 2. Only explicitly/)).toBeVisible();
 await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 await q.getByRole('button',{name:'Undo',exact:true}).click();await expect(q.getByText(/Revision 3. Only explicitly/)).toBeVisible();
 await expect(q.getByRole('button',{name:/Download derived supplier candidate/})).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 expect(requests).toEqual([]);
 mkdirSync('artifacts/visual',{recursive:true});await q.screenshot({path:'artifacts/visual/v13-quality-mobile.png',animations:'disabled'});
});
test('quality isolation: stable build does not expose new workspace',async({page})=>{
 test.skip(process.env.CE_QUALITY_EXPECTED==='true','Flag-on workspace is intentional');await page.goto('/studio/?controls=all');
 await expect(page.locator('#quality-studio')).toHaveCount(0);await expect(page.getByRole('button',{name:'Load synthetic demo'})).toBeVisible();
});

test('quality preview: summary consent and clear, safe candidate, hostile data rendered as text',async({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag is disabled');
 const unsafeRequests:string[]=[];page.on('request',r=>{if(r.url().includes('CE-HOSTILE-SENTINEL')||r.postData()?.includes('CE-HOSTILE-SENTINEL'))unsafeRequests.push(r.url())});
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'quality.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n001, Home \n1,"<img src=CE-HOSTILE-SENTINEL>"')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();
 await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('2 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByRole('combobox',{name:'Column',exact:true}).selectOption('f1');await q.getByLabel('Exact unique key').check();
 await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 await expect(q.getByRole('button',{name:'Save current summary'})).toBeDisabled();
 await q.getByLabel('Supplier scope (local comparison label)').fill('Synthetic supplier');await q.getByLabel('Save aggregate quality summaries on this device').check();await q.getByRole('button',{name:'Save current summary'}).click();await expect(q.getByText(/Aggregate snapshot saved/)).toBeVisible();
 const [summaryFile]=await Promise.all([page.waitForEvent('download'),q.getByRole('button',{name:'Export summary'}).click()]);const saved=JSON.parse(readFileSync((await summaryFile.path())!,'utf8'));expect(JSON.stringify(saved)).not.toMatch(/Home|CE-HOSTILE-SENTINEL|quality.csv|Synthetic supplier/);expect(saved.summary.rowCount).toBe(2);
 await q.getByRole('button',{name:'Create isolated supplier draft'}).click();await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 const [d]=await Promise.all([page.waitForEvent('download'),q.getByRole('button',{name:/Download derived supplier candidate/}).click()]);expect(d.suggestedFilename()).toBe('CE_DERIVED_SUPPLIER_NOT_FOR_STORE_IMPORT.csv');
 expect(unsafeRequests).toEqual([]);
 await page.getByRole('navigation',{name:'Choose a way to work'}).getByRole('link',{name:/One-time catalog update/}).click();await openStudioSettings(page);
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Clear all local data',exact:true}).click();
 await expect(q.getByRole('button',{name:'Profile current data',includeHidden:true})).toHaveCount(0);
});

test('quality preview: save configuration and reuse on new input with explicit confirmation', async ({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 const upload=async (csv:string)=>{await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click()};
 await upload('sku,category\n001,Home');
 await expect(q.getByText('1 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByLabel('Exact unique key').check();
 await q.getByText('Local schema and rule library',{exact:true}).click();
 await expect(q.getByRole('button',{name:'Save configuration revision'})).toBeDisabled();await q.getByLabel('Save configuration on this device',{exact:true}).check();
 await q.getByRole('button',{name:'Save configuration revision'}).click();await expect(q.getByText(/Configuration saved locally/)).toBeVisible();await expect(q.getByRole('button',{name:/saved revision 1/})).toBeVisible();
 await q.getByLabel(/Retain schema and rules for the next source/).check();page.once('dialog',d=>d.accept());await upload('sku,category\n001,Home\n1,Home');
 await expect(q.getByText('2 rows · 2 columns · immutable source')).toBeVisible();await expect(q.getByLabel('Exact unique key')).toBeChecked();
 await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
});

test('quality preview: keyboard checks, regeneration, read-only report and view filter isolation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 const requests:string[]=[];page.on('request',r=>{if((r.url()+' '+(r.postData()??'')).includes('PRIVATE_SENTINEL_V13'))requests.push(r.url())});
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n001,PRIVATE_SENTINEL_V13\n1,')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).focus();await page.keyboard.press('ArrowDown');await q.getByLabel(/Confirm selected header/).focus();await page.keyboard.press('Space');
 await q.getByRole('button',{name:'Import confirmed source'}).focus();await page.keyboard.press('Enter');await expect(q.getByText('2 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByRole('combobox',{name:'Column',exact:true}).selectOption('f2');await q.getByLabel('Required field').focus();await page.keyboard.press('Space');await q.getByRole('button',{name:'Run quality checks'}).focus();await page.keyboard.press('Enter');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 await q.getByLabel('View severity (display only)').selectOption('INFO');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 await q.getByText('Regenerate exact diagnostic row details',{exact:true}).focus();await page.keyboard.press('Enter');await q.getByLabel('Diagnostic rule').selectOption('schema-f2');await q.getByLabel('Include logical row references in this export').focus();await page.keyboard.press('Space');
 const [download]=await Promise.all([page.waitForEvent('download'),q.getByRole('button',{name:'Download diagnostic detail'}).press('Enter')]);const path=await download.path();const fs=await import('node:fs/promises');const report=JSON.parse(await fs.readFile(path!,'utf8'));
 expect(report.detail.logicalDataRows).toEqual([2]);expect(JSON.stringify(report)).not.toContain('PRIVATE_SENTINEL_V13');
 await q.getByLabel('Import read-only quality report').setInputFiles({name:'report.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...report,status:'DRAFT_CANDIDATE_VALIDATED'}))});await expect(q.getByText(/IMPORTED_UNVERIFIED.*no approval/)).toBeVisible();
 await q.getByRole('combobox',{name:'Field role',exact:true}).selectOption('SUPPLIER_METADATA');
 await q.getByRole('button',{name:'Create isolated supplier draft'}).press('Enter');await expect(q.getByText(/Revision 1. Only explicitly/)).toBeVisible();
 await q.getByLabel('Operation',{exact:true}).selectOption('SET_EXPLICIT_TEXT');await q.getByLabel('Data row numbers (comma-separated)').fill('2');await q.getByLabel('Literal new value').fill('Home');await q.getByLabel('Reason',{exact:true}).fill('Explicit selected row');
 await q.getByRole('button',{name:'Preview exact changes'}).press('Enter');
 await expect(q.getByRole('region',{name:'Complete repair preview'}).getByRole('rowheader',{name:/^2 · source 3$/})).toBeVisible();await q.getByLabel(/I reviewed all 1 changes/).focus();await page.keyboard.press('Space');await q.getByRole('button',{name:'Apply approved changes'}).press('Enter');
 await expect(q.getByText(/Checks regenerated/)).toBeVisible();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 await q.getByRole('button',{name:'Undo',exact:true}).press('Enter');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();await expect(q.getByRole('button',{name:'Apply approved changes'})).toHaveCount(0);
 expect(requests).toEqual([]);
});

test('quality preview: v2 recipe quality warning approval and batch recheck',async({page})=>{
 await page.goto('/studio/?controls=all#workflow-studio');const q=page.locator('#quality-studio'),w=page.locator('#workflow-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 await w.getByRole('button',{name:'Load workflow example'}).click();await expect(w.getByText(/Synthetic example loaded/)).toBeVisible();
 await w.getByText('Customize recipe (optional)',{exact:true}).click();
 const config={schemaVersion:1,kind:'CE_QUALITY_CONFIG',schema:{schemaVersion:1,id:'test-schema',revision:1,name:'Pinned quality test',fieldSpecs:[{id:'sku',role:'IDENTITY',sourceColumnRef:'SKU',label:'SKU',type:'TEXT',required:true,allowBlank:false}],uniqueKeys:[['sku']],extraFields:'ALLOW'},suite:{schemaVersion:1,id:'test-suite',revision:1,name:'Rules',rules:[{id:'warning',kind:'VALUE_IN_SET',severity:'WARN',fieldIds:['sku'],parameters:{values:['never-match']}}]}};
 await w.getByLabel('Import quality configuration JSON').setInputFiles({name:'quality.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(config))});await expect(w.getByText(/Pinned quality test · schema revision/)).toBeVisible();
 const confirms=w.getByLabel('Confirm mapping, identity, currency and unit');await confirms.nth(0).check();await confirms.nth(1).check();
 await w.getByRole('button',{name:'Run workflow',exact:true}).click();await expect(w.getByRole('button',{name:'Acknowledge current quality warnings and rerun'})).toBeVisible();
 await w.getByRole('button',{name:'Acknowledge current quality warnings and rerun'}).click();await expect(w.getByRole('heading',{name:/Review individual run/})).toBeVisible();
 await w.getByText('Batch Center (optional)',{exact:true}).click();await w.getByRole('button',{name:'Queue current bindings'}).click();await w.getByRole('button',{name:'Start queue'}).click();await expect(w.getByText('Latest job: BLOCKED',{exact:false})).toBeVisible();
 await w.getByText('Saved recipes and settings (optional)',{exact:true}).click();const [d]=await Promise.all([page.waitForEvent('download'),w.getByRole('button',{name:'Download configuration JSON'}).click()]);const fs=await import('node:fs/promises');const data=JSON.parse(await fs.readFile((await d.path())!,'utf8'));expect(data.kind).toBe('CE_QUALITY_RECIPE');expect(JSON.stringify(data)).not.toContain('warningDigest');
});

test('quality preview: same revision conflict across tabs and clear all',async({page,context})=>{
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 const upload=async (p:typeof page)=>{const v=p.locator('#quality-studio');await v.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n001,Home')});await v.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await v.getByLabel(/Confirm selected header/).check();await v.getByRole('button',{name:'Import confirmed source'}).click();await expect(v.getByText('1 rows · 2 columns · immutable source')).toBeVisible();await v.getByText('Local schema and rule library',{exact:true}).click();await v.getByLabel('Save configuration on this device',{exact:true}).check();return v};
 await upload(page);await q.getByRole('button',{name:'Save configuration revision'}).click();await expect(q.getByText(/Configuration saved locally/)).toBeVisible();
 const other=await context.newPage();await other.goto('/studio/?controls=all#quality-studio');const q2=await upload(other);await q2.getByRole('button',{name:'List configurations'}).click();await expect(q2.getByRole('button',{name:/saved revision 1/})).toBeVisible();other.once('dialog',d=>d.accept());await q2.getByRole('button',{name:/saved revision 1/}).click();
 await Promise.all([q.getByRole('button',{name:'Save configuration revision'}).click(),q2.getByRole('button',{name:'Save configuration revision'}).click()]);
 await expect.poll(async()=>[await q.innerText(),await q2.innerText()].filter(x=>x.includes('Revision conflict')).length).toBe(1);
 await q.getByRole('button',{name:'List configurations'}).click();await expect(q.getByRole('button',{name:/saved revision 2/})).toBeVisible();await expect(q.getByRole('button',{name:/saved revision 3/})).toHaveCount(0);
 page.once('dialog',d=>d.accept());await q.getByRole('button',{name:/saved revision 2/}).click();
 await page.evaluate(()=>{const add=IDBObjectStore.prototype.add;IDBObjectStore.prototype.add=function(...args){if(this.name==='configs')throw new DOMException('Synthetic quota fault','QuotaExceededError');return add.apply(this,args)}});
 await q.getByRole('button',{name:'Save configuration revision'}).click();await expect(q.getByText(/QuotaExceededError/)).toBeVisible();
 await q.getByRole('button',{name:'List configurations'}).click();await expect(q.getByRole('button',{name:/saved revision 1/})).toBeVisible();await expect(q.getByRole('button',{name:/saved revision 2/})).toBeVisible();await expect(q.getByRole('button',{name:/saved revision 3/})).toHaveCount(0);
 await page.getByRole('navigation',{name:'Choose a way to work'}).getByRole('link',{name:/One-time catalog update/}).click();await openStudioSettings(page);page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear all local data',exact:true}).click();
 await expect(q2.getByRole('button',{name:'Profile current data'})).toHaveCount(0);await expect(q2.getByText('Local quality session cleared.')).toBeVisible();await other.close();
});

test('quality preview: cancel large profile, replace source, no stale results or default persistence',async({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 const csv=Array.from({length:40},(_,i)=>'column'+i).join(',')+'\n'+Array.from({length:49999},(_,i)=>Array.from({length:40},(_,j)=>String(i+j)).join(',')).join('\n');
 const upload=async (text:string)=>{await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'quality.csv',mimeType:'text/csv',buffer:Buffer.from(text)});await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click()};
 await upload(csv);await expect(q.getByText('49999 rows · 40 columns · immutable source')).toBeVisible({timeout:30000});
 await q.getByRole('button',{name:'Profile current data'}).click();
 const cancel=q.getByRole('button',{name:'Cancel processing',exact:true});await expect(cancel).toBeVisible();const start=Date.now();await cancel.click();await expect(cancel).toHaveCount(0);expect(Date.now()-start).toBeLessThan(1000);
 await upload('sku,category\n001,New');await expect(q.getByText('1 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByRole('button',{name:'Profile current data'}).click();await expect(q.getByText(/1 records; profile revision/)).toBeVisible();await expect(q.getByText(/49999 records; profile revision/)).toHaveCount(0);
 const databases=await page.evaluate(async()=>typeof indexedDB.databases==='function'?(await indexedDB.databases()).map(d=>d.name):[]);expect(databases.filter(n=>n?.startsWith('catalog-engineering-v1.3-quality'))).toEqual([]);
});

test('quality performance evidence: five warmed duplicate SKU runs',async({page})=>{
 test.skip(!process.env.CE_PERFORMANCE_EVIDENCE,'Opt-in comparative timing');
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1280,height:800});await page.goto('/tools/duplicate-sku-finder/?controls=all');
 const csv='SKU,Name\n'+Array.from({length:10000},(_,i)=>String(i%5000)+',Product '+i).join('\n');
 const elapsed:number[]=[];
 for(let i=0;i<6;i++){
  const start=performance.now();await page.getByLabel('First file').setInputFiles({name:'benchmark.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
  await page.getByLabel('First identity column').selectOption('SKU');await page.getByRole('button',{name:'Run analysis',exact:true}).click();await expect(page.getByText('5000 duplicate or blank groups')).toBeVisible({timeout:30000});const ms=performance.now()-start;
  if(i>0)elapsed.push(ms);await page.getByRole('button',{name:'Clear files',exact:true}).click();
 }
 const median=[...elapsed].sort((a,b)=>a-b)[2];console.log('V13_PERFORMANCE',JSON.stringify({label:process.env.CE_PERFORMANCE_EVIDENCE,rows:10000,samplesMs:elapsed,medianMs:median}));
});

test('release audit: real local files and actual downloads through every one of the sixteen public tools',async({page})=>{
 test.setTimeout(180000);
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
 const unexpected:string[]=[],errors:string[]=[],logged:string[]=[];
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:')||(r.url()+' '+(r.postData()??'')).includes('AUDIT_PRIVATE_20261207'))unexpected.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().includes('AUDIT_PRIVATE_20261207'))logged.push(m.type())});
 const fixtures='tests/fixtures/quality/audit/';
 const cases=[
 ['csv-inspector','catalog.csv',null,'2 records · 8 columns'],
 ['shopify-csv-validator','shopify.csv',null,''],
 ['duplicate-sku-finder','duplicate.csv',null,'1 duplicate or blank groups'],
 ['barcode-validator','newer.csv',null,'1 invalid or blank GTINs'],
 ['csv-cleaner','catalog.csv',null,'1 changed cells'],
 ['xlsx-to-csv','../..//text.xlsx',null,'1 text records converted'],
 ['catalog-comparison','catalog.csv','newer.csv',''],
 ['supplier-price-comparator','catalog.csv','newer.csv','1 common items compared'],
 ['missing-data-detector','catalog.csv',null,'1 missing or blank cells'],
 ['variant-checker','shopify.csv',null,'2 distinct variant tuples'],
 ['schema-drift-comparator','catalog.csv','newer.csv',''],
 ['product-identity-inspector','catalog.csv','newer.csv',''],
 ['supplier-conflict-analyzer','catalog.csv','newer.csv',''],
 ['cost-change-risk-scanner','catalog.csv','newer.csv',''],
 ['variant-relationship-inspector','shopify.csv',null,'2 variant records'],
 ['catalog-quality-report','catalog.csv',null,'']
 ] as const;
 for(const [id,first,second,summary] of cases){
  await page.goto('/tools/'+id+'/?controls=all');const w=page.locator('.tool-workbench');
  const select=async(label:string,value:string)=>{const f=w.getByRole('combobox',{name:new RegExp('^'+label+'(?:$| )')});if(await f.count())await f.selectOption(value)};
  const fill=async(label:string,value:string)=>{const f=w.getByLabel(label,{exact:true});if(await f.count())await f.fill(value)};
  if(id==='xlsx-to-csv')await fill('XLSX worksheet name','Sheet1');
  const source=first.endsWith('.xlsx')?{name:'local.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:readFileSync('tests/fixtures/text.xlsx')}:{name:'local.csv',mimeType:'text/csv',buffer:Buffer.from(readFileSync(fixtures+first,'utf8').replace('Padded','AUDIT_PRIVATE_20261207'))};
  await w.getByLabel(id==='xlsx-to-csv'?'XLSX file':'First file',{exact:true}).setInputFiles(source);
  await expect(w.getByText(/First file: .*records/),id).toBeVisible();
  const progress=w.getByRole('group',{name:'Tool workflow',exact:true});await expect(progress.locator('[aria-current=step]')).toHaveText(second?'01 Choose files':'02 Confirm & run');
  if(second){await w.getByLabel('Second file',{exact:true}).setInputFiles(fixtures+second);await expect(w.getByText(/Second file: .*records/).first(),id).toBeVisible()}
  await expect(progress.locator('[aria-current=step]')).toHaveText('02 Confirm & run');
  await expect(w.getByRole('group',{name:'File format settings',exact:true})).toBeVisible();
  if(id==='supplier-price-comparator'||id==='cost-change-risk-scanner')await expect(w.getByRole('group',{name:'Product identity',exact:true})).toBeVisible();
  if(id==='supplier-price-comparator')await expect(w.getByRole('group',{name:'Cost comparison',exact:true})).toBeVisible();
  if(id==='cost-change-risk-scanner')for(const name of ['Cost and quantity columns','Currency and cost units','Risk limits'])await expect(w.getByRole('group',{name,exact:true})).toBeVisible();
  await select('First identity column',id==='barcode-validator'?'GTIN':'SKU');await select('Second identity column','SKU');
  await select('First price column','Cost');await select('Second price column','Cost');
  await select('First cost column','Cost');await select('Second cost column','Cost');
  await select('First declared currency','USD');await select('Second declared currency','USD');
  await fill('First cost unit','each');await fill('Second cost unit','each');
  await fill('First declared supplier ID','supplier-a');await fill('Second declared supplier ID','supplier-a');
  await fill('Maximum increase (basis points)','1500');
  const trust=w.getByLabel('I verified a shared exact SKU namespace');if(await trust.count())await trust.check();
  const desc=w.getByRole('checkbox',{name:'Description',exact:true});if(await desc.count())await desc.check();
  const run=w.getByRole('button',{name:'Run analysis',exact:true});await expect(run,id).toBeEnabled();
  await run.click();const report=w.getByRole('button',{name:'Download report',exact:true});await expect(report,id).toBeVisible();await expect(w.getByRole('alert'),id).toHaveCount(0);
  if(summary)await expect(w.getByText(summary,{exact:false}).first(),id).toBeVisible();
  await expect(progress.locator('[aria-current=step]')).toHaveText('03 Review results');
  const [file]=await Promise.all([page.waitForEvent('download'),report.click()]);const data=JSON.parse(readFileSync((await file.path())!,'utf8'));expect(Array.isArray(data.rows),id).toBe(true);
  if(id==='duplicate-sku-finder')expect(data.rows).toHaveLength(1);
  if(id==='barcode-validator')expect(data.rows.filter((r:{valid:boolean})=>!r.valid)).toHaveLength(1);
  if(id==='supplier-price-comparator')expect(data.rows[0]).toMatchObject({key:'0007',before:'12.00',after:'15.00',delta:'3.00'});
  if(id==='missing-data-detector')expect(data.rows).toEqual([{row:3,column:'Description',issue:'blank'}]);
  if(id==='csv-cleaner'||id==='xlsx-to-csv'){
   const [csvFile]=await Promise.all([page.waitForEvent('download'),w.getByRole('button',{name:'Download CSV',exact:true}).click()]);
   expect(csvFile.suggestedFilename()).toBe('transformed-not-for-shopify.csv');
   const csv=readFileSync((await csvFile.path())!,'utf8');
   if(id==='csv-cleaner'){expect(csv).toContain('0007');expect(csv).toContain('AUDIT_PRIVATE_20261207');expect(csv).not.toContain(' AUDIT_PRIVATE_20261207 ')}
   else{expect(csv).toContain('001');expect(csv).toContain('Product')}
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),id).toBeLessThanOrEqual(390);
  await w.getByRole('button',{name:'Clear files',exact:true}).click();await expect(report,id).toHaveCount(0);await expect(run,id).toBeDisabled();await expect(progress.locator('[aria-current=step]')).toHaveText('01 Choose files');
  console.log('REAL_TOOL_PASS',id,file.suggestedFilename());
 }
 expect(unexpected).toEqual([]);expect(logged).toEqual([]);expect(errors).toEqual([]);
});

test('quality preview: release audit keyboard navigation, accessible histogram, repair scope and candidate isolation',async({page})=>{
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all#quality-studio');
 const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 const leaks:string[]=[];page.on('request',r=>{if((r.url()+' '+(r.postData()??'')).includes('QUALITY_LOCAL_SENTINEL_20261207')||(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:')))leaks.push('request')});
 page.on('console',m=>{if(m.text().includes('QUALITY_LOCAL_SENTINEL_20261207'))leaks.push('console')});
 page.on('pageerror',e=>{if(e.message.includes('QUALITY_LOCAL_SENTINEL_20261207'))leaks.push('error')});
 // Native file picker is supplied a local fixture by Playwright; every subsequent control is operated by keyboard.
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'quality.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category,cost\n001,QUALITY_LOCAL_SENTINEL_20261207,12.00\n1,,15.00')});
 const reach=async(target:Locator)=>{await target.waitFor({state:'visible',timeout:5000});for(let i=0;i<220;i++){if(await target.evaluate(e=>e===document.activeElement))return;await page.keyboard.press('Tab')}throw Error('No keyboard path to '+target)};
 const key=async(target:Locator,...keys:string[])=>{console.log('KEYBOARD_CONTROL',target.toString());await reach(target);for(const k of keys)await page.keyboard.press(k)};
 const button=(name:string)=>q.getByRole('button',{name,exact:true});
 const combo=(name:string)=>q.getByRole('combobox',{name,exact:true});
 await key(combo('Header record'),'Home','ArrowDown');await key(q.getByLabel(/Confirm selected header/),'Space');await key(button('Import confirmed source'),'Enter');
 await expect(q.getByText('2 rows · 3 columns · immutable source')).toBeVisible();
 await key(button('Profile current data'),'Enter');await expect(q.getByRole('region',{name:'Column profiles'})).toBeVisible();
 await key(q.getByText('Exact top values (local display)',{exact:true}),'Enter');await key(q.getByLabel('Profile column'),'End');
 const histogram=q.getByRole('table',{name:'Exact histogram counts'});await expect(histogram).toBeVisible();const counts=await histogram.locator('tbody td').allTextContents();expect(counts.reduce((n,s)=>n+Number(s),0)).toBe(2);await expect(q.locator('.quality-histogram')).toHaveAttribute('aria-hidden','true');
 await key(combo('Column'),'Home');await key(q.getByLabel('Exact unique key'),'Space');await key(combo('Column'),'ArrowDown');await expect(combo('Column')).toHaveValue('f2');await key(combo('Field role'),'End');await key(q.getByLabel('Required field'),'Space');
 await key(button('Run quality checks'),'Enter');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 const results=q.getByRole('region',{name:'Quality check results'});await expect(results.locator('tbody tr').first()).toContainText('BLOCK');
 await key(q.getByLabel('View severity (display only)'),'End');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 await key(q.getByText('Regenerate exact diagnostic row details',{exact:true}),'Enter');
 const rule=q.getByLabel('Diagnostic rule');await key(rule,'Home');const options=await rule.locator('option').allTextContents();const index=options.indexOf('schema-f2');expect(index).toBeGreaterThan(0);for(let i=0;i<index;i++)await page.keyboard.press('ArrowDown');await expect(rule).toHaveValue('schema-f2');
 await key(q.getByLabel('Include logical row references in this export'),'Space');
 const [detail]=await Promise.all([page.waitForEvent('download',{timeout:10000}),key(button('Download diagnostic detail'),'Enter')]);expect(JSON.parse(readFileSync((await detail.path())!,'utf8')).detail.logicalDataRows).toEqual([2]);
 await key(button('Create isolated supplier draft'),'Enter');await expect(q.getByText(/Revision 1. Only explicitly/)).toBeVisible();
 await key(combo('Operation'),'End');await expect(combo('Operation')).toHaveValue('SET_EXPLICIT_TEXT');
 await key(q.getByLabel('Data row numbers (comma-separated)'),'Control+a','2');await key(q.getByLabel('Literal new value'),'H','o','m','e');await key(q.getByLabel('Reason',{exact:true}),'F','i','x');
 await key(button('Preview exact changes'),'Enter');const preview=q.getByRole('region',{name:'Complete repair preview'});await expect(preview.getByRole('rowheader',{name:/^2 · source 3$/})).toBeVisible();await expect(preview.locator('tbody tr')).toHaveCount(1);
 await key(q.getByLabel(/I reviewed all 1 changes/),'Space');await key(button('Apply approved changes'),'Enter');await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 await key(button('Run quality checks'),'Enter');await expect(button('Download derived supplier candidate (not for store import)')).toBeEnabled();
 const [candidate]=await Promise.all([page.waitForEvent('download',{timeout:10000}),key(button('Download derived supplier candidate (not for store import)'),'Enter')]);expect(candidate.suggestedFilename()).toBe('CE_DERIVED_SUPPLIER_NOT_FOR_STORE_IMPORT.csv');
 await expect(page.locator('.catalog-update-workspace')).toBeHidden();await expect(page.getByRole('button',{name:'Reconcile & run checks',includeHidden:true})).toBeDisabled();
 await key(button('Undo'),'Enter');await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 await expect(button('Download derived supplier candidate (not for store import)')).toBeDisabled();
 expect(leaks).toEqual([]);
});

test('quality preview: release audit same-origin flag-off rollback preserves opted-in quality configuration',async({page})=>{
 const root=process.env.CE_QUALITY_BASELINE_EXPORT;test.skip(!root,'Requires known-good flag-off static export');
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');await expect(q).toBeVisible();
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'audit.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n001,Home')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('1 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByLabel('Exact unique key').check();await q.getByText('Local schema and rule library',{exact:true}).click();await q.getByLabel('Save configuration on this device',{exact:true}).check();await q.getByRole('button',{name:'Save configuration revision'}).click();await expect(q.getByText(/Configuration saved locally/)).toBeVisible();
 await page.route('http://127.0.0.1:4173/**',async route=>{
  const base=resolve(root!),pathname=decodeURIComponent(new URL(route.request().url()).pathname);let file=resolve(base,'.'+pathname);
  if(!file.startsWith(base+sep)&&file!==base){await route.abort();return}
  if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');
  if(!existsSync(file)){await route.fulfill({status:404,body:'Not found'});return}await route.fulfill({path:file});
 });
 await page.reload();await expect(q).toHaveCount(0);await page.getByRole('button',{name:'Load synthetic demo'}).click();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await page.unrouteAll();await page.reload();await expect(q).toBeVisible();
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'fresh.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n002,New')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('1 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByText('Local schema and rule library',{exact:true}).click();await q.getByRole('button',{name:'List configurations'}).click();await expect(q.getByRole('button',{name:/saved revision 1/})).toBeVisible();
 page.once('dialog',d=>d.accept());await q.getByRole('button',{name:/saved revision 1/}).click();await expect(q.getByLabel('Exact unique key')).toBeChecked();
});

test('release audit matched motion snapshots: opening, train and gallery matched states',async({page})=>{
 const prefix=process.env.CE_SCREENSHOT_PREFIX;test.skip(!prefix,'Opt-in baseline/candidate capture');
 mkdirSync('artifacts/visual',{recursive:true});
 for(const [label,width,height] of [['desktop',1440,900],['mobile',360,800]] as const){
  await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.signature-hero')).toHaveAttribute('data-mode',/^(pointer|touch|reduced)$/);
  await page.evaluate(()=>{for(const a of document.getAnimations())if(/opening-|letter-settle/.test((a as CSSAnimation).animationName??'')){a.pause();a.currentTime=2000}});
  await page.screenshot({path:'artifacts/visual/'+prefix+'-'+label+'-opening.png'});
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  for(const [selector,name] of [['.quick-flight-stage','train'],['.instrument-gallery','gallery']] as const){
   const section=page.locator(selector).first();await section.scrollIntoViewIfNeeded();await expect(section).toBeVisible();
   await page.screenshot({path:'artifacts/visual/'+prefix+'-'+label+'-'+name+'.png',animations:'disabled'});
  }
 }
});

test('quality preview: missing candidate identity is disclosed before download',async({page})=>{
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'local.csv',mimeType:'text/csv',buffer:Buffer.from('sku,category\n001,Home')});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('1 rows · 2 columns · immutable source')).toBeVisible();
 await q.getByRole('button',{name:'Create isolated supplier draft'}).click();await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 await expect(q.getByText(/Candidate unavailable: Explicit identity key required/)).toBeVisible();await expect(q.getByRole('button',{name:/Download derived supplier candidate/})).toBeDisabled();await expect(q.getByRole('button',{name:'Download validated candidate report'})).toBeDisabled();
});

test('release audit core workspace timings: five warmed studio and workflow runs',async({page})=>{
 const label=process.env.CE_PERFORMANCE_EVIDENCE;test.skip(!label,'Opt-in matched timing');
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all');
 const w=page.locator('#workflow-studio');const nav=page.getByRole('navigation',{name:'Choose a way to work'});
 const studio:number[]=[],workflow:number[]=[];
 for(let i=0;i<6;i++){
  await nav.getByRole('link',{name:/One-time catalog update/}).click();await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(page.getByText('2 rows · 8 columns')).toBeVisible();
  let start=performance.now();await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();let elapsed=performance.now()-start;if(i)studio.push(elapsed);
  await nav.getByRole('link',{name:/Repeat a workflow/}).click();await expect(w).toBeVisible();await w.getByRole('button',{name:'Load workflow example'}).click();await expect(w.getByText(/Synthetic example loaded|Synthetic example active/).first()).toBeVisible();
  const confirms=w.getByLabel('Confirm mapping, identity, currency and unit');await confirms.nth(0).check();await confirms.nth(1).check();
  start=performance.now();await w.getByRole('button',{name:'Run workflow',exact:true}).click();await expect(w.getByRole('heading',{name:/Review individual run/})).toBeVisible();elapsed=performance.now()-start;if(i)workflow.push(elapsed);
 }
 const median=(v:number[])=>[...v].sort((a,b)=>a-b)[2];
 console.log('WORKSPACE_PERFORMANCE',JSON.stringify({label,studio,workflow,studioMedian:median(studio),workflowMedian:median(workflow)}));
});

test('release audit hidden document motion and bounded worker resources',async({page})=>{
 const constrained=process.env.CE_LOW_MEMORY==='true';test.skip(!constrained,'Opt-in constrained Chromium V8 heap');
 await page.setViewportSize({width:360,height:800});await page.goto('/');
 const hero=page.locator('.signature-hero');await expect(hero).toHaveAttribute('data-mode',/pointer|touch/);
 // Force the lifecycle event without relying on headless front/background tab behavior.
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
 const writes=await hero.evaluate(async e=>{let count=0;const o=new MutationObserver(r=>{count+=r.length});o.observe(e,{attributes:true,subtree:true,attributeFilter:['d','data-radius','data-center','data-liquid']});e.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:200,clientY:200,bubbles:true}));await new Promise(r=>setTimeout(r,250));o.disconnect();return count});
 expect(writes).toBe(0);
 await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});
 await page.goto('/studio/?controls=all#quality-studio');const q=page.locator('#quality-studio');await expect(q).toBeVisible();
 await page.setViewportSize({width:360,height:800});
 // 250,000 logical cells, repeated worker dispatch and cancel under a 192 MiB V8 old-space cap.
 const csv=Array.from({length:20},(_,i)=>'f'+i).join(',')+'\n'+Array.from({length:12499},(_,i)=>Array.from({length:20},(_,j)=>String(i+j)).join(',')).join('\n');
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'memory.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('12499 rows · 20 columns · immutable source')).toBeVisible();
 for(let i=0;i<3;i++){await q.getByRole('button',{name:'Profile current data'}).click();const cancel=q.getByRole('button',{name:'Cancel processing',exact:true});if(await cancel.isVisible())await cancel.click();await expect(cancel).toHaveCount(0)}
 await q.getByRole('button',{name:'Profile current data'}).click();await expect(q.getByText(/12499 records; profile revision/)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('first-use audit: new visitor discovers and uses all sixteen tools through actual navigation',async({page})=>{
 test.setTimeout(180000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.goto('/');const nav=page.getByRole('navigation',{name:'Main navigation'});
 await nav.getByRole('link',{name:'All tools',exact:true}).click();await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('duplicate');await expect(page.getByRole('link',{name:/Duplicate SKU Finder/})).toBeVisible();
 await page.getByRole('searchbox').fill('nonsuchtool');await expect(page.getByText('No matching tools')).toBeVisible();
 await page.getByRole('button',{name:'Show all tools'}).click();await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','compact');
 const hrefs=await page.locator('main .directory-compact-list a').evaluateAll(es=>es.map(e=>e.getAttribute('href')!));expect(hrefs).toHaveLength(directorySize);
 for(const href of hrefs){
  const link=page.locator('main .directory-compact-list a').and(page.locator('[href='+JSON.stringify(href)+']')).first();await expect(link,href).toBeVisible();await link.click();
  if(['/tools/csv-merger/','/tools/csv-splitter/','/tools/csv-column-mapper/','/tools/csv-to-excel/'].includes(href)){
   await page.getByRole('button',{name:'Load synthetic example'}).click();
   await expect(page.getByRole('heading',{name:'Review prepared output'})).toBeVisible();
   await expect(page.getByText(/Synthetic example\./)).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
   await nav.getByRole('link',{name:'All tools',exact:true}).click();
   continue;
  }
  const work=page.locator('.tool-workbench');await expect(work.getByText(/Next step: Choose the first file or load the example/),href).toBeVisible();
  await work.getByRole('button',{name:'Try example & see results',exact:true}).click();await expect(work.getByRole('button',{name:'Download report',exact:true}),href).toBeVisible();await expect(work.getByRole('alert'),href).toHaveCount(0);
  await work.getByRole('link',{name:'Go to result ↓'}).click();await expect(work.locator('#tool-result')).toBeInViewport();
  await work.getByRole('button',{name:'Clear files',exact:true}).click();await expect(work.getByRole('button',{name:'Run analysis',exact:true})).toBeHidden();await expect(work.locator('[aria-current=step]')).toHaveText('01 Choose files');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),href).toBeLessThanOrEqual(390);
  console.log('FIRST_VISIT_TOOL_PASS',href);await nav.getByRole('link',{name:'All tools',exact:true}).click();await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 }
 expect(external).toEqual([]);expect(errors).toEqual([]);
});

test('quality preview: first-use practice sample guides new visitor and never carries settings into real source',async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/studio/?controls=all');
 const q=page.locator('#quality-studio');test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 await page.getByRole('navigation',{name:'Choose a way to work'}).getByRole('link',{name:/Catalog quality assurance/i}).click();
 await expect(q).toBeVisible();await expect(q.getByText('Next step: Choose a supplier file or load the practice example.')).toBeVisible();
 await q.getByRole('button',{name:'Load practice supplier'}).click();await expect(q.getByText(/Synthetic quality example active/)).toBeVisible();await expect(q.getByText(/Choose the row containing column names/)).toBeVisible();
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await expect(q.getByText(/Confirm the header and skipped records/)).toBeVisible();
 await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('3 rows · 3 columns · immutable source')).toBeVisible();
 await q.getByRole('button',{name:'Profile current data'}).click();await expect(q.getByRole('region',{name:'Column profiles'})).toBeVisible();
 await q.getByLabel('Exact unique key').check();await q.getByRole('combobox',{name:'Column',exact:true}).selectOption('f2');await q.getByLabel('Required field').check();
 await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/BLOCKED — diagnostic only/)).toBeVisible();
 await q.getByLabel(/Retain schema and rules for the next source/).check();
 await q.getByLabel('Supplier CSV or XLSX').setInputFiles({name:'real.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Category,Cost\nREAL-001,New,5.00')});
 await expect(q.getByText(/Synthetic quality example active/)).toHaveCount(0);await expect(q.getByText(/BLOCKED — diagnostic only/)).toHaveCount(0);
 await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();
 await expect(q.getByText('1 rows · 3 columns · immutable source')).toBeVisible();await expect(q.getByLabel('Exact unique key')).not.toBeChecked();await expect(q.getByLabel(/Retain schema and rules for the next source/)).not.toBeChecked();
 await q.getByRole('button',{name:'Run quality checks'}).click();await expect(q.getByText(/Configured checks passed/)).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await q.getByRole('button',{name:'Reset quality session'}).click();await expect(q.getByText('Next step: Choose a supplier file or load the practice example.')).toBeVisible();
});

test('first-use audit: tidal native animation releases on repeated reduced-motion changes and route switches',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 for(const path of ['/','/tools/','/studio/']){
  await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(path);
  const field=page.locator('.editorial-field'),motion=field.locator('.field-motion');
  await expect(field).toHaveAttribute('data-field-driver','native');
  for(let i=0;i<3;i++){
   await page.evaluate(()=>scrollTo(0,Math.min(600,document.documentElement.scrollHeight-innerHeight)));
   await page.emulateMedia({reducedMotion:'reduce'});
   await expect.poll(()=>motion.evaluate(e=>({live:e.getAnimations().filter(a=>a.timeline?.constructor.name==='ScrollTimeline').length,identity:getComputedStyle(e).transform==='none'||new DOMMatrixReadOnly(getComputedStyle(e).transform).isIdentity}))).toEqual({live:0,identity:true});
   await page.emulateMedia({reducedMotion:'no-preference'});
   await expect(field).toHaveAttribute('data-field-driver','native');
   await expect.poll(()=>motion.evaluate(e=>e.getAnimations().filter(a=>a.timeline?.constructor.name==='ScrollTimeline').length)).toBe(1);
  }
 }
});

test('dashboard architecture: precise groups partition all tools and filters',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const expected=fileToolsExpected?[['Inspect & validate',4],['File operations',4],['Clean & prepare',3],['Compare & investigate',5],['Identity & relationships',3],['Quality & reporting',1]] as const:[['File preparation',3],['Identity & variants',5],['Data quality',3],['Catalog comparison',2],['Supplier costs & risk',3]] as const;
 const ids=await page.locator('.directory-category .tool-card').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
 expect(ids).toHaveLength(directorySize);expect(new Set(ids).size).toBe(directorySize);
 for(const [name,count] of expected){await expect(page.getByRole('region',{name,exact:true}).locator('.tool-card')).toHaveCount(count)}
 for(const [name,count] of expected){await page.getByRole('button',{name,exact:true}).press('Enter');await expect(page.getByRole('status')).toHaveText(count+' of '+directorySize+' tools');await expect(page.locator('.directory-category')).toHaveCount(1);await page.getByRole('button',{name:'Clear filters'}).click()}
 await page.getByRole('searchbox').fill('barcode');expect(await page.locator('.directory-category .tool-card').count()).toBeGreaterThan(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('quality preview: dashboard isolates three modes, retains session and handles reset on deep links',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});await page.goto('/studio/?controls=all');
 const q=page.locator('#quality-studio'),w=page.locator('#workflow-studio'),up=page.locator('.catalog-update-workspace'),nav=page.getByRole('navigation',{name:'Choose a way to work'});
 test.skip(!await q.count()&&process.env.CE_QUALITY_EXPECTED!=='true','Quality flag disabled');
 await expect(page.locator('footer')).toContainText(fileToolsExpected?'V1.6':'V1.3');await expect(up).toBeVisible();await expect(q).toBeHidden();await expect(w).toBeHidden();
 await page.getByRole('button',{name:'Load synthetic demo'}).click();await expect(up.getByText('2 rows · 8 columns')).toBeVisible();
 await nav.getByRole('link',{name:/Catalog quality assurance/}).click();await expect(q).toBeVisible();await expect(up).toBeHidden();await expect(w).toBeHidden();await expect(nav.getByRole('link',{name:/Catalog quality assurance/})).toHaveAttribute('aria-current','page');
 await q.getByRole('button',{name:'Load practice supplier'}).click();await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('3 rows · 3 columns · immutable source')).toBeVisible();
 await q.getByRole('link',{name:'Profile data',exact:true}).click();await expect(page).toHaveURL(/#quality-profile$/);await expect(q).toBeVisible();await q.getByRole('button',{name:'Profile current data'}).click();await expect(q.getByRole('region',{name:'Column profiles'})).toBeVisible();
 await nav.getByRole('link',{name:/Repeat a workflow/}).click();await expect(w).toBeVisible();await expect(q).toBeHidden();await expect(up).toBeHidden();
 await nav.getByRole('link',{name:/One-time catalog update/}).click();await expect(up.getByText('2 rows · 8 columns')).toBeVisible();
 await nav.getByRole('link',{name:/Catalog quality assurance/}).click();await expect(q.getByRole('region',{name:'Column profiles'})).toBeVisible();
 await q.getByRole('link',{name:'Review results',exact:true}).click();await q.getByRole('button',{name:'Reset quality session'}).click();await expect(q.getByText('Next step: Choose a supplier file or load the practice example.')).toBeVisible();await expect(up).toBeHidden();await expect(w).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('Shopify preflight preview: guarded local review, fresh source, diagnostics only',async({page})=>{
 test.skip(process.env.CE_SHOPIFY_PREFLIGHT_EXPECTED!=='true','Explicit diagnostic preview build only');
 const offOrigin:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});
 await page.goto('/studio/?controls=all');const panel=page.getByRole('region',{name:'Shopify cost-update preflight (QA preview)'});
 await expect(panel).toBeVisible();const baseline=readFileSync(new URL('./fixtures/shopify-store-roundtrip/export.csv',import.meta.url));
 await panel.getByLabel('Shopify baseline CSV').setInputFiles({name:'baseline.csv',mimeType:'text/csv',buffer:baseline});await panel.getByLabel('Supplier cost CSV').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nCE-TRIAL-001,9.25\nCE-TRIAL-002,12.50\nCE-TRIAL-003,0.00\n')});
 await panel.getByLabel('Target shop domain').fill('qa-example.myshopify.com');await panel.getByLabel('Shop currency').selectOption('INR');const now=new Date();const time=new Date(now.getTime()-now.getTimezoneOffset()*60000-60000).toISOString().slice(0,16);await panel.getByLabel('Original export time').fill(time);await panel.getByLabel('Selected product count').fill('3');await panel.getByLabel('I confirm this fresh export').check();await panel.getByLabel('I verified the supplier SKUs').check();await panel.getByRole('button',{name:'Review Shopify preflight'}).click();await expect(panel.getByText('2 proposed changes across 3 source products.')).toBeVisible();
 await panel.getByLabel('I reviewed these exact proposed costs').check();await panel.getByLabel('Re-export the same products').setInputFiles({name:'fresh.csv',mimeType:'text/csv',buffer:baseline});await panel.getByRole('button',{name:'Verify fresh export and projection'}).click();await expect(panel.getByText('Preflight passed locally. Shopify import remains disabled.')).toBeVisible();
 const [report]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:'Download diagnostic manifest (not for import)'}).click()]);expect(report.suggestedFilename()).toBe('shopify-preflight-diagnostic-not-for-import.json');const manifest=JSON.parse(readFileSync((await report.path())!,'utf8'));expect(manifest.kind).toBe('SHOPIFY_PREFLIGHT_NOT_FOR_IMPORT');expect(manifest).not.toHaveProperty('content');await expect(panel.getByRole('button',{name:/download.*CSV/i})).toHaveCount(0);await panel.getByLabel('Target shop domain').fill('other.myshopify.com');await expect(panel.getByRole('button',{name:'Verify fresh export and projection'})).toHaveCount(0);expect(offOrigin).toEqual([]);
});

test('Shopify adapter release: verified cost-only download, stale source blocked, no network',async({page})=>{
 test.skip(process.env.CE_SHOPIFY_ADAPTER_EXPECTED!=='true','Explicit candidate build only');
 const offOrigin:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/')&&!r.url().startsWith('blob:'))offOrigin.push(r.url())});
 await page.goto('/studio/?controls=all');await page.getByRole('link',{name:'Shopify cost-only import →'}).click();const panel=page.getByRole('region',{name:'Shopify cost-only import',exact:true});await expect(panel).toBeVisible();
 const baseline=readFileSync(new URL('./fixtures/shopify-store-roundtrip/export.csv',import.meta.url)),expected=readFileSync(new URL('./fixtures/shopify-store-roundtrip/expected.csv',import.meta.url),'utf8');
 await panel.getByLabel('Shopify baseline CSV').setInputFiles({name:'baseline.csv',mimeType:'text/csv',buffer:baseline});await panel.getByLabel('Supplier cost CSV').setInputFiles({name:'supplier.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nCE-TRIAL-001,9.25\nCE-TRIAL-002,12.50\nCE-TRIAL-003,0.00\n')});
 await panel.getByLabel('Target shop domain').fill('qa-example.myshopify.com');await panel.getByLabel('Shop currency').selectOption('INR');const time=new Date();const localTime=(offset:number)=>new Date(time.getTime()-time.getTimezoneOffset()*60000-offset).toISOString().slice(0,16);
 await panel.getByLabel('Original export time').fill(localTime(60000));await panel.getByLabel('Selected product count').fill('3');await panel.getByLabel('I confirm this fresh export').check();await panel.getByLabel('I verified the supplier SKUs').check();await panel.getByRole('button',{name:'Review Shopify preflight'}).click();await expect(panel.getByText('2 proposed changes across 3 source products.')).toBeVisible();
 const download=panel.getByRole('button',{name:'Verify and download Shopify cost-only CSV'});await expect(download).toBeDisabled();await panel.getByLabel('I reviewed these exact proposed costs').check();
 const selectFresh=async(buffer:Buffer)=>{await panel.getByLabel('Re-export the same products').setInputFiles({name:'fresh.csv',mimeType:'text/csv',buffer});await panel.getByLabel('Fresh export time').fill(localTime(0));await panel.getByLabel('I just re-exported').check()};
 await selectFresh(Buffer.from(baseline.toString().replace('10.00','10.01')));await download.click();await expect(panel.getByRole('alert')).toContainText('Fresh Shopify export differs');
 await selectFresh(baseline);const [file]=await Promise.all([page.waitForEvent('download'),download.click()]);expect(file.suggestedFilename()).toBe('shopify-cost-only-update.csv');const content=readFileSync((await file.path())!,'utf8');const {parseCSV}=await import('../src/engine/data');expect(parseCSV(content)).toEqual(parseCSV(expected));await expect(panel.getByText('Verified cost-only file generated.')).toBeVisible();await expect(download).toBeDisabled();
 const [report]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:'Download cost-only verification manifest'}).click()]);expect(JSON.parse(readFileSync((await report.path())!,'utf8')).kind).toBe('SHOPIFY_COST_ONLY_IMPORT');await page.setViewportSize({width:360,height:780});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);expect(offOrigin).toEqual([]);
});

test('post-release audit: actual Shopify export and workbook through all sixteen tools',async({page})=>{
 test.setTimeout(120000);await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:844});
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 const dir='tests/fixtures/shopify-store-roundtrip/',before=dir+'identity-before.csv',after=dir+'identity-after.csv';
 const ids=['csv-inspector','shopify-csv-validator','duplicate-sku-finder','barcode-validator','csv-cleaner','xlsx-to-csv','catalog-comparison','supplier-price-comparator','missing-data-detector','variant-checker','schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner','variant-relationship-inspector','catalog-quality-report'] as const;
 const paired=new Set(['catalog-comparison','supplier-price-comparator','schema-drift-comparator','product-identity-inspector','supplier-conflict-analyzer','cost-change-risk-scanner']);
 for(const id of ids){
  await page.goto('/tools/'+id+'/?controls=all');const w=page.locator('.tool-workbench');
  const select=async(label:string,value:string)=>{const f=w.getByRole('combobox',{name:new RegExp('^'+label+'(?:$| )')});if(await f.count())await f.selectOption(value)};
  const fill=async(label:string,value:string)=>{const f=w.getByLabel(label,{exact:true});if(await f.count())await f.fill(value)};
  if(id==='xlsx-to-csv')await fill('XLSX worksheet name','Shopify export');
  await w.getByLabel(id==='xlsx-to-csv'?'XLSX file':'First file',{exact:true}).setInputFiles(id==='xlsx-to-csv'?dir+'identity-before-text.xlsx':before);
  await expect(w.getByText(/First file: 4 records(?:,| ·) 51 columns/),id).toBeVisible();
  if(paired.has(id)){await w.getByLabel('Second file',{exact:true}).setInputFiles(after);await expect(w.getByText(/Second file: 4 records/).first()).toBeVisible()}
  await select('First identity column',id==='barcode-validator'?'Variant Barcodes':'Variant SKU');await select('Second identity column','Variant SKU');
  await select('First price column','Cost per item');await select('Second price column','Cost per item');await select('First cost column','Cost per item');await select('Second cost column','Cost per item');
  await select('First declared currency','INR');await select('Second declared currency','INR');await fill('First cost unit','each');await fill('Second cost unit','each');await fill('First declared supplier ID','qa-store');await fill('Second declared supplier ID','qa-store');
  const trust=w.getByLabel('I verified a shared exact SKU namespace');if(await trust.count())await trust.check();
  const column=({'csv-cleaner':'Body (HTML)','missing-data-detector':'Title','catalog-comparison':'Cost per item','schema-drift-comparator':'Cost per item','catalog-quality-report':'Title'} as Record<string,string>)[id];if(column)await w.getByRole('checkbox',{name:column,exact:true}).check();
  if(id==='catalog-quality-report'){await w.getByRole('combobox',{name:/^First SKU/}).selectOption('Variant SKU');await w.getByRole('combobox',{name:/^First GTIN/}).selectOption('Variant Barcodes')}
  const run=w.getByRole('button',{name:'Run analysis',exact:true});await expect(run,id).toBeEnabled();await run.click();
  if(id==='variant-checker'){await expect(w.getByRole('alert')).toContainText(/LAYOUT|complex layouts unsupported/);await expect(w.getByRole('button',{name:'Download report'})).toHaveCount(0);console.log('ACTUAL_EXPORT_SAFE_REJECTION',id);continue}
  const report=w.getByRole('button',{name:'Download report',exact:true});await expect(report,id).toBeVisible();await expect(w.getByRole('alert'),id).toHaveCount(0);
  const [file]=await Promise.all([page.waitForEvent('download'),report.click()]);const data=JSON.parse(readFileSync((await file.path())!,'utf8'));expect(Array.isArray(data.rows),id).toBe(true);
  if(id==='csv-inspector')expect(data.summary).toContain('4 records · 51 columns');
  if(id==='duplicate-sku-finder')expect(data.rows).toHaveLength(0);
  if(id==='barcode-validator')expect(data.rows.filter((r:{valid:boolean})=>!r.valid)).toHaveLength(4);
  if(id==='missing-data-detector')expect(data.rows).toEqual([{row:3,column:'Title',issue:'blank'}]);
  if(id==='catalog-comparison')expect(data.rows).toEqual([{key:'CE-TRIAL-001',status:'changed',column:'Cost per item',before:'9.25',after:'9.00'},{key:'CE-TRIAL-004',status:'changed',column:'Cost per item',before:'7.00',after:'6.50'}]);
  if(id==='supplier-price-comparator')expect(data.rows.filter((r:{delta:string})=>r.delta!=='0.00').map((r:{key:string})=>r.key)).toEqual(['CE-TRIAL-001','CE-TRIAL-004']);
  if(id==='variant-relationship-inspector')expect(data.rows).toContainEqual(expect.objectContaining({code:'INVALID_GTIN',row:2,evidence:'gtin:4006381333931'}));
  if(id==='xlsx-to-csv'){const [file]=await Promise.all([page.waitForEvent('download'),w.getByRole('button',{name:'Download CSV',exact:true}).click()]);const {parseCSV}=await import('../src/engine/data');expect(parseCSV(readFileSync((await file.path())!,'utf8'))).toEqual(parseCSV(readFileSync(before,'utf8')))}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth),id).toBeLessThanOrEqual(390);
  await w.getByRole('button',{name:'Clear files',exact:true}).click();await expect(run).toBeDisabled();console.log('ACTUAL_EXPORT_PASS',id,data.summary);
 }
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('post-release audit: actual Shopify export through all Studio modes',async({page})=>{
 test.skip(process.env.CE_WORKFLOW_EXPECTED!=='true'||process.env.CE_QUALITY_EXPECTED!=='true'||process.env.CE_SHOPIFY_ADAPTER_EXPECTED!=='true','Production flag-on candidate only');
 test.setTimeout(90000);await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[],external:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url())});
 const dir='tests/fixtures/shopify-store-roundtrip/',before=dir+'identity-before.csv',after=dir+'identity-after.csv';
 const {parseCSV,csv}=await import('../src/engine/data');
 const extract=(path:string,name:string)=>{const table=parseCSV(readFileSync(path,'utf8')),id=table.headers.indexOf('Variant SKU'),cost=table.headers.indexOf('Cost per item');return {name,mimeType:'text/csv',buffer:Buffer.from(csv([['SKU','Cost'],...table.rows.map(r=>[r[id],r[cost]])],false))}};
 const baselineExtract=extract(before,'actual-before-costs.csv'),supplierExtract=extract(after,'actual-after-costs.csv');
 await page.goto('/studio/?controls=all');const nav=page.getByRole('navigation',{name:'Choose a way to work'});
 await page.getByLabel('Baseline CSV/XLSX').setInputFiles(before);await expect(page.getByText('4 rows · 51 columns')).toBeVisible();await page.getByLabel('Supplier files (up to 5)').setInputFiles(after);await expect(page.getByText('4 rows · 51 columns')).toHaveCount(2);
 for(const field of await page.getByRole('combobox',{name:'SKU / identifier',exact:true}).all())await field.selectOption('Variant SKU');
 for(const field of await page.getByRole('combobox',{name:'Cost',exact:true}).all())await field.selectOption('Cost per item');
 await page.getByLabel('I verified this SKU uses the merchant namespace').check();await page.getByRole('combobox',{name:'Currency',exact:true}).selectOption('INR');
 await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByRole('alert').filter({hasText:'complex layouts unsupported'})).toBeVisible();await expect(page.getByRole('button',{name:'Download generic staging CSV'})).toHaveCount(0);
 console.log('ACTUAL_STUDIO_SAFE_REJECTION generic-sparse-layout');
 await page.getByRole('button',{name:'Reset session'}).click();await page.getByLabel('Baseline CSV/XLSX').setInputFiles(baselineExtract);await expect(page.getByText('4 rows · 2 columns')).toBeVisible();await page.getByLabel('Supplier files (up to 5)').setInputFiles(supplierExtract);await expect(page.getByText('4 rows · 2 columns')).toHaveCount(2);await page.getByLabel('I verified this SKU uses the merchant namespace').check();await page.getByRole('combobox',{name:'Currency',exact:true}).selectOption('INR');await page.getByRole('button',{name:'Reconcile & run checks'}).click();await expect(page.getByText('Eligible for fresh review')).toBeVisible();
 await expect(page.getByRole('row').filter({hasText:'CE-TRIAL-001'})).toContainText('9.00');await expect(page.getByRole('row').filter({hasText:'CE-TRIAL-004'})).toContainText('6.50');
 await page.getByLabel('I reviewed this exact run').check();const [stage]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download generic staging CSV'}).click()]);expect(stage.suggestedFilename()).toBe('STAGING-NOT-FOR-SHOPIFY.csv');console.log('ACTUAL_STUDIO_PASS one-time-update');
 await nav.getByRole('link',{name:/Catalog quality assurance/}).click();const q=page.locator('#quality-studio');await q.getByLabel('Supplier CSV or XLSX').setInputFiles(before);await q.getByRole('combobox',{name:'Header record',exact:true}).selectOption('0');await q.getByLabel(/Confirm selected header/).check();await q.getByRole('button',{name:'Import confirmed source'}).click();await expect(q.getByText('4 rows · 51 columns · immutable source')).toBeVisible();await q.getByRole('button',{name:'Profile current data'}).click();await expect(q.getByRole('region',{name:'Column profiles'})).toBeVisible();console.log('ACTUAL_STUDIO_PASS quality-profile');
 await nav.getByRole('link',{name:/Repeat a workflow/}).click();const w=page.locator('#workflow-studio');await openDetails(w.locator('.workflow-advanced'));await w.getByRole('combobox',{name:'Recipe currency',exact:true}).selectOption('INR');await w.getByLabel('Baseline file',{exact:true}).setInputFiles(baselineExtract);await expect(w.getByText('Loaded: actual-before-costs.csv',{exact:false})).toBeVisible();await w.getByLabel('Supplier 1 file',{exact:true}).setInputFiles(supplierExtract);await expect(w.getByText('Loaded: actual-after-costs.csv',{exact:false})).toBeVisible();
 const slots=w.getByRole('group',{name:'2. Bind and confirm files',exact:true}).locator('section');
 for(const slot of await slots.all()){await slot.getByRole('combobox',{name:'SKU',exact:true}).selectOption('SKU');await slot.getByRole('combobox',{name:'COST',exact:true}).selectOption('Cost');await slot.getByRole('combobox',{name:'Currency',exact:true}).selectOption('INR');await slot.getByLabel('Unit',{exact:true}).fill('each');await slot.getByLabel('Identity namespace').fill('qa-store');await slot.getByLabel('Verified shared SKU namespace').check();await slot.getByLabel('Confirm mapping, identity, currency and unit').check()}
 await w.getByRole('button',{name:'Run workflow',exact:true}).click();await expect(w.getByRole('heading',{name:/Review individual run/})).toBeVisible();await expect(w.getByRole('row').filter({hasText:'CE-TRIAL-001'})).toContainText('9.00');console.log('ACTUAL_STUDIO_PASS workflow');
 await nav.getByRole('link',{name:/One-time catalog update/}).click();await page.getByRole('link',{name:'Shopify cost-only import →'}).click();const p=page.getByRole('region',{name:'Shopify cost-only import',exact:true});
 await p.getByLabel('Shopify baseline CSV').setInputFiles(before);await p.getByLabel('Supplier cost CSV').setInputFiles({name:'actual-cost-deltas.csv',mimeType:'text/csv',buffer:Buffer.from('SKU,Cost\nCE-TRIAL-001,9.00\nCE-TRIAL-004,6.50\n')});await p.getByLabel('Target shop domain').fill('qa-example.myshopify.com');await p.getByLabel('Shop currency').selectOption('INR');const t=new Date(),local=(offset:number)=>new Date(t.getTime()-t.getTimezoneOffset()*60000-offset).toISOString().slice(0,16);
 await p.getByLabel('Original export time').fill(local(60000));await p.getByLabel('Selected product count').fill('3');await p.getByLabel('I confirm this fresh export').check();await p.getByLabel('I verified the supplier SKUs').check();await p.getByRole('button',{name:'Review Shopify preflight'}).click();await expect(p.getByText('2 proposed changes across 3 source products.')).toBeVisible();await p.getByLabel('I reviewed these exact proposed costs').check();await p.getByLabel('Re-export the same products').setInputFiles(before);await p.getByLabel('Fresh export time').fill(local(0));await p.getByLabel('I just re-exported').check();const [f]=await Promise.all([page.waitForEvent('download'),p.getByRole('button',{name:'Verify and download Shopify cost-only CSV'}).click()]);expect(f.suggestedFilename()).toBe('shopify-cost-only-update.csv');const result=parseCSV(readFileSync((await f.path())!,'utf8')),expected=parseCSV(readFileSync(after,'utf8'));const sku=result.headers.indexOf('Variant SKU'),cost=result.headers.indexOf('Cost per item'),s=expected.headers.indexOf('Variant SKU'),c=expected.headers.indexOf('Cost per item');expect(result.rows.map(r=>[r[sku],r[cost]])).toEqual([['CE-TRIAL-001','9.00'],['CE-TRIAL-002','12.50'],['CE-TRIAL-004','6.50']]);for(const row of result.rows)expect(row[cost]).toBe(expected.rows.find(x=>x[s]===row[sku])?.[c]);console.log('ACTUAL_STUDIO_PASS shopify-projection');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);expect(errors).toEqual([]);expect(external).toEqual([]);
});

test('mess-free tools: compact index, exact categories, scoped return and private search',async({page})=>{
 await page.setViewportSize({width:360,height:800});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/tools/#tools=all&view=gallery');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','gallery');
 const expected:Record<string,string[]>={
  'File preparation':['csv-inspector','csv-cleaner','xlsx-to-csv'],
  'Identity & variants':['duplicate-sku-finder','barcode-validator','variant-checker','product-identity-inspector','variant-relationship-inspector'],
  'Data quality':['shopify-csv-validator','missing-data-detector','catalog-quality-report'],
  'Catalog comparison':['catalog-comparison','schema-drift-comparator'],
  'Supplier costs & risk':['supplier-price-comparator','supplier-conflict-analyzer','cost-change-risk-scanner']
 };
 if(fileToolsExpected){
  for(const name of Object.keys(expected))delete expected[name];
  Object.assign(expected,{
   'Inspect & validate':['csv-inspector','shopify-csv-validator','barcode-validator','missing-data-detector'],
   'File operations':['xlsx-to-csv','csv-merger','csv-splitter','csv-to-excel'],
   'Clean & prepare':['csv-cleaner','duplicate-sku-finder','csv-column-mapper'],
   'Compare & investigate':['catalog-comparison','schema-drift-comparator','supplier-price-comparator','supplier-conflict-analyzer','cost-change-risk-scanner'],
   'Identity & relationships':['variant-checker','product-identity-inspector','variant-relationship-inspector'],
   'Quality & reporting':['catalog-quality-report']
  });
 }
 await page.getByRole('button',{name:'Compact list',exact:true}).press('Enter');
 await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','compact');
 await expect(page.locator('.tool-cover')).toHaveCount(0);
 for(const [category,ids] of Object.entries(expected)){
  const links=await page.getByRole('region',{name:category,exact:true}).locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  expect(links.sort()).toEqual(ids.map(id=>`/tools/${id}/`).sort());
 }
 await page.getByRole('button',{name:fileToolsExpected?'Identity & relationships':'Identity & variants',exact:true}).click();
 await expect(page.getByRole('status')).toHaveText((fileToolsExpected?3:5)+' of '+directorySize+' tools');await page.reload();
 await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','compact');await expect(page.getByRole('status')).toHaveText((fileToolsExpected?3:5)+' of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('supplier price comparator');await expect(page.getByText('No matching tools')).toBeVisible();
 await page.getByRole('button',{name:'Search all categories'}).click();await expect(page.getByRole('status')).toHaveText('1 of '+directorySize+' tools');
 await page.getByRole('searchbox').fill('merchant-private-sentinel-917');expect(page.url()).not.toContain('merchant-private-sentinel-917');
 await page.getByRole('button',{name:'Show all tools'}).click();await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');
 await page.getByRole('link',{name:/Duplicate SKU Finder/}).click();await expect(page.getByRole('heading',{name:'Duplicate SKU Finder',exact:true})).toBeVisible();
 await page.getByRole('link',{name:fileToolsExpected?'Clean & prepare tools':'Identity & variants tools'}).click();await expect(page.getByRole('status')).toHaveText((fileToolsExpected?3:5)+' of '+directorySize+' tools');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','compact');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.goto('/tools/#tools=unknown&view=invalid');await expect(page.getByRole('status')).toHaveText(directorySize+' of '+directorySize+' tools');await expect(page.locator('.tool-directory')).toHaveAttribute('data-view','compact');
});

test('discovery maintenance: static sitemap fallback, brand icon, social metadata and current tool count', async ({page,request})=>{
 const xml=await request.get('/sitemap.xml'),txt=await request.get('/sitemap.txt');
 expect(xml.ok()&&txt.ok()).toBe(true);
 const urls=[...(await xml.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 expect((await txt.text()).trim().split('\n')).toEqual(urls);
 expect(urls.some(url=>url.includes('/studio/'))).toBe(false);
 const count=urls.filter(url=>/\/tools\/[^/]+\/$/.test(url)).length;
 expect([16,20]).toContain(count);
 const favicon=await request.get('/favicon.ico');
 expect(favicon.ok()).toBe(true);
 expect((await favicon.body()).subarray(0,4)).toEqual(Buffer.from([0,0,1,0]));
 expect((await request.get('/social/catalog-preview.jpg')).ok()).toBe(true);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Catalog Engineering',level:1,exact:true})).toBeVisible();
 await expect(page.locator('.story-purpose-foot')).toContainText(count+' focused tools');
 expect(await page.locator('script[type="application/ld+json"]').count()).toBe(1);
 const identity=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent()||'{}');
 expect(identity).toMatchObject({'@type':'WebSite',name:'Catalog Engineering',url:urls[0]});
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/\/social\/catalog-preview\.jpg$/);
 await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content',/\/social\/catalog-preview\.jpg$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.goto('/help/');
 await expect(page.locator('main').getByRole('link',{name:count+' free tools'})).toHaveAttribute('href','/tools/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 expect((await request.get('/studio/')).headers()['x-robots-tag']).toContain('noindex');
});
