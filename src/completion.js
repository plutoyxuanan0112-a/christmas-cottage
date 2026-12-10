import {THREE,v} from './engine';
import {downloadCanvas} from './paper';
import {renderCapture,treeCamera} from './capture';
import {listWorks,saveWork,deleteWork} from './storage';
import {createNoteShare} from './share';


const labels={tree:['圣诞树','把点亮的这棵树分享给朋友，或保存成壁纸。'],card:['圣诞卡片','正反面都已收好，可保存或分享。'],letter:['信笺','圣诞信笺'],globe:['圣诞雪球','轻轻摇动，让雪落在你的设计里。']};

export function createCompletion(scene,tree,gifts,renderer,feedback,currentCamera,room,table,cat,wreath,book,options={}){
 let card=null,kind='tree',filename='christmas-cottage.png';const dialog=document.querySelector('#completion'),library=document.querySelector('#design-library');
 const hiddenForTree=()=>[...room.captureHidden,table.root,cat?.root,wreath?.root,book?.root].filter(Boolean);
 const share=createNoteShare();let currentState={},archiveWrite=Promise.resolve();
 const readArchive=listWorks;
 const thumbnail=canvas=>{const c=document.createElement('canvas'),s=Math.min(1,1440/Math.max(canvas.width,canvas.height));c.width=Math.round(canvas.width*s);c.height=Math.round(canvas.height*s);c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.84);};
 function saveArchive(canvas,type){
  const item={id:crypto.randomUUID?.()||String(Date.now()),kind:type,createdAt:Date.now(),preview:thumbnail(canvas),full:canvas.toDataURL('image/png'),state:currentState};
  archiveWrite=archiveWrite.then(()=>saveWork(item)).catch(()=>{document.querySelector('#completion-note').textContent='这件作品未能存入浏览器，请先保存图片。';feedback('保存未完成，请检查存储空间');});
 }
 const savedPreview=document.querySelector('#saved-preview'),savedImage=savedPreview.querySelector('img'),savedFaces=savedPreview.querySelector('nav');
 let activeSaved=null,previewEpoch=0;
 async function showSavedFace(side){
  if(!activeSaved)return;
  const epoch=++previewEpoch,preview=activeSaved.full||activeSaved.preview;
  for(const b of savedFaces.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.savedFace===side);
  if(side==='pair'){savedImage.src=preview;return;}
  const source=new Image();source.src=preview;
  try{await source.decode();}catch{return;}
  if(epoch!==previewEpoch)return;
  const canvas=document.createElement('canvas'),sx=source.naturalWidth/2220,sy=source.naturalHeight/1600;
  canvas.width=Math.round(1050*sx);canvas.height=Math.round(1480*sy);
  canvas.getContext('2d').drawImage(source,(side==='front'?40:1130)*sx,70*sy,1050*sx,1480*sy,0,0,canvas.width,canvas.height);
  savedImage.src=canvas.toDataURL();
 }
 for(const b of savedFaces.querySelectorAll('button'))b.onclick=()=>showSavedFace(b.dataset.savedFace);
 function showSaved(item){
  if(!item?.preview)return;
  activeSaved=item;const title=labels[item.kind]?.[0]||'圣诞作品';
  savedPreview.querySelector('h2').textContent=title;
  savedFaces.hidden=true;savedImage.alt=title;showSavedFace('pair');
  if(item.kind==='card')savedImage.decode().then(()=>{if(activeSaved===item&&Math.abs(savedImage.naturalWidth/savedImage.naturalHeight-2220/1600)<.015)savedFaces.hidden=false;}).catch(()=>{});
  savedPreview.showModal();
 }
 async function renderLibrary(){
  const host=document.querySelector('#design-list');host.textContent='正在读取作品…';await archiveWrite;let list;try{list=await readArchive();}catch{host.textContent='无法读取浏览器作品库，请检查存储权限。';return;}host.innerHTML=list.length?list.map(item=>`<article class="design-card" data-design="${item.id}"><button class="design-cover" data-open-design="${item.id}" aria-label="预览${labels[item.kind]?.[0]||'圣诞作品'}"><img src="${item.preview}" alt=""></button><div><small>${new Date(item.createdAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small><h3>${labels[item.kind]?.[0]||'圣诞作品'}</h3></div><div class="design-actions"><button data-open-design="${item.id}">预览</button><button data-resume="${item.id}">继续制作</button><button data-delete-design="${item.id}" aria-label="删除作品">删除</button></div></article>`).join(''):'<div class="empty-library">完成圣诞树、卡片或雪球后，成品会自动保存在这里。</div>';
  host.querySelectorAll('[data-open-design]').forEach(button=>button.onclick=()=>showSaved(list.find(record=>record.id===button.dataset.openDesign)));
  host.querySelectorAll('[data-resume]').forEach(button=>button.onclick=()=>{const item=list.find(record=>record.id===button.dataset.resume);if(!item)return;options.restoreSnapshot?.(item.state,item.kind);});
  host.querySelectorAll('[data-delete-design]').forEach(button=>button.onclick=async()=>{try{await deleteWork(button.dataset.deleteDesign);renderLibrary();}catch{feedback('删除未完成，请重试');}});
 }
 function capture(width,height,border=false){const c=renderCapture(scene,renderer,currentCamera,treeCamera(tree,gifts,width/height),width,height,hiddenForTree());if(border){const x=c.getContext('2d');x.strokeStyle='#d5b882aa';x.lineWidth=2;x.strokeRect(26,26,width-52,height-52);}return c;}
 let wallpaper=null;
 function close(){dialog.close();if(kind==='card')options.reopenCard?.();}
 function open(canvas,type,name){
  card=canvas;kind=type;filename=name;currentState=options.getSnapshot?.(type)||{};const [title,note]=labels[type],data=canvas.toDataURL();dialog.dataset.kind=type;document.querySelector('#completion-title').textContent=title;document.querySelector('#completion-note').textContent=note;document.querySelector('#completion-preview').src=data;document.querySelector('#completion-preview').alt=title;document.querySelector('#save-label').textContent=type==='tree'?'保存壁纸':'保存图片';saveArchive(canvas,type);dialog.showModal();
 }
 const finish=document.querySelector('#finish-tree');finish.onclick=async()=>{if(!options.lock?.())return;finish.disabled=true;try{await tree.playShowcase(options.reduced);const card=capture(1080,1320,true);wallpaper=capture(1080,1920);open(card,'tree','christmas-cottage.png');}catch(e){feedback('图片暂时无法生成');}finally{tree.endShowcase();finish.disabled=false;options.unlock?.();}};
 document.querySelector('#continue-editing').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 document.querySelector('#save-wallpaper').onclick=async()=>{try{const result=kind==='tree'?wallpaper:card;await downloadCanvas(result,kind==='tree'?'christmas-wallpaper.png':filename);}catch(e){feedback('图片暂时无法保存');}};
 document.querySelector('#share-card').onclick=()=>{
  if(card)share.open(card,kind,currentState);
 };
 document.querySelector('#share-saved').onclick=async()=>{const item=activeSaved;if(!item)return;try{const image=new Image();image.src=item.full||item.preview;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d').drawImage(image,0,0);await share.open(canvas,item.kind,item.state);}catch{feedback('作品图片无法读取');}};
 document.querySelector('#open-library').onclick=()=>{renderLibrary();library.showModal();};
 document.querySelector('#close-library').onclick=()=>library.close();
 document.querySelector('#close-saved-preview').onclick=()=>savedPreview.close();
 savedPreview.addEventListener('close',()=>{activeSaved=null;previewEpoch++;});
 library.addEventListener('cancel',event=>{event.preventDefault();library.close();});
 return {capture,openCard:canvas=>open(canvas,'card','christmas-card.png'),openGlobe:()=>{try{
  const center=table.globe.localToWorld(v(0,.265,0)),cam=new THREE.PerspectiveCamera(32,1080/1320,.03,40);cam.position.copy(center).add(v(.035,.06,1.24));cam.lookAt(center);
  const studio=new THREE.Scene();studio.background=new THREE.Color('#ded1bd');studio.environment=scene.environment;studio.environmentIntensity=.55;
  const globe=table.globe.clone(true);table.globe.matrixWorld.decompose(globe.position,globe.quaternion,globe.scale);studio.add(globe,new THREE.HemisphereLight('#fff0d9','#82705e',1.9));
  const key=new THREE.DirectionalLight('#ffead1',2);key.position.copy(center).add(v(-2,3,2));studio.add(key);
  const card=renderCapture(studio,renderer,currentCamera,cam,1080,1320,[],scene);open(card,'globe','christmas-snowglobe.png');
 }catch(e){feedback('图片暂时无法生成');}}};
}
