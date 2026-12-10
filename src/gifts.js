import {THREE,v,material,box,mesh,contactShadow,tube} from './engine';
import {colorHex,textile,isHex} from './color-system';
import {colors,silk,styledBow,mergeStatic,wrappingTexture} from './decorations';
import {giftShapes} from './decor-catalog';
import {studioRibbon} from './studio-models';
import {layout} from './layout';
const packaging=Object.fromEntries(colors.map(([key,,col])=>{const m=material('#ffffff',.7).clone();m.map=wrappingTexture(col);return [key,m];}));
export const giftSize=shape=>shape==='long'?[.60,.21,.28]:shape==='mini'?[.22,.21,.22]:shape==='wide'?[.47,.20,.34]:shape==='tall'?[.31,.47,.31]:[.35,.29,.35];
export function giftModel(data){const g=new THREE.Group(),[w,h,d]=giftSize(data.shape),paper=packaging[data.paper+':'+(data.pattern||'forest')]||(packaging[data.paper+':'+(data.pattern||'forest')]=(()=>{const m=material('#ffffff',.7).clone();m.map=wrappingTexture(colorHex(data.paper),data.pattern||"forest");return m;})()),ribbon=textile(data.ribbon);
 if(['round','hex','pyramid'].includes(data.shape)){const count=data.shape==='round'?48:data.shape==='hex'?6:4;mesh(new THREE.CylinderGeometry(data.shape==='pyramid'?0:w*.64,w*.64,h,count),paper,g,[0,h/2,0]);if(data.shape!=='pyramid')mesh(new THREE.CylinderGeometry(w*.68,w*.68,.038,count),paper,g,[0,h+.008,0]);}
 else if(data.shape==='heart'){const s=new THREE.Shape();s.moveTo(0,-.17);s.bezierCurveTo(-.29,-.02,-.20,.21,0,.10);s.bezierCurveTo(.20,.21,.29,-.02,0,-.17);const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2});geo.rotateX(-Math.PI/2);mesh(geo,paper,g);}
 else {box(g,w,h,d,paper,[0,h/2,0],.009);box(g,w+.025,.038,d+.025,paper,[0,h+.008,0],.009);}
 if(data.shape==='pyramid'){
  for(const axis of [0,1]){const points=[v(axis?w*.45:0,.01,axis?0:w*.45),v(0,h+.015,0),v(axis?-w*.45:0,.01,axis?0:-w*.45)];tube(g,points,.012,ribbon,12);}
 }else{
  const curved=['round','hex'].includes(data.shape),rw=curved?w*1.3:w,rd=curved?w*1.3:d;
  for(const z of [-rd/2-.002,rd/2+.002])box(g,.046,h,.004,ribbon,[0,h/2,z],0);
  for(const x of [-rw/2-.002,rw/2+.002])box(g,.004,h,.046,ribbon,[x,h/2,0],0);
  box(g,.048,.004,rd+.03,ribbon,[0,h+.030,0],0);box(g,rw+.03,.004,.048,ribbon,[0,h+.031,0],0);
 }
 const b=studioRibbon(g,data.bow||'classic',data.ribbon,[0,h+.065,0],.055);b.rotation.x=-Math.PI/2;mergeStatic(g);return g;}
