import './style.css';
import './workshop.css';
import {createIcons,X,ArrowLeft,Snowflake,Lightbulb,Check,Mail,Download,Image,Images,Share,Sparkles,Sun,Activity,Power,Volume2,ChevronLeft,ChevronRight,ChevronUp,ChevronDown,RotateCcw,Undo2,Eraser} from 'lucide';
import {THREE,v,mesh} from './engine';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createRoom} from './room';
import {createTree} from './tree';
import {createGifts,giftModel} from './gifts';
import {createTableObjects} from './table';
import {renderUI} from './ui';
import {createCardEditor} from './card-editor';
import {softwareQuality} from './quality';
import {createPreviews} from './previews';
import {bindColors,syncColors} from './color-system';
import {createCat} from './cat';
import {createWreath} from './wreath';
import {createBook} from './book';
import {createAmbience} from './ambience';
import {createCompletion} from './completion';
import {createNavigation} from './navigation';
import {editPose} from './edit-views';
import {globeStyles} from './snowglobe';
import {saveDraft,loadDraft,emergencyDraft,exportBackup,importBackup,downloadBlob} from './storage';
renderUI(document.querySelector('#app'));createIcons({icons:{X,ArrowLeft,Snowflake,Lightbulb,Check,Mail,Download,Image,Images,Share,Sparkles,Sun,Activity,Power,Volume2,ChevronLeft,ChevronRight,ChevronUp,ChevronDown,RotateCcw,Undo2,Eraser}});
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),KEY='little-christmas-cottage-v1',RESUME='cottage-resume-workshop';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}');}catch{}
let cat,wreath,book,cardEditor;const ambience=createAmbience(),navigation=createNavigation();let renderer,tree,room,gifts,table,scene,camera,ambient,keyLight,quality,previews,mode='room',phase='loading',selected='ORB01',activeTreeTab='ornaments',lighting=saved.lighting!==false,snowing=saved.snowing!==false;
let target=v(),motion=null,software=false,editorShown=false,ghost=null;
const mobile=()=>innerWidth<640,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const snapshot=()=>({...tree.serialize(),...gifts?.serialize(),...table?.serialize(),...cat?.serialize(),...wreath?.serialize(),...book?.serialize(),...room?.serialize(),lighting,snowing});
let pendingDraft;
function persist(){if(renderer)renderer.shadowMap.needsUpdate=true;quality?.apply(scene);if(!tree)return;const state=snapshot();pendingDraft=state;saveDraft(state).catch(()=>{if(pendingDraft===state&&!emergencyDraft(state))feedback('浏览器空间不足，请先导出作品备份');}).finally(()=>{if(pendingDraft===state)pendingDraft=null;});}
window.addEventListener('pagehide',()=>{if(pendingDraft)emergencyDraft(pendingDraft);});
async function photoData(file){
 const url=URL.createObjectURL(file);
 try{const img=new window.Image();img.src=url;await img.decode();const scale=Math.min(1,880/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const x=c.getContext('2d');x.fillStyle='#efe2ca';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8);}finally{URL.revokeObjectURL(url);}
}
function pose(view){return editPose(view,{table,wreath,aspect:camera.aspect,phone:mobile()})||navigation.roomPose();}
const sceneSize=new THREE.Vector2();
function resize(){const r=$('#scene').getBoundingClientRect();if(!r.width||!r.height)return;const ratio=software?Math.min(1,680/r.width,760/r.height):Math.min(devicePixelRatio,1.75);if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);renderer.getSize(sceneSize);if(sceneSize.x!==r.width||sceneSize.y!==r.height)renderer.setSize(r.width,r.height);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();}
const dockViews={tree:'tools',table:'table-tools',globe:'globe-tools',wreath:'wreath-tools',rug:'rug-tools',sofa:'sofa-tools',lighting:'lighting-tools',ceiling:'ceiling-tools',floor:'floor-tools',curtain:'curtain-tools',tv:'tv-tools'};
function syncView(){const docked=Object.hasOwn(dockViews,mode);$('#app').classList.toggle('docked',docked);$('#app').dataset.view=mode;$('#dock').hidden=!docked;$('#dock').inert=phase!=='idle';$('#back').hidden=!docked&&mode!=='book';$('#room-movement').hidden=mode!=='room'||phase!=='idle';$('#view-home').hidden=mode!=='room'||phase!=='idle';$('#back').disabled=phase!=='idle'&&phase!=='moving';for(const [view,id] of Object.entries(dockViews))$('#'+id).hidden=mode!==view;if(renderer)resize();}
const viewRotation=new THREE.Matrix4(),endRotation=new THREE.Quaternion(),viewUp=v(0,1,0);
function transition(next){if(phase!=='idle'||next===mode)return;if(next==='envelope'){cardEditor?.open();return;}const fromMode=mode;if(fromMode==='globe')table.end();if(fromMode==='book')book.end();mode=next;if(ghost)ghost.visible=false;
 phase='moving';navigation.enter(next);syncView();const end=pose(next),distance=camera.position.distanceTo(end.pos);
 motion={start:performance.now(),from:camera.position.clone(),rotation:camera.quaternion.clone(),fovFrom:camera.fov,duration:reduce?1:THREE.MathUtils.clamp(430+distance*80,480,1060),begun:false};}
