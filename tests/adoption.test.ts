import {expect,it} from 'vitest';
import {readFavorites} from '../src/components/ToolBookmarks';
import {verifiedExample} from '../src/components/verified-example';
import manifest from '../src/components/synthetic-manifest.json';
import {examples,sampleFile} from '../src/components/tool-examples';
import type {ToolId} from '../src/engine/operations';
import {releaseEnvironment} from '../scripts/release-env.mjs';

it('rejects malformed, repeated, private and extra favorite data',()=>{
 for(const value of ['{',null,{version:2,ids:[]},{version:1,ids:['csv-inspector','csv-inspector']},{version:1,ids:['studio']},{version:1,ids:[],date:1}]){
   expect(()=>readFavorites(JSON.stringify(value))).toThrow();
 }
 expect(readFavorites(null)).toEqual([]);
});
it('pins local fixture paths, roles, bounds and bytes',async()=>{
 expect(Object.keys(manifest)).toHaveLength(20);
 for(const id of Object.keys(examples) as ToolId[]){
   await verifiedExample(id,sampleFile(id));
   if(examples[id].second)await verifiedExample(id,sampleFile(id,true),'second');
 }
 await expect(verifiedExample('csv-inspector',new File(['invalid'],'sample.csv'))).rejects.toThrow();
 const input=manifest['csv-inspector'].inputs[0];
 const path=input.assetPath;
 try{
   input.assetPath='../invalid.csv';
   await expect(verifiedExample('csv-inspector',sampleFile('csv-inspector'))).rejects.toThrow();
 }finally{input.assetPath=path}
});
it('separates Pages preview from production discovery',()=>{
 expect(releaseEnvironment({CF_PAGES:'1',CF_PAGES_BRANCH:'experiment'}).NEXT_PUBLIC_CE_PREVIEW).toBe('true');
 expect(releaseEnvironment({CF_PAGES:'1',CF_PAGES_BRANCH:'main'}).NEXT_PUBLIC_CE_PREVIEW).toBe('false');
});
