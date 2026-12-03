import type {MetadataRoute} from 'next';
import {siteUrl} from './seo';
import {content} from '../engine/tool-content';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['','tools/','help/','security/','legal/',...Object.keys(content).map(id=>'tools/'+id+'/')].map(path=>({url:siteUrl+'/'+path}))}
