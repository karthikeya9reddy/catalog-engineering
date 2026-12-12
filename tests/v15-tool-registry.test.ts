import {afterEach,describe,expect,it,vi} from 'vitest';
afterEach(()=>{vi.unstubAllEnvs();vi.resetModules()});
async function registry(){vi.stubEnv('NEXT_PUBLIC_CE_OPERATIONS','true');vi.resetModules();return import('../src/components/tool-presentation')}
describe('O02 canonical registry',()=>{
 it('OBP03-AC01 preserves all 16 working routes until new tools are implemented, with six primary groups',async()=>{
  const m=await registry();
  expect(m.publicToolRegistry).toHaveLength(16);
  expect(m.toolCategories.slice(1).map(c=>m.publicToolRegistry.filter(t=>t.primaryCategory===c).length)).toEqual([4,1,2,5,3,1]);
  expect(m.publicToolRegistry.every(t=>t.route==='/tools/'+t.toolId+'/')).toBe(true);
  expect(m.publicToolRegistry.some(t=>t.toolId==='csv-inspector')).toBe(true);
 });
 it('registers exactly 20 tools when the file utility development flag is enabled',async()=>{
  vi.stubEnv('NEXT_PUBLIC_CE_FILE_UTILITIES','true');const m=await registry();
  expect(m.publicToolRegistry).toHaveLength(20);expect(Object.keys(m.toolTasks).sort()).toEqual([...m.publicToolIds].sort());expect(Object.keys(m.publicToolContent).sort()).toEqual([...m.publicToolIds].sort());
  expect(m.toolCategories.slice(1).map(c=>m.publicToolRegistry.filter(t=>t.primaryCategory===c).length)).toEqual([4,4,3,5,3,1]);
 });
 it('OBP03-AC02 rejects duplicate primary records and duplicate routes',async()=>{
  const m=await registry();const a=[...m.publicToolRegistry];
  expect(()=>m.validateToolRegistry([...a.slice(1),a[1]],m.publicToolIds)).toThrow('Duplicate or missing');
  expect(()=>m.validateToolRegistry([{...a[0],route:a[1].route},...a.slice(1)],m.publicToolIds)).toThrow();
 });
 it('OBP03-AC03 ranks exact title, title tokens and aliases locally',async()=>{
  const m=await registry();
  expect(m.searchPublicTools('  DUPLICATE SKU FINDER  ')[0]).toBe('duplicate-sku-finder');
  expect(m.searchPublicTools('sku')).toContain('duplicate-sku-finder');
  expect(m.searchPublicTools('worksheet')).toContain('xlsx-to-csv');
  expect(m.searchPublicTools('sku')).toEqual(m.searchPublicTools('SKU'));
 });
 it('OBP03-AC04 clear no-match and reset',async()=>{
  const m=await registry();expect(m.searchPublicTools('no such tool qzx123')).toEqual([]);
  expect(m.searchPublicTools('')).toEqual(m.publicToolIds);
 });
 it('OBP03-AC06 existing group fragments do not dead-end and new groups round-trip',async()=>{
  const m=await registry();expect(m.readDirectoryFragment('#tools=costs&view=gallery')).toEqual({category:'All tools',view:'gallery'});
  for(const c of m.toolCategories)expect(m.readDirectoryFragment(m.directoryFragment(c,'compact'))).toEqual({category:c,view:'compact'});
 });
});
