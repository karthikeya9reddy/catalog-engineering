'use client';
import {useEffect,useState} from 'react';
import {publicToolIds,publicToolContent,type PublicToolId} from './tool-presentation';
import {siteUrl} from '../app/seo';

const favoriteKey='ce-favorites-v1';
export function readFavorites(raw:string|null):PublicToolId[]{
 if(raw===null)return [];
 if(raw.length>2048)throw Error('Invalid favorites');
 const data=JSON.parse(raw);
 if(!data||Object.keys(data).length!==2||data.version!==1||!Array.isArray(data.ids)||
    data.ids.length>20||new Set(data.ids).size!==data.ids.length||
    !data.ids.every((id:PublicToolId)=>publicToolIds.includes(id)))throw Error('Invalid favorites');
 return data.ids;
}

export default function ToolBookmarks({id}:{id?:PublicToolId}){
 const [ids,setIds]=useState<PublicToolId[]>([]);
 const [message,setMessage]=useState('');
 const [manual,setManual]=useState(false);
 useEffect(()=>{
   function refresh(){
     try{
       const raw=localStorage.getItem(favoriteKey);
       try{setIds(readFavorites(raw))}
       catch{setIds([]);localStorage.removeItem(favoriteKey);setMessage('Invalid favorites cleared.')}
     }catch{setMessage('Local favorites unavailable. You can still use all tools.')}
   }
   refresh();
   window.addEventListener('storage',refresh);
   return ()=>window.removeEventListener('storage',refresh);
 },[]);
 function save(tool?:PublicToolId){
   try{
     const previous=readFavorites(localStorage.getItem(favoriteKey));
     const next=tool?previous.includes(tool)?previous.filter(v=>v!==tool):[...previous,tool]:[];
     if(next.length)localStorage.setItem(favoriteKey,JSON.stringify({version:1,ids:next}));
     else localStorage.removeItem(favoriteKey);
     setIds(next);
     setMessage('Favorites updated on this device.');
   }catch{setMessage('Could not update favorites. Check browser storage permissions.')}
 }
 const url=id?siteUrl+'/tools/'+id+'/':'';
 async function copy(){
   try{await navigator.clipboard.writeText(url);setManual(false);setMessage('Public tool link copied.')}
   catch{setManual(true);setMessage('Select and copy the public link below.')}
 }
 if(!id&&!ids.length&&!message)return null;
 return <div>
 {id?<div className="actions">
 <button type="button" className="secondary" aria-pressed={ids.includes(id)} onClick={()=>save(id)}>{ids.includes(id)?'Remove favorite':'Save favorite on this device'}</button>
 <button type="button" className="secondary" onClick={copy}>Copy public link</button>
 </div>:ids.length>0&&<details className="studio-disclosure"><summary>Favorites ({ids.length})</summary>
 <ul>{ids.map(tool=><li key={tool}><a href={'/tools/'+tool+'/'}>{publicToolContent[tool].title}</a> <button className="secondary" onClick={()=>save(tool)}>Remove {publicToolContent[tool].title}</button></li>)}</ul>
 <button className="secondary" onClick={()=>save()}>Clear favorites</button></details>}
 <span role="status">{message}</span>
 {manual&&<label>Public link<input readOnly value={url} onFocus={e=>e.target.select()}/></label>}
 </div>
}
