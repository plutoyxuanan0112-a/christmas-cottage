import {THREE,v,material,mesh,rod,tube,cylinder,random,gold,burgundy,darkwood,contactShadow} from './engine';
import {isHex} from './color-system';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {extraOrnamentGeometries,baseModel,bulbGeometry} from './decor-models';
import {ornamentGroups,bases,ribbonStyles,lightStyles} from './decor-catalog';
import {topMap,ornamentMap} from './tree-redesign';
import {treeObject,bakedTreeObject,isNewTop,installTreeMesh} from './tree-objects';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import bellModelURL from '../public/models/TreeRefresh_Bell.glb?url';
import fluteModelURL from '../public/models/TreeRefresh_Flute.glb?url';
import {mergeStatic,styledBow,silk,starGeometry,snowflakeGeometry,ornamentGeometries,candyTexture,gingerTexture,pineconeTexture,fabricMaterial} from './decorations';
import {layout} from './layout';

export function createTree(scene,saved,onChange,software=false){
 const root=new THREE.Group();root.position.set(layout.tree.x,.035,layout.tree.z);root.scale.setScalar(layout.tree.scale);scene.add(root);
 const needlesMat=new THREE.MeshLambertMaterial({color:'#9bac8e'}),branchMat=material('#473923',.95);
 const anchors=[];const foliage=[];
 cylinder(root,.04,.12,2.75,branchMat,[0,1.5,0]);
 for(let tier=0;tier<15;tier++){
  const y=.64+tier*.145,len=(1-tier/16)*.94,count=tier<10?10:7;
  for(let b=0;b<count;b++){
   const angle=b/count*Math.PI*2+tier*2.399,dir=v(Math.sin(angle),0,Math.cos(angle)),side=v(dir.z,0,-dir.x);
   const start=v(0,y,0),end=dir.clone().multiplyScalar(len).add(v(0,y+.07+random()*.1,0));
   rod(root,start,end,.008+len*.005,branchMat);
   for(let k=1;k<=9;k++){
    const base=start.clone().lerp(end,k/10),extent=len*(.25*(1-k/12)+.08);
    for(const sign of [-1,1]){
     const tip=base.clone().add(side.clone().multiplyScalar(sign*extent)).add(dir.clone().multiplyScalar(extent*.7)).add(v(0,.04,0));
     rod(root,base,tip,.004,branchMat);
     anchors.push(tip.clone());
     for(let n=0;n<6;n++){
      const pos=base.clone().lerp(tip,n/6);
      for(const s of [-1,1]){
       const orient=side.clone().multiplyScalar(s*(.6+random()*.5)).add(dir.clone().multiplyScalar(.6)).add(v(0,.35+random()*.9,0)).normalize();
       foliage.push({pos:pos.clone().add(v((random()-.5)*.025,random()*.02,(random()-.5)*.025)),orient,len:.065+random()*.08,color:new THREE.Color().setHSL(.29+random()*.06,.28+random()*.22,.13+random()*.105)});
      }
     }
    }
   }
  }
 }
 const branchParts=root.children.filter(m=>m.isMesh&&m.material===branchMat);const pieces=branchParts.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix);});const merged=mergeGeometries(pieces);branchParts.forEach(m=>{root.remove(m);m.geometry.dispose();});pieces.forEach(g=>g.dispose());mesh(merged,branchMat,root);
 const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute([-.006,0,0,.006,0,0,0,1,0],3));ng.computeVertexNormals();needlesMat.side=THREE.DoubleSide;
 const needleList=software?foliage.filter((a,i)=>i%3===0):foliage;const needles=new THREE.InstancedMesh(ng,needlesMat,needleList.length),dummy=new THREE.Object3D();
 needleList.forEach((a,i)=>{dummy.position.copy(a.pos);dummy.quaternion.setFromUnitVectors(v(0,1,0),a.orient);dummy.scale.set(software?1.7:1,a.len,1);dummy.updateMatrix();needles.setMatrixAt(i,dummy.matrix);needles.setColorAt(i,a.color);});needles.castShadow=true;needles.receiveShadow=false;root.add(needles);
 const dust=foliage.filter(({pos},i)=>i%7===0&&pos.y>.94&&Math.hypot(pos.x,pos.z)>.19&&Math.sin(pos.x*13+pos.y*9)*Math.cos(pos.z*15-pos.y*7)>.43);
 const dustMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),material('#edede2',.95),dust.length),white=new THREE.Color();
 dust.forEach(({pos},i)=>{dummy.position.copy(pos).add(v(0,.052,0));dummy.rotation.set(0,i*2.39996,Math.sin(i)*.32);dummy.scale.set(.022+(i%5)*.007,.010+(i%4)*.003,.025+(i%6)*.006);dummy.updateMatrix();dustMesh.setMatrixAt(i,dummy.matrix);dustMesh.setColorAt(i,white.setHSL(.11,.10,.72+(i%7)*.041));});
 dustMesh.castShadow=false;dustMesh.receiveShadow=false;root.add(dustMesh);
 const baseRoot=new THREE.Group();root.add(baseRoot);const basket=material('#9a7046',.95);cylinder(baseRoot,.31,.245,.38,basket,[0,.2,0]);
 for(let j=0;j<22;j++){
  const y=.055+j*.016,r=.25+(y/.4)*.06;
  const ring=mesh(new THREE.TorusGeometry(r,.006,4,64),material(j%2?'#bb905e':'#a17a4b',.96),baseRoot,[0,y,0]);ring.rotation.x=Math.PI/2;
 }
 for(let j=0;j<48;j++){const a=j/48*Math.PI*2;tube(baseRoot,[v(Math.sin(a)*.25,.035,Math.cos(a)*.25),v(Math.sin(a+.012)*.28,.22,Math.cos(a+.012)*.28),v(Math.sin(a)*.314,.39,Math.cos(a)*.314)],.005,basket,4);}
 const rim=mesh(new THREE.TorusGeometry(.315,.018,6,64),basket,baseRoot,[0,.39,0]);rim.rotation.x=Math.PI/2;cylinder(baseRoot,.298,.298,.01,darkwood,[0,.365,0]);mergeStatic(baseRoot);
 const lights=[],wire=[];
 for(let turn=0;turn<9;turn++){
  const n=20;
  for(let i=0;i<n;i++){
   const u=(turn+i/n)/9,y=.75+u*1.99+.018*Math.sin(i*1.23+turn*2.2),a=u*Math.PI*2*9+.46;
   const r=(1-u)*.91+.105+.021*Math.sin(i*1.77+turn*3);
   const p=v(Math.sin(a)*r,y,Math.cos(a)*r);wire.push(p);if((i+turn)%4!==3)lights.push(p);
  }
 }
 tube(root,wire,.0024,material('#3d4225',.8),330);
 const lightMat=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false});
 const bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,8,5),lightMat,lights.length);root.add(bulb);
 lights.forEach((p,i)=>{dummy.position.copy(p);dummy.scale.setScalar(1);dummy.quaternion.identity();dummy.updateMatrix();bulb.setMatrixAt(i,dummy.matrix);});
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=32;const gx=glowCanvas.getContext('2d'),gg=gx.createRadialGradient(16,16,0,16,16,16);gg.addColorStop(0,'#ffffff99');gg.addColorStop(.3,'#ffffff44');gg.addColorStop(1,'#ffffff00');gx.fillStyle=gg;gx.fillRect(0,0,32,32);const glowGeometry=new THREE.BufferGeometry();glowGeometry.setAttribute('position',new THREE.Float32BufferAttribute(lights.flatMap(p=>p.toArray()),3));const glowMat=new THREE.PointsMaterial({map:new THREE.CanvasTexture(glowCanvas),size:.15,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,toneMapped:false});const halos=new THREE.Points(glowGeometry,glowMat);root.add(halos);
 const branchLights=[];for(const [x,y,z] of [[-.52,1.06,.48],[.47,1.48,.46],[.38,1.59,-.43],[-.12,2.26,.27]]){const l=new THREE.PointLight('#ffda9b',0,1.55,2);l.position.set(x,y,z);root.add(l);branchLights.push(l);}
 const proxy=mesh(new THREE.ConeGeometry(1.1,2.48,32),new THREE.MeshBasicMaterial({visible:false}),root,[0,1.71,0]);proxy.castShadow=false;
 const defaults=[158,261,398,534,686,808,989,1229,1470,1702,1940,2130].filter(n=>n<anchors.length).map((anchor,i)=>({anchor,type:['ORB01','ORB03','ORB05','BOT03','FIG01','ORB02'][i%6],id:'default-'+i}));
 const ornamentGeo={...ornamentGeometries(),...extraOrnamentGeometries()},newIds=new Set(ornamentGroups.flatMap(([, ,items])=>items.map(([id])=>id)));
 let ornaments=Array.isArray(saved.ornaments)?saved.ornaments.map(o=>({...o,type:ornamentMap[o.type]||o.type})).filter(o=>Number.isInteger(o.anchor)&&anchors[o.anchor]&&(ownGeo(o.type)||newIds.has(o.type))):defaults;
 function ownGeo(id){return Object.hasOwn(ornamentGeo,id);}
 let collection=new THREE.Group();root.add(collection);let bodies=[],caps,strings,loops;
 const capGeo=new THREE.CylinderGeometry(.021,.023,.026,8),ringGeo=new THREE.TorusGeometry(.016,.003,4,8),stringGeo=new THREE.CylinderGeometry(.001,.001,1,4);
 const candyMat=material('#ffffff',.45).clone();candyMat.map=candyTexture();
 const ornamentMats={star:gold.clone(),heart:burgundy.clone(),icicle:new THREE.MeshPhysicalMaterial({color:'#dce7df',roughness:.10,metalness:.10,clearcoat:1}),red:new THREE.MeshPhysicalMaterial({color:'#841c30',roughness:.28,metalness:.32,clearcoat:.6}),gold:gold.clone(),pearl:new THREE.MeshPhysicalMaterial({color:'#e5d6bf',roughness:.24,metalness:.12,clearcoat:.9}),bell:gold,candy:candyMat,ginger:material('#a96a33',.9),snowflake:material('#efe5cf',.45,.25),pinecone:material('#65482c',.97)};
 for(const id of ['egg','drop','finial','onion','diamond','medallion','lantern','stocking','house','drum','acorn','leaf','berries','flower','orange','cinnamon','twig']){
  const colors={stocking:'#872d3b',house:'#b18152',drum:'#a34e38',acorn:'#986a3d',leaf:'#365e35',berries:'#9b2432',flower:'#92243a',orange:'#d39540',cinnamon:'#92633d',twig:'#3a6038'};
  ornamentMats[id]=material(colors[id]||'#c9aa72',colors[id]?.8:.3,colors[id]?0:.4).clone();
 }
 ornamentMats.ginger=material('#ffffff',.9).clone();ornamentMats.ginger.map=gingerTexture(ornamentGeo.ginger);ornamentMats.pinecone=material('#ffffff',.96).clone();ornamentMats.pinecone.map=pineconeTexture();ornamentMats.pinecone.bumpMap=ornamentMats.pinecone.map;ornamentMats.pinecone.bumpScale=.008;
 const assetsReady=Promise.all([['FIG01',bellModelURL],['ORB02',fluteModelURL]].map(async([id,url])=>{
  try{installTreeMesh(id,(await new GLTFLoader().loadAsync(url)).scene);}catch(e){}
 })).then(()=>{for(const id of newIds){ornamentGeo[id]=bakedTreeObject(id);ornamentMats[id]=new THREE.MeshStandardMaterial({color:ornamentColors[id]||'#ffffff',vertexColors:true,roughness:id.startsWith('ORB')?.37:.55,metalness:id.startsWith('ORB')?.24:.08});}rebuild();});
 const ornamentColors=Object.fromEntries(Object.entries(saved.ornamentColors||{}).filter(([,c])=>isHex(c)).map(([id,c])=>[ornamentMap[id]||id,c]));
 function setOrnamentColor(type,color){ornamentColors[type]=color;ornamentMats[type]?.color.set(color);onChange();}for(const [type,color] of Object.entries(ornamentColors))ornamentMats[type]?.color.set(color);let animating=null;
 function rebuild(){
  collection.children.forEach(m=>{if(m.isInstancedMesh)m.dispose();});root.remove(collection);collection=new THREE.Group();root.add(collection);bodies=[];
  const mats=ornamentMats;
  for(const type of new Set(ornaments.map(o=>o.type))){if(!ownGeo(type))continue;const list=ornaments.filter(o=>o.type===type);const b=new THREE.InstancedMesh(ornamentGeo[type],mats[type],list.length);b.userData.list=list;b.castShadow=true;b.receiveShadow=true;collection.add(b);bodies.push(b);}
  caps=new THREE.InstancedMesh(capGeo,gold,Math.max(1,ornaments.length));strings=new THREE.InstancedMesh(stringGeo,material('#b8a47c'),Math.max(1,ornaments.length));loops=new THREE.InstancedMesh(ringGeo,gold,Math.max(1,ornaments.length));for(const m of [caps,strings,loops]){m.count=ornaments.length;collection.add(m);}updateMatrices(1);
 }
 function updateMatrices(factor){
  const scaleFor=o=>animating?.id===o.id?factor:1;
  const reach=o=>o.type.startsWith('CUTE')?v(anchors[o.anchor].x,0,anchors[o.anchor].z).normalize().multiplyScalar(.19):v();
  for(const b of bodies)b.userData.list.forEach((o,i)=>{const p=anchors[o.anchor];dummy.position.copy(p).add(reach(o)).add(v(0,-.148,0));dummy.rotation.set(0,Math.atan2(p.x,p.z),0);dummy.scale.setScalar(scaleFor(o));dummy.updateMatrix();b.setMatrixAt(i,dummy.matrix);});
  ornaments.forEach((o,i)=>{const p=anchors[o.anchor],s=scaleFor(o);dummy.quaternion.identity();dummy.scale.setScalar(newIds.has(o.type)?0:s);dummy.position.copy(p).add(v(0,-.065,0));dummy.updateMatrix();loops.setMatrixAt(i,dummy.matrix);dummy.position.copy(p).add(v(0,-.087,0));dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix);const delta=reach(o).add(v(0,-.06,0));dummy.position.copy(p).addScaledVector(delta,.5);dummy.quaternion.setFromUnitVectors(v(0,1,0),delta.clone().normalize());dummy.scale.set(s,delta.length()*s,s);dummy.updateMatrix();strings.setMatrixAt(i,dummy.matrix);});for(const m of [...bodies,caps,strings,loops]){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();}
 }
 rebuild();
 const staticGroups=new Map();root.updateMatrixWorld(true);root.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m!==proxy&&m.parent!==baseRoot){if(!staticGroups.has(m.material))staticGroups.set(m.material,[]);staticGroups.get(m.material).push(m);}});
 for(const [mat,parts] of staticGroups){if(parts.length<2)continue;const inverse=root.matrixWorld.clone().invert();const pieces=parts.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inverse.clone().multiply(m.matrixWorld));return g;});const merged=mergeGeometries(pieces);if(merged){parts.forEach(m=>m.parent.remove(m));mesh(merged,mat,root);}pieces.forEach(g=>g.dispose());}
 const topperRoot=new THREE.Group(),bowsRoot=new THREE.Group(),skirts=new THREE.Group();root.add(topperRoot,bowsRoot,skirts);
 let topper=isNewTop(saved.topper)?saved.topper:topMap[saved.topper]||'TOP01',bowColor=(silk[saved.bowColor]||isHex(saved.bowColor))?saved.bowColor:'wine',bowStyle=ribbonStyles.some(([id])=>id===saved.bowStyle)?saved.bowStyle:'long',base=bases.some(([id])=>id===saved.base)?saved.base:'basket';
 const knit=fabricMaterial('#e2d1b4'),velvet=new THREE.MeshPhysicalMaterial({color:'#751c30',roughness:.93,sheen:1,sheenColor:'#b76474'});
 function disposeGroup(group){group.traverse(m=>{if(m.isMesh)m.geometry.dispose();});group.clear();}
 function setStyle(patch={},save=true){({topper,bowColor,bowStyle,base}={topper,bowColor,bowStyle,base,...patch});disposeGroup(topperRoot);disposeGroup(bowsRoot);disposeGroup(skirts);
  const top=treeObject(topper);top.position.set(0,2.92,0);topperRoot.add(top);
  for(const [y,a] of [[2.50,.1],[1.94,.25],[1.22,.5],[1.59,-1.1],[.88,-1.0]]){const r=(2.75-y)/2.2*.88;const b=styledBow(bowsRoot,[Math.sin(a)*r,y,Math.cos(a)*r+.045],.083,bowColor,bowStyle);b.rotation.y=a;}mergeStatic(bowsRoot);mergeStatic(topperRoot);
  baseRoot.visible=base==='basket';if(base!=='basket'){skirts.add(baseModel(base));mergeStatic(skirts);}if(save)onChange();
 }
 setStyle({},false);contactShadow(root,1.9,1.9,[0,-.01,0]);
 const palette={warm:'#ffdb9e',yellow:'#ffca6b',blue:'#bfdbe4',pink:'#ecc3ca',purple:'#d9c9e8',mixed:'#ffe1af'};let lightColor=(palette[saved.lightColor]||isHex(saved.lightColor))?saved.lightColor:'warm',lightMode=['steady','breathe','twinkle','chase','off'].includes(saved.lightMode)?saved.lightMode:'steady',lightStyle=lightStyles.some(([id])=>id===saved.lightStyle)?saved.lightStyle:'micro';
 function updateBulbShape(){bulb.geometry.dispose();bulb.geometry=bulbGeometry(lightStyle);lights.forEach((p,i)=>{dummy.position.copy(p);dummy.rotation.set(0,Math.atan2(p.x,p.z),0);dummy.scale.setScalar(lightStyle==='micro'?1.07+(i%5)*.082:1);dummy.updateMatrix();bulb.setMatrixAt(i,dummy.matrix);});bulb.instanceMatrix.needsUpdate=true;bulb.computeBoundingSphere();glowMat.size=lightStyle==='micro'?.155:lightStyle==='globe'?.205:.18;}
 let bulbColors=[],animatedColors=false;
 const tint=new THREE.Color();
 function writeLightColors(strength){
  const haloColors=glowGeometry.attributes.color;
  for(let i=0;i<lights.length;i++){tint.copy(bulbColors[i]).multiplyScalar(strength(i));bulb.setColorAt(i,tint);haloColors.setXYZ(i,tint.r,tint.g,tint.b);}
  bulb.instanceColor.needsUpdate=true;haloColors.needsUpdate=true;
 }
 glowGeometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(lights.length*3),3));
 function setLight(color,mode){lightColor=color;lightMode=mode;bulbColors=lights.map((_,i)=>new THREE.Color(color==='mixed'?['#ffe0ab','#c5dfe4','#ebc6d2','#d8c9e6'][i%4]:(palette[color]||color)));writeLightColors(()=>1);animatedColors=false;lightMat.color.set('#ffffff');branchLights.forEach(l=>l.color.set(palette[color]||color));onChange();}
 function setLightStyle(style){lightStyle=style;updateBulbShape();onChange();}
 updateBulbShape();setLight(lightColor,lightMode);
 function nearest(world){const p=root.worldToLocal(world.clone());let nearest=0,best=Infinity;anchors.forEach((a,i)=>{const d=a.distanceToSquared(p);if(d<best){best=d;nearest=i;}});return nearest;}
 const history=[];let showcase=null;const remember=()=>{history.push(ornaments.map(o=>({...o})));if(history.length>24)history.shift();};
 function add(anchor,type){if(!ownGeo(type))return;remember();const o={anchor,type,id:crypto.randomUUID?.()??Date.now().toString()+Math.random()};ornaments.push(o);animating={id:o.id,start:performance.now(),remove:false};rebuild();onChange();return o;}
 function remove(id){if(animating)return;remember();animating={id,start:performance.now(),remove:true};}
 function clear(){if(!ornaments.length)return;remember();ornaments=[];animating=null;rebuild();onChange();}
 function undo(){const previous=history.pop();if(!previous)return false;ornaments=previous;animating=null;rebuild();onChange();return true;}
 function tick(time){
  let count=lights.length;
  if(showcase){const elapsed=time-showcase.start,delay=showcase.recording?350:0,turn=showcase.recording?2900:2250,p=THREE.MathUtils.clamp((elapsed-delay-1350)/turn,0,1);count=Math.ceil(THREE.MathUtils.clamp((elapsed-delay)/1250,0,1)*lights.length);root.rotation.y=Math.PI*2*p*p*(3-2*p);
   if(p===1&&showcase.resolve){const resolve=showcase.resolve;showcase.resolve=null;resolve();}
  }
  bulb.count=count;glowGeometry.setDrawRange(0,count);
  const f=showcase?1:lightMode==='off'?0:lightMode==='breathe'?.68+Math.sin(time*.0012)*.25:lightMode==='twinkle'?.78+Math.sin(time*.0055)*.10+Math.sin(time*.013)*.07:1;lightMat.color.setRGB(f*1.36,f*1.32,f*1.27);bulb.visible=f>0;halos.visible=f>0;glowMat.opacity=.94*f;branchLights.forEach((l,i)=>l.intensity=count>12+i*30?1.13*f:0);
  const animateBulbColors=!showcase&&(lightMode==='chase'||lightMode==='twinkle');
  if(animateBulbColors||animatedColors)writeLightColors(i=>!animateBulbColors?1:lightMode==='chase'?(Math.sin(i*.22-time*.003)>0?.98:.16):.25+.75*(.5+.5*Math.sin(time*.003+i*2.4))**3);
  animatedColors=animateBulbColors;
  if(animating){const p=Math.min(1,(performance.now()-animating.start)/320);updateMatrices(animating.remove?1-p:1-Math.pow(1-p,3));if(p===1){if(animating.remove){ornaments=ornaments.filter(o=>o.id!==animating.id);animating=null;rebuild();onChange();}else{animating=null;onChange();}}}
 }
 function playShowcase(reduced,start=performance.now(),recording=false){return new Promise(resolve=>{showcase={start:start-(reduced?3600:0),resolve,recording};});}
 function endShowcase(){showcase=null;root.rotation.y=0;}
 return {root,proxy,anchors,ornamentGeo,ornamentMats,assetsReady,refreshApprovals:rebuild,previewRoots:()=>({topperRoot,bowsRoot,baseRoot,skirts}),bodies:()=>bodies,nearest,add,remove,clear,undo,setLight,setLightStyle,setStyle,setOrnamentColor,playShowcase,endShowcase,tick,serialize:()=>({ornaments,ornamentColors,lightColor,lightMode,lightStyle,topper,bowColor,bowStyle,base}),stats:()=>({needles:needleList.length,ornaments:ornaments.length,litBulbs:bulb.visible?bulb.count:0,treeRotation:root.rotation.y}),worldAnchor:(id)=>root.localToWorld(anchors[id].clone().add(v(0,-.155,0)))};
}
