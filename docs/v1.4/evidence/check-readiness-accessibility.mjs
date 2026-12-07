// This file is run from the repository via stdin so its Playwright import resolves.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']});
try{
 const page=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173/studio/#readiness-studio');
 await page.getByRole('button',{name:'Try synthetic example'}).click();
 await page.getByRole('checkbox',{name:'Google Merchant Center'}).check();
 await page.getByRole('button',{name:'Use unambiguous exact-header suggestions (review below)'}).click();
 const confirm=page.getByRole('checkbox',{name:'I confirm the selected fields'});await confirm.check();
 await page.getByRole('button',{name:'Run local checks'}).click();
 await page.getByText('Selected local checks completed.',{exact:false}).waitFor();
 const target=page.getByRole('button',{name:'Download diagnostic report',exact:true});
 for(let i=0;i<150;i++){if(await target.evaluate(e=>e===document.activeElement))break;await page.keyboard.press('Tab')}
 assert.equal(await target.evaluate(e=>e===document.activeElement),true);
 const motion=await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);assert.equal(motion,true);
 const focus=await target.evaluate(e=>({visible:e.matches(':focus-visible'),style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth}));assert.equal(focus.visible,true);assert.notEqual(focus.style,'none');assert.ok(parseFloat(focus.width)>0);
 const cdp=await page.context().newCDPSession(page);await cdp.send('Accessibility.enable');
 const {nodes}=await cdp.send('Accessibility.getFullAXTree');const prop=(n,name)=>n.properties?.find(p=>p.name===name)?.value?.value;
 const status=nodes.find(n=>n.role?.value==='status'&&prop(n,'live')==='polite'&&(n.childIds??[]).some(id=>nodes.find(x=>x.nodeId===id)?.name?.value?.includes('Selected local checks completed.')));
 assert.ok(status,'completed status must be exposed as a polite live region');
 const focused=nodes.find(n=>n.role?.value==='button'&&n.name?.value==='Download diagnostic report'&&prop(n,'focused')===true);assert.ok(focused,'report focus must be visible to accessibility clients');
 assert.ok(nodes.some(n=>n.role?.value==='region'&&n.name?.value==='google check results'));
 assert.ok(nodes.some(n=>n.role?.value==='table'));assert.ok(nodes.some(n=>n.role?.value==='columnheader'&&n.name?.value==='Status'));
 console.log(JSON.stringify({reducedMotion:motion,focus,axStatus:{role:status.role.value,live:prop(status,'live')},axFocus:{role:focused.role.value,name:focused.name.value,focused:prop(focused,'focused')},namedRegion:true,tableHeader:true,manualScreenReader:false}));
}finally{await browser.close()}
