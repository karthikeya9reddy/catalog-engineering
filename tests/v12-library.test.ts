import {expect,it} from 'vitest';
import {createRecipe} from '../src/engine/workflow/recipe';
import {headerSignature,importMappingBundle,importRecipe,mappingDraft,portableMapping,portableRecipe,prepareSave,saveConfig,type MappingProfile} from '../src/engine/workflow/library';
import {readCSV} from '../src/engine/data';
const suite={id:'suite',revision:1};
const table=(text:string)=>readCSV(new TextEncoder().encode(text).buffer,',',true);
it('portable recipe contains configuration only; import remaps all IDs in new project',()=>{
 const r=createRecipe('private-project',suite);
 r.slots[1].supplierProfileId='private-supplier';
 const text=portableRecipe(r),imported=importRecipe(text,'new-project',{id:'new-suite',revision:2});
 expect(text).not.toContain('private-project');expect(text).not.toContain('private-supplier');expect(text).not.toContain(r.id);
 expect(imported.id).not.toBe(r.id);expect(imported.projectId).toBe('new-project');expect(imported.policySuiteRef.id).toBe('new-suite');
 expect(imported.slots.every(s=>!s.supplierProfileId)).toBe(true);
 expect(()=>importRecipe(text.replace('"schemaVersion":1','"schemaVersion":2'),'project',suite)).toThrow();
});
it('consent, compare and swap, revision and project caps fail closed',async()=>{
 const r=createRecipe('p',suite);
 await expect(saveConfig({kind:'recipe',value:r},0,false)).rejects.toThrow('consent');
 expect(()=>prepareSave([],{kind:'recipe',value:r},0,false)).toThrow('consent');
 const first=prepareSave([],{kind:'recipe',value:r},0,true);
 expect(()=>prepareSave([first],{kind:'recipe',value:{...r,revision:2}},0,true)).toThrow('Revision conflict');
 expect(prepareSave([first],{kind:'recipe',value:{...r,revision:2}},1,true).value.revision).toBe(2);
 const full=Array.from({length:50},(_,i)=>prepareSave([],{kind:'recipe',value:{...r,id:'id-'+i}},0,true));
 expect(()=>prepareSave(full,{kind:'recipe',value:r},0,true)).toThrow('count cap');
 const revs=Array.from({length:20},(_,i)=>({kind:'recipe' as const,value:{...r,revision:i+1},key:'rev'+i}));
 expect(()=>prepareSave(revs,{kind:'recipe',value:{...r,revision:21}},20,true)).toThrow('Revision cap');
});
it('mapping exact scope, signature and currency prefill only a draft; drift requires remap',async()=>{
 const t=await table('sku,cost\nA,20.00'),scope={projectId:'p',supplierId:'s',currency:'USD',unit:'each',namespace:'merchant'};
 const p:MappingProfile={schemaVersion:1,id:'mapping',revision:1,label:'Supplier',...scope,headerSignature:await headerSignature(t,'s','USD','each'),fieldMap:{sku:'sku',cost:'cost',gtin:'',quantity:'',trusted:true},sheetSelector:''};
 expect(await mappingDraft(p,scope,t)).toMatchObject({status:'CONFIRM_REQUIRED',confirmed:false});
 expect((await mappingDraft(p,{...scope,supplierId:'different'},t)).status).toBe('REMAP_REQUIRED');
 expect((await mappingDraft(p,{...scope,currency:'EUR'},t)).status).toBe('REMAP_REQUIRED');
 expect((await mappingDraft(p,{...scope,unit:'case'},t)).status).toBe('REMAP_REQUIRED');
 expect((await mappingDraft(p,scope,await table('sku,unit_cost\nA,20.00'))).status).toBe('REMAP_REQUIRED');
 expect(importMappingBundle(portableMapping([p]))[0]).not.toHaveProperty('supplierId');
 const hostile=JSON.parse(portableMapping([p]));hostile.profiles[0].crosswalk={'A':'B'};
 expect(()=>importMappingBundle(JSON.stringify(hostile))).toThrow();
});