export function createGifts(scene,saved,onChange){const root=new THREE.Group();scene.add(root);const models=new Map();let editingId=null;let draft={shape:'cube',paper:'wine',ribbon:'cream',bow:'classic',pattern:'forest'};
 const validPos=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 let gifts=Array.isArray(saved.gifts)?saved.gifts.filter(x=>x&&typeof x.id==='string').map((x,i)=>({...x,open:undefined,shape:giftShapes.some(([id])=>id===x.shape)||x.shape==='mini'?x.shape:'cube',paper:packaging[x.paper]||isHex(x.paper)?x.paper:'wine',ribbon:silk[x.ribbon]||isHex(x.ribbon)?x.ribbon:'cream',position:validPos(x.position)?x.position:[-2.6+i%6*.43,.025,.32+Math.floor(i/6)*.46]})):['wine','cream','pine'].map((paper,i)=>({id:'gift-'+i,shape:['wide','tall','cube'][i],paper,ribbon:i===1?'wine':'cream',bow:'classic',position:[-2.65+i*.55,.025,.38]}));
 gifts=gifts.map(g=>g.layoutVersion===2?g:{...g,layoutVersion:2,position:[Math.max(-3.94,g.position[0]+layout.tree.x+1.65),g.position[1],g.position[2]+.22]});
 function make(data){const g=giftModel(data);root.add(g);g.position.set(...data.position);g.rotation.y=data.rotation||0;const [w,h,d]=giftSize(data.shape);contactShadow(g,w*1.6,d*1.6,[0,.002,0]);const proxy=mesh(new THREE.BoxGeometry(w+.04,h+.2,d+.04),new THREE.MeshBasicMaterial({visible:false}),g,[0,h/2,0]);proxy.castShadow=false;proxy.userData.giftId=data.id;models.set(data.id,{g,proxy,settle:1});}
 gifts.forEach(make);
function inArea(p){return p.x>=-3.96&&p.x<=-.63&&p.z>=-.60&&p.z<=2.65;}
 function canPlace(p){const [w,,d]=giftSize(draft.shape);if(!inArea(p)||Math.hypot(p.x-layout.tree.x,p.z-layout.tree.z)<.72*layout.tree.scale+Math.max(w,d)*.5)return false;return gifts.every(x=>{const [gw,,gd]=giftSize(x.shape);return Math.hypot(x.position[0]-p.x,x.position[2]-p.z)>(Math.hypot(w,d)+Math.hypot(gw,gd))*.49;});}
 function resolve(p){if(!inArea(p))return null;const center=v(p.x,.025,p.z);if(canPlace(center))return center;let best=null,distance=Infinity;for(let ring=1;ring<22;ring++){const radius=ring*.14;for(let i=0;i<36;i++){const a=i*Math.PI*2/36,q=center.clone().add(v(Math.cos(a)*radius,0,Math.sin(a)*radius));if(canPlace(q)){const d=q.distanceToSquared(p);if(d<distance){best=q;distance=d;}}}if(best)return best;}return null;}
 function place(p=v(layout.tree.x,.025,layout.tree.z+1.05)){p=resolve(p);if(!p)return false;editingId=null;const data={...draft,id:globalThis.crypto?.randomUUID?.()||`gift-${Date.now()}-${Math.random().toString(36).slice(2)}`,layoutVersion:2,position:[p.x,.025,p.z],rotation:(Math.random()-.5)*.28};gifts.push(data);make(data);models.get(data.id).settle=0;onChange();return data;}
 function edit(id){editingId=id;const model=models.get(id);if(model)model.settle=0;const data=gifts.find(x=>x.id===id);if(!data)return;draft={shape:data.shape,paper:data.paper,ribbon:data.ribbon,bow:data.bow||'classic',pattern:data.pattern||'forest'};return draft;}
 return {root,inArea,canPlace,resolve,place,edit,draft:()=>({...draft}),editing:()=>editingId,newGift:()=>editingId=null,setDraft:patch=>{Object.assign(draft,patch);if(editingId){const data=gifts.find(g=>g.id===editingId);if(data){Object.assign(data,draft);const old=models.get(editingId);root.remove(old.g);models.delete(editingId);make(data);models.get(editingId).settle=0;onChange();}}},proxies:()=>[...models.values()].map(m=>m.proxy),point:id=>models.get(id)?.g.localToWorld(v(0,.16,0)),serialize:()=>({gifts}),tick:dt=>{for(const m of models.values())if(m.settle<1){m.settle=Math.min(1,m.settle+dt*2.6);const u=m.settle;m.g.scale.setScalar(1+.05*Math.sin(u*Math.PI)*(1-u));m.g.position.y=.025+.055*(1-u)**2;}}};}
