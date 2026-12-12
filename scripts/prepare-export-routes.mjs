import {readFileSync,writeFileSync} from 'node:fs';
const config=JSON.parse(readFileSync('public/_routes.json','utf8'));
if(process.env.NEXT_PUBLIC_CE_OPERATIONS==='true'&&process.env.NEXT_PUBLIC_CE_FILE_UTILITIES==='true')config.include.push(...['csv-merger','csv-splitter','csv-column-mapper','csv-to-excel'].map(id=>'/tools/'+id+'/'));
writeFileSync('out/_routes.json',JSON.stringify(config,null,2)+'\n');