function treeTab(tab){activeTreeTab=tab;all('[data-tree-tab]').forEach(b=>{const a=b.dataset.treeTab===tab;b.classList.toggle('active',a);b.setAttribute('aria-selected',a);});all('[data-tree-panel]').forEach(p=>p.hidden=p.dataset.treePanel!==tab);if(tab==='gifts')previews?.gift(gifts.draft());else if(ghost)ghost.visible=false;}
function mark(attr,value){all('['+attr+']').forEach(b=>{const a=b.getAttribute(attr)===value;b.classList.toggle('active',a);b.setAttribute('aria-pressed',a);});}
function updateTreeUI(){const s=tree.serialize();syncColors(document,'lights',s.lightColor);syncColors(document,'bow',s.bowColor);for(const [attr,k] of [['data-color','lightColor'],['data-mode','lightMode'],['data-light-style','lightStyle'],['data-topper','topper'],['data-base','base'],['data-bow-color','bowColor'],['data-bow-style','bowStyle']])mark(attr,s[k]);}
function updateGiftUI(){const d=gifts.draft();for(const [attr,k] of [['data-gift-shape','shape'],['data-gift-paper','paper'],['data-gift-ribbon','ribbon'],['data-gift-bow','bow'],['data-gift-pattern','pattern']])mark(attr,d[k]);syncColors(document,'gift-paper',d.paper);syncColors(document,'gift-ribbon',d.ribbon);$('#new-gift').hidden=!gifts.editing();if(mode==='tree'&&activeTreeTab==='gifts')previews.gift(d);if(ghost){scene.remove(ghost);ghost.traverse(m=>{if(m.isMesh)m.material.dispose();});}ghost=giftModel(d);ghost.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.45;m.material.depthWrite=false;m.castShadow=false;}});ghost.visible=false;scene.add(ghost);}
function updateGlobeUI(){const t=table.getGlobeTheme();mark('data-globe-style',t.style);mark('data-globe-landscape',t.landscape||globeStyles[t.style]?.landscape);mark('data-globe-frame',t.frame);$('#remove-globe-photo').hidden=!table.serialize().photo;}
function feedback(text){const e=$('#feedback');e.textContent=text;e.hidden=false;clearTimeout(feedback.timeout);feedback.timeout=setTimeout(()=>e.hidden=true,2000);}
function category(attr,panel,key){all('['+attr+']').forEach(b=>{const active=b.getAttribute(attr)===key;b.classList.toggle('active',active);b.setAttribute('aria-selected',active);});all('['+panel+']').forEach(p=>p.hidden=p.getAttribute(panel)!==key);}
function updateCatUI(){const t=cat.theme();for(const key of ['hat','clothes','bow'])mark('data-cat-'+key,t[key]);for(const key of ['fur','clothes','bow'])syncColors(document,'cat-'+key,t[key==='fur'?'fur':key+'Color']);}
function updateRoomLights(){mark('data-room-lamp',room.fixtures.serialize().floorLampStyle);$('#focus-lights').setAttribute('aria-pressed',lighting);}
let ceilingLevel;
function applyCeilingLighting(dt){
 const goal=Number(lighting);
 ceilingLevel=dt==null||reduce?goal:THREE.MathUtils.damp(ceilingLevel,goal,6.1,dt);
 if(Math.abs(ceilingLevel-goal)<.001)ceilingLevel=goal;
 ambient.intensity=.235+.845*ceilingLevel;
 keyLight.intensity=.075+1.225*ceilingLevel;
 scene.environmentIntensity=.085+.265*ceilingLevel;
 room.setCeilingPower(ceilingLevel);
 room.fixtures.setCeilingPower(lighting,ceilingLevel);
}
function toggleCeiling(){lighting=!lighting;applyCeilingLighting(0);updateRoomLights();persist();}
function toggleFloorLamp(){room.fixtures.setFloorPower(!room.fixtures.floorOn());updateRoomLights();persist();}
function toggleCurtain(){const open=room.window.toggle();const button=$('#curtain-toggle');button.textContent=open?'拉上窗帘':'拉开窗帘';button.setAttribute('aria-pressed',String(open));persist();}
async function start(){try{saved=await loadDraft(saved);lighting=saved.lighting!==false;snowing=saved.snowing!==false;scene=new THREE.Scene();scene.background=new THREE.Color('#cab599');scene.fog=new THREE.Fog('#cab599',15,25);camera=new THREE.PerspectiveCamera(41,innerWidth/innerHeight,.05,40);renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;renderer.outputColorSpace=THREE.SRGBColorSpace;$('#scene').appendChild(renderer.domElement);const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');software=!!(debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)));if(software)renderer.shadowMap.enabled=false;resize();
 if(!software){const pmrem=new THREE.PMREMGenerator(renderer),environment=new RoomEnvironment();scene.environment=pmrem.fromScene(environment,.03).texture;scene.environmentIntensity=.35;environment.dispose();pmrem.dispose();}
 ambient=new THREE.HemisphereLight('#ffe3bf','#79634b',1.08);scene.add(ambient);keyLight=new THREE.DirectionalLight('#ffe0ad',1.3);keyLight.position.set(-1.2,4.9,3.2);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);Object.assign(keyLight.shadow.camera,{left:-6,right:6,top:5,bottom:-4});keyLight.shadow.bias=-.0007;keyLight.shadow.normalBias=.022;scene.add(keyLight);
 room=await createRoom(scene,saved);gifts=createGifts(scene,saved,persist);table=createTableObjects(scene,saved,persist,room.tableRoot);tree=createTree(scene,saved,persist,software);cat=createCat(scene,saved,persist);cat.root.visible=false;wreath=createWreath(scene,saved,persist);book=await createBook(scene,saved,persist);await tree.assetsReady;room.setSnow(snowing);previews=createPreviews(tree,scene.environment);previews.update();if(software){quality=softwareQuality();quality.apply(scene);}
 const p=pose('room');camera.position.copy(p.pos);target.copy(p.look);camera.fov=p.fov;camera.updateProjectionMatrix();camera.lookAt(target);treeTab('ornaments');mark('data-ornament',selected);updateTreeUI();updateGiftUI();updateGlobeUI();category('data-gift-tab','data-gift-panel','shape');category('data-globe-tab','data-globe-panel','style');category('data-ornament-category','data-ornament-group','baubles');mark('data-wreath',wreath.style());$('#audio-toggle').setAttribute('aria-pressed','false');$('#snow-toggle').setAttribute('aria-pressed',snowing);
 const explorations=[...room.proxies];const fireProxy=mesh(new THREE.BoxGeometry(2.1,1.8,.7),new THREE.MeshBasicMaterial({visible:false}),scene,[1.16,1,-1.4]);fireProxy.castShadow=false;fireProxy.userData.explore='fire';explorations.push(fireProxy);
 const cursor=new THREE.Mesh(new THREE.TorusGeometry(.035,.003,5,24),new THREE.MeshBasicMaterial({color:'#d8bd8a',transparent:true,opacity:.7}));scene.add(cursor);cursor.visible=false;const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),floor=new THREE.Plane(v(0,1,0),-.025);
 function cast(e){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const r=$('#scene').getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);}
  function hitObjects(e){cast(e);if(mode==='book')return ray.intersectObjects(book.turnProxy.visible?[book.turnProxy]:[],false)[0];if(mode==='tree')return ray.intersectObjects(activeTreeTab==='gifts'?gifts.proxies():[tree.proxy,...tree.bodies()],true)[0];return ray.intersectObjects([...table.proxies,...gifts.proxies(),tree.proxy,...tree.bodies(),wreath.proxy,...[book.proxy,book.turnProxy].filter(m=>m.visible),...explorations,...room.furnitureTargets(),...room.fixtures.targets(),...room.fixtures.bodies(),room.floorProxy],true)[0];}
 function existing(){return ray.intersectObjects(tree.bodies(),false)[0];}
 function placeGift(point){const placed=gifts.place(point);if(!placed){feedback('这片地面已经放满了');return;}cursor.position.set(...placed.position);cursor.rotation.x=-Math.PI/2;cursor.visible=true;setTimeout(()=>cursor.visible=false,650);updateGiftUI();}
 let down=null;renderer.domElement.addEventListener('pointerdown',e=>{if(phase!=='idle')return;down={x:e.clientX,y:e.clientY,moved:false};navigation.down(e);renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(phase!=='idle')return;if(down){if(mode==='book'){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.moved=true;if(down.moved)return;}else if(navigation.move(e)){down.moved=true;cursor.visible=false;ghost.visible=false;return;}}
 const h=hitObjects(e);renderer.domElement.style.cursor=h?'pointer':'grab';cursor.visible=false;ghost.visible=false;if(mode==='tree'&&activeTreeTab==='gifts'){const f=ray.ray.intersectPlane(floor,v());const resolved=f&&gifts.resolve(f);if(resolved&&!h?.object.userData.tableObject){ghost.position.copy(resolved);ghost.visible=true;renderer.domElement.style.cursor='copy';}return;}if(mode==='tree'&&h?.object===tree.proxy&&!existing()){const a=tree.nearest(h.point);cursor.position.copy(tree.worldAnchor(a).add(v(0,.155,0)));cursor.lookAt(camera.position);cursor.visible=true;}});
 renderer.domElement.addEventListener('pointerleave',()=>{cursor.visible=false;ghost.visible=false;});renderer.domElement.addEventListener('pointercancel',e=>{navigation.up(e);down=null;});renderer.domElement.addEventListener('wheel',e=>{if(phase!=='idle')return;e.preventDefault();navigation.wheel(e.deltaY);},{passive:false});renderer.domElement.addEventListener('pointerup',e=>{const navDrag=navigation.up(e);if(!down)return;const dragged=navDrag||down.moved,dx=e.clientX-down.x;down=null;if(dragged&&mode==='book'&&phase==='idle'){if(Math.abs(dx)>25)book.flip(dx<0?1:-1);return;}if(dragged||phase!=='idle')return;cursor.visible=false;ghost.visible=false;const h=hitObjects(e),kind=h?.object.userData;
  if(mode==='tree'){
   if(activeTreeTab==='gifts'){
    if(kind?.giftId){gifts.edit(kind.giftId);updateGiftUI();return;}
    const f=ray.ray.intersectPlane(floor,v());
    if(f&&gifts.inArea(f))placeGift(f);else feedback('请点树下的地板，或选择「放到树下」');
   }else if(activeTreeTab==='ornaments'&&(h?.object===tree.proxy||kind?.list)){
    const old=existing();if(old)tree.remove(old.object.userData.list[old.instanceId].id);else tree.add(tree.nearest(h.point),selected);
   }
   return;
  }
  if(mode==='globe'){if(kind?.tableObject==='globe')table.shake();return;}
  if(mode==='tv'){if(kind?.explore==='tv')room.tv.togglePlayback();return;}
  if(mode==='curtain'){if(kind?.explore==='window')toggleCurtain();return;}
  if(mode!=='room'&&mode!=='book'){if(mode==='wreath'&&kind?.explore==='wreath')wreath.interact();return;}
  if(kind?.lampSwitch){toggleFloorLamp();return;}
  if(Number.isInteger(kind?.cabinetDoor)){room.fixtures.toggleCabinet(kind.cabinetDoor);persist();return;}
  if(kind?.giftId){if(mode!=='tree')transition('tree');treeTab('gifts');gifts.edit(kind.giftId);updateGiftUI();return;}
 if(kind?.explore==='rug'){transition('rug');return;}
 if(kind?.explore==='window'){toggleCurtain();transition('curtain');return;}
 if(kind?.explore==='floor'||kind?.explore==='ceiling'){transition(kind.explore);return;}
 if(kind?.explore==='tv'){room.tv.open();transition('tv');return;}
 if(kind?.explore==='wreath'){wreath.interact();if(mode!=='wreath')transition('wreath');return;}if(kind?.explore==='book-page'&&mode==='book'){const local=book.root.worldToLocal(h.point.clone());book.flip(local.x>=(innerWidth<640?.28:0)?1:-1);return;}
 if(kind?.explore==='sofa'||kind?.explore==='table'){transition(kind.explore);return;}
 if(kind?.tableObject){transition(kind.tableObject);return;}
 if(kind?.list||h?.object===tree.proxy){transition('tree');return;}if(['lighting','book'].includes(kind?.explore))transition(kind.explore);
 });
 $('#back').onclick=()=>{if(phase==='moving'&&mode!=='room'){phase='idle';motion=null;}transition('room');};window.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='room'&&!$('dialog[open]'))$('#back').click();});all('[data-tree-tab]').forEach(b=>b.onclick=()=>treeTab(b.dataset.treeTab));all('[data-ornament]').forEach(b=>b.onclick=()=>{selected=b.dataset.ornament;mark('data-ornament',selected);updateTreeUI();});all('[data-color]').forEach(b=>b.onclick=()=>{tree.setLight(b.dataset.color,tree.serialize().lightMode);updateTreeUI();});all('[data-mode]').forEach(b=>b.onclick=()=>{tree.setLight(tree.serialize().lightColor,b.dataset.mode);updateTreeUI();});all('[data-light-style]').forEach(b=>b.onclick=()=>{tree.setLightStyle(b.dataset.lightStyle);updateTreeUI();});
 for(const [attr,key] of [['data-topper','topper'],['data-base','base'],['data-bow-color','bowColor'],['data-bow-style','bowStyle']])all('['+attr+']').forEach(b=>b.onclick=()=>{tree.setStyle({[key]:b.getAttribute(attr)});updateTreeUI();previews.bows();});
 for(const [attr,key] of [['data-gift-shape','shape'],['data-gift-paper','paper'],['data-gift-ribbon','ribbon'],['data-gift-bow','bow'],['data-gift-pattern','pattern']])all('['+attr+']').forEach(b=>b.onclick=()=>{gifts.setDraft({[key]:b.getAttribute(attr)});updateGiftUI();});

 all('[data-globe-tab]').forEach(b=>b.onclick=()=>category('data-globe-tab','data-globe-panel',b.dataset.globeTab));all('[data-ornament-category]').forEach(b=>b.onclick=()=>category('data-ornament-category','data-ornament-group',b.dataset.ornamentCategory));
 for(const [attr,key] of [['data-globe-style','style'],['data-globe-landscape','landscape'],['data-globe-frame','frame']])all('['+attr+']').forEach(b=>b.onclick=()=>{table.setGlobeTheme({[key]:b.getAttribute(attr)});updateGlobeUI();previews.globe(table.getGlobeTheme());});
 $('#view-home').onclick=()=>navigation.reset();all('[data-move]').forEach(b=>b.onclick=()=>navigation.step(b.dataset.move));
 all('[data-gift-tab]').forEach(b=>b.onclick=()=>category('data-gift-tab','data-gift-panel',b.dataset.giftTab));
 all('[data-wreath]').forEach(b=>b.onclick=()=>{wreath.setStyle(b.dataset.wreath);mark('data-wreath',wreath.style());});
 $('#audio-toggle').onclick=async()=>{const button=$('#audio-toggle');if(button.disabled)return;button.disabled=true;try{button.setAttribute('aria-pressed',await ambience.toggle());}catch{button.setAttribute('aria-pressed','false');feedback('背景音乐暂时无法播放，请重试');}finally{button.disabled=false;}};
 window.addEventListener('keydown',e=>{if(mode==='book'&&phase==='idle'&&!$('dialog[open]')&&['ArrowLeft','ArrowRight'].includes(e.key))book.flip(e.key==='ArrowRight'?1:-1);});
 $('#new-gift').onclick=()=>{gifts.newGift();updateGiftUI();};
 $('#place-gift').onclick=()=>placeGift();
 bindColors(document,(key,color)=>{
  if(key==='lights'){tree.setLight(color,tree.serialize().lightMode);updateTreeUI();}
  if(key==='bow'){tree.setStyle({bowColor:color});updateTreeUI();previews.bows();}
  if(key==='gift-paper'||key==='gift-ribbon'){gifts.setDraft({[key==='gift-paper'?'paper':'ribbon']:color});updateGiftUI();}
 });
 $('#clear-tree').onclick=()=>{tree.clear();feedback('挂饰已清空，可点击撤销恢复');};$('#undo-tree').onclick=()=>{if(!tree.undo())feedback('暂时没有可撤销的操作');};
 const lock=()=>{if(phase!=='idle'||$('dialog[open]'))return false;phase='finishing';$('#scene-actions').inert=true;$('.ambient-controls').inert=true;syncView();return true;};
 const unlock=()=>{phase='idle';$('#scene-actions').inert=false;$('.ambient-controls').inert=false;syncView();};
 const designKeys={tree:[...Object.keys(tree.serialize()),...Object.keys(gifts.serialize())],letter:['wish','paperTheme'],card:['cardState'],globe:['photo','globeTheme']};
 const selectState=(type,state)=>Object.fromEntries((designKeys[type]||[]).filter(k=>k in state).map(k=>[k,state[k]]));
 const completion=createCompletion(scene,tree,gifts,renderer,feedback,camera,room,table,cat,wreath,book,{lock,unlock,reduced:reduce,reopenCard:()=>cardEditor?.open(),getSnapshot:type=>selectState(type,snapshot()),restoreSnapshot:async(state,type)=>{try{const restored={...snapshot(),...selectState(type,state||{})};if(type==='letter')restored.cardState={...restored.cardState,message:state?.wish||''};await saveDraft(restored);try{sessionStorage.setItem(RESUME,type);}catch{}location.reload();}catch{feedback('浏览器存储空间不足，无法载入作品');}}});
 cardEditor=createCardEditor(table,canvas=>completion.openCard(canvas));
 mark('data-rug-style',room.rugStyle());all('[data-rug-style]').forEach(b=>b.onclick=()=>{room.setRug(b.dataset.rugStyle);mark('data-rug-style',room.rugStyle());persist();});
 for(const type of ['sofa','table']){mark(`data-${type}-style`,room.serialize()[`${type}Style`]);all(`[data-${type}-style]`).forEach(b=>b.onclick=()=>{const id=b.getAttribute(`data-${type}-style`);room.setFurniture(type,id);mark(`data-${type}-style`,id);persist();});}
 $('#export-backup').onclick=async()=>{try{downloadBlob(await exportBackup(snapshot()),'christmas-cottage-backup.json');$('#archive-status').textContent='备份已导出，包含当前小屋和全部作品。';}catch{$('#archive-status').textContent='备份未能导出，请检查浏览器存储是否可用。';}};
 $('#import-backup').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{await importBackup(file);location.reload();}catch(err){$('#archive-status').textContent=err.message==='Unexpected end of JSON input'?'备份文件不完整':err.message;}};
 $('#finish-globe').onclick=()=>completion.openGlobe();
 $('#photo-upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;const url=URL.createObjectURL(file);try{await table.loadPhoto(url);updateGlobeUI();}catch{feedback('照片无法读取，请试试 JPG 或 PNG');}finally{URL.revokeObjectURL(url);e.target.value='';}};
 $('#remove-globe-photo').onclick=()=>{table.clearPhoto();updateGlobeUI();};
  $('#snow-toggle').onclick=()=>{snowing=!snowing;room.setSnow(snowing);$('#snow-toggle').setAttribute('aria-pressed',snowing);persist();};
  $('#focus-lights').onclick=toggleCeiling;all('[data-room-lamp]').forEach(b=>b.onclick=()=>{room.fixtures.setStyle(b.dataset.roomLamp);updateRoomLights();persist();});updateRoomLights();
  applyCeilingLighting();
  let ducked=false;
  room.tv.onChange(s=>{
   const useDuck=s.on&&s.playing&&!s.muted&&!s.error;
   if(ducked!==useDuck){ducked=useDuck;ambience.setDucked(ducked);}
   $('#tv-play').textContent=s.playing?'暂停':'继续播放';
   $('#tv-sound').textContent=s.muted?'打开电视声音':'关闭电视声音';$('#tv-sound').setAttribute('aria-pressed',!s.muted);
   $('#tv-status').textContent=s.on&&s.error?'播放失败，请重试':'';
  });
  $('#tv-play').onclick=room.tv.togglePlayback;$('#tv-sound').onclick=room.tv.toggleAudio;$('#tv-exit').onclick=()=>transition('room');
  $('#tv-power').onclick=()=>{room.tv.close();transition('room');};
  for(const [key,set] of [['floor',room.setFloorStyle],['ceiling',room.fixtures.setCeilingStyle],['curtain',room.window.setStyle]]){
   const attr=`data-${key}-style`,sync=()=>mark(attr,room.serialize()[`${key}Style`]);sync();
   all(`[${attr}]`).forEach(b=>b.onclick=()=>{set(b.getAttribute(attr));sync();persist();});
  }
  $('#curtain-toggle').textContent=room.window.state().curtainOpen?'拉上窗帘':'拉开窗帘';$('#curtain-toggle').onclick=toggleCurtain;
 new ResizeObserver(()=>{if(renderer)resize();}).observe($('#scene'));window.addEventListener('resize',resize);
 phase='idle';syncView();navigation.enter('room');navigation.synchronize(camera,target);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);renderer.render(scene,camera);$('#loading').classList.add('hide');setTimeout(()=>$('#loading').remove(),700);
 let last=performance.now(),lastShadow=0;

 function animate(t){if(document.hidden||document.querySelector('#design-library[open],#card-editor[open],#completion[open],#saved-preview[open]')){last=t;requestAnimationFrame(animate);return;}const dt=Math.min((t-last)/1000,.5);last=t;
 if(motion){const m=motion,u=THREE.MathUtils.clamp((t-m.start)/m.duration,0,1),f=u*u*u*(u*(u*6-15)+10),end=pose(mode);
 camera.position.copy(m.from).lerp(end.pos,f);
 endRotation.setFromRotationMatrix(viewRotation.lookAt(end.pos,end.look,viewUp));
 camera.quaternion.copy(m.rotation).slerp(endRotation,f);
 camera.fov=THREE.MathUtils.lerp(m.fovFrom,end.fov,f);camera.updateProjectionMatrix();
 if(!m.begun&&u>.32&&mode==='book'){m.begun=true;book.begin();}
 if(u===1){target.copy(end.look);motion=null;phase='idle';syncView();navigation.synchronize(camera,target);}}
 else if(phase==='idle')navigation.apply(camera,target,pose(mode),dt);
 if(ceilingLevel!==Number(lighting))applyCeilingLighting(dt);
 table.tick(dt,t);gifts.tick(dt);tree.tick(t);room.update(t,dt);room.fixtures.tick(dt);wreath.tick(dt,t);book.tick(dt);
 quality?.apply(scene);quality?.tick();if(!software&&t-lastShadow>180){renderer.shadowMap.needsUpdate=true;lastShadow=t;}renderer.render(scene,camera);renderer.shadowMap.autoUpdate=false;requestAnimationFrame(animate);
 }requestAnimationFrame(animate);
 try{const resume=sessionStorage.getItem(RESUME);sessionStorage.removeItem(RESUME);if(resume==='card'||resume==='letter')transition('envelope');else if(resume==='tree'||resume==='globe')transition(resume);}catch{}
 }catch(e){$('#loading').hidden=true;$('#error').hidden=false;}}
start();
