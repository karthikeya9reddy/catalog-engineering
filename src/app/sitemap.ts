import type {MetadataRoute} from 'next';
import {siteUrl} from './seo';
import {content} from '../engine/tool-content';
import {intelligenceContent} from '../engine/intelligence/content';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['','tools/','help/','security/','legal/',...[...Object.keys(content),...Object.keys(intelligenceContent)].map(id=>'tools/'+id+'/')].map(path=>({url:siteUrl+'/'+path}))}
