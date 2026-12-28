import {readFileSync,readdirSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
import {requiredFlags,releaseEnvironment} from './release-env.mjs';

const origin='https://catalog-engineering.pages.dev';
const xml=readFileSync('out/sitemap.xml','utf8');
const links=Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),match=>match[1]);
const indexable=new Set(links);
const preview=process.env.CF_PAGES==='1'&&process.env.CF_PAGES_BRANCH!=='main';
const full=requiredFlags.every(key=>releaseEnvironment(process.env)[key]==='true');
assert.equal(indexable.size,links.length);
assert.equal(links.length,full?25:21);
const paths=new Set();
for(const url of links){
 const path=new URL(url).pathname;
 assert.equal(url,origin+path);
 assert(path.endsWith('/')&&!path.includes('//'));
 assert(!path.startsWith('/studio/'));
 const html=readFileSync('out'+path+'index.html','utf8');
 assert.equal(html.includes('noindex'),preview,path);
 assert(html.includes('rel="canonical" href="'+url+'"'),path);
 const heading=html.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1];
 assert(heading,path);
 if(!path.startsWith('/tools/')||path==='/tools/')continue;
 assert(!paths.has(heading),heading);
 paths.add(heading);
 assert(html.includes('JavaScript is required for local processing.'));
 for(const [,target] of html.matchAll(/<a [^>]*href="(\/tools\/[-a-z0-9]+\/)"/g)){
   assert(indexable.has(origin+target),target);
 }
}
assert.equal(paths.size,links.length-5);
assert(readFileSync('out/studio/index.html','utf8').includes('noindex'));
assert(readFileSync('out/robots.txt','utf8').includes(origin+'/sitemap.xml'));
assert(!readFileSync('out/robots.txt','utf8').includes('Disallow: /\n'));
for(const name of readdirSync('out',{recursive:true})){
 const path='out/'+name;
 if(statSync(path).isFile())assert(!readFileSync(path).includes('CE_PRIVATE'),name);
}
console.log('PASS',links.length,'canonical documents, unique public tool headings, static links, robots and private canary scan. Preview:',preview);
