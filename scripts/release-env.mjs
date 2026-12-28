/** Cloudflare Pages Git integration: main alone builds the full authorized release.
 * All other builds preserve explicit flags, including independent regression modes.
 * No credentials, dashboard writes, deploy hooks, or commerce authority. */
export const requiredFlags=['NEXT_PUBLIC_CE_WORKFLOW','NEXT_PUBLIC_CE_QUALITY','NEXT_PUBLIC_CE_READINESS','NEXT_PUBLIC_CE_OPERATIONS','NEXT_PUBLIC_CE_FILE_UTILITIES'];
export function productionPages(env){return env.CF_PAGES==='1'&&env.CF_PAGES_BRANCH==='main'}
export function releaseEnvironment(input){
 const env={...input};
 env.NEXT_PUBLIC_CE_PREVIEW=env.CF_PAGES==='1'&&!productionPages(env)?'true':'false';
 if(!productionPages(env))return env;
 if(env.NEXT_PUBLIC_SITE_URL===undefined)env.NEXT_PUBLIC_SITE_URL='https://catalog-engineering.pages.dev';
 if(env.NEXT_PUBLIC_SITE_URL.replace(/\/$/,'')!=='https://catalog-engineering.pages.dev')throw Error('Production requires the approved discovery origin');
 for(const key of requiredFlags){
  if(env[key]!==undefined&&env[key]!==''&&env[key]!=='true')throw Error('Full V1.6 production build requires '+key+'=true. Refusing partial release.');
  env[key]='true';
 }
 // The supplied release gates require OFF absent independent Shopify test-store evidence.
 env.NEXT_PUBLIC_CE_SHOPIFY_ADAPTER='false';
 return env;
}
