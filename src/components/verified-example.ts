import manifest from './synthetic-manifest.json';

type Entry=typeof manifest[keyof typeof manifest];
export async function verifiedExample(id:keyof typeof manifest,file:File,role:'first'|'second'='first',current:()=>boolean=()=>true){
 const entry:Entry=manifest[id];
 const input=entry?.inputs.find(v=>v.role===role);
 if(!Object.hasOwn(manifest,id)||entry.toolId!==id||
    !input||input.assetPath!=='embedded/'+id+'/'+role||!file.size||file.size>65536)
   throw Error('Example unavailable. Reload this page or select your own file.');
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 if(hex!==input.sha256)throw Error('Example integrity check failed. Reload before trying again.');
 if(!current())throw Error('Canceled');
 return file;
}
