import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {productionPages,releaseEnvironment} from './release-env.mjs';
const require=createRequire(import.meta.url);
const env=releaseEnvironment(process.env);
const run=(entry,args=[])=>{
 const result=spawnSync(process.execPath,[entry,...args],{env,stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status??1);
};
run(require.resolve('next/dist/bin/next'),['build']);
run('scripts/prepare-export-routes.mjs');
if(productionPages(env)){
 const base=JSON.parse(readFileSync('public/_routes.json','utf8')).include;
 const required=[...base,...['csv-merger','csv-splitter','csv-column-mapper','csv-to-excel'].map(id=>'/tools/'+id+'/')];
 const actual=JSON.parse(readFileSync('out/_routes.json','utf8'));
 if(required.length!==25||actual.include.length!==25||actual.exclude.length||required.some(route=>!actual.include.includes(route)||!existsSync('out'+route+'index.html')))throw Error('Full V1.5 routes missing: refusing production upload');
 const paths=readdirSync('out/tools',{withFileTypes:true}).filter(e=>e.isDirectory()&&existsSync('out/tools/'+e.name+'/index.html'));
 const directory=readFileSync('out/tools/index.html','utf8').replace(/<!--[^]*?-->/g,'');
 const studio=readFileSync('out/studio/index.html','utf8');
 if(paths.length!==20||!/<h1[^>]*>20 free tools\.<\/h1>/.test(directory)||!studio.includes('id="operations-review"')||!studio.includes('noindex'))throw Error('Full V1.5 content missing: refusing production upload');
 if(!readFileSync('out/index.html','utf8').replace(/<!--[^]*?-->/g,'').includes('Catalog Engineering · V1.5'))throw Error('Full release version label absent: refusing production upload');
 console.log('Production build preflight: exact 20 tools, 25 public routes, Studio review, V1.5 label; commerce adapter OFF. Hosting upload not yet verified.');
}
