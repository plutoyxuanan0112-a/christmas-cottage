const DB='christmas-cottage-v2',LEGACY='little-christmas-cottage-designs-v1',DRAFT='little-christmas-cottage-v1';
let dbPromise;
const open=()=>dbPromise||=(new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore('works',{keyPath:'id'});r.result.createObjectStore('settings');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('请关闭其他小屋窗口后重试'));}));
async function transaction(stores,mode,run){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction(stores,mode);let result;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('存储未完成'));run(tx,value=>result=value);});}
const read=(store,key)=>transaction([store],'readonly',(tx,done)=>{const r=key===undefined?tx.objectStore(store).getAll():tx.objectStore(store).get(key);r.onsuccess=()=>done(r.result);});
const put=(store,value,key)=>transaction([store],'readwrite',tx=>tx.objectStore(store).put(value,key));
export const saveDraft=state=>put('settings',{...state,_savedAt:Date.now()},'draft');
export async function loadDraft(legacy={}){try{const stored=await read('settings','draft');return stored&&(stored._savedAt||0)>=(legacy._savedAt||0)?stored:legacy;}catch{return legacy;}}
export async function initArchive(){
 if(await read('settings','migrated-v1'))return;
 let previous=[];try{previous=JSON.parse(localStorage.getItem(LEGACY)||'[]');}catch{}
 await transaction(['works','settings'],'readwrite',tx=>{if(Array.isArray(previous))for(const item of previous)if(validWork(item))tx.objectStore('works').put(item);tx.objectStore('settings').put(true,'migrated-v1');});
 try{localStorage.removeItem(LEGACY);}catch{}
}
export const listWorks=async()=>{await initArchive();return (await read('works')).sort((a,b)=>b.createdAt-a.createdAt);};
export const saveWork=async item=>{await initArchive();await put('works',item);};
export const deleteWork=id=>transaction(['works'],'readwrite',tx=>tx.objectStore('works').delete(id));
const imageOK=s=>typeof s==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
function validWork(i){return i&&typeof i.id==='string'&&/^[\w-]{1,100}$/.test(i.id)&&['tree','card','globe','letter'].includes(i.kind)&&Number.isFinite(i.createdAt)&&imageOK(i.preview)&&(!i.full||imageOK(i.full))&&i.state&&typeof i.state==='object'&&!Array.isArray(i.state);}
export async function exportBackup(current){return new Blob([JSON.stringify({format:'christmas-cottage',version:2,exportedAt:new Date().toISOString(),draft:current,works:await listWorks()})],{type:'application/json'});}
export async function importBackup(file){
 if(file.size>80*1024*1024)throw new Error('备份超过 80 MB，请分批保留作品后导出');
 const data=JSON.parse(await file.text());
 if(data?.format!=='christmas-cottage'||data.version!==2||!Array.isArray(data.works)||data.works.length>200||!data.works.every(validWork)||!data.draft||typeof data.draft!=='object'||Array.isArray(data.draft))throw new Error('不是有效的小屋备份文件');
 await transaction(['works','settings'],'readwrite',tx=>{for(const i of data.works)tx.objectStore('works').put(i);tx.objectStore('settings').put({...data.draft,_savedAt:Date.now()},'draft');tx.objectStore('settings').put(true,'migrated-v1');});
 return data.works.length;
}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}
export function emergencyDraft(state){try{localStorage.setItem(DRAFT,JSON.stringify({...state,_savedAt:Date.now()}));return true;}catch{return false;}}
