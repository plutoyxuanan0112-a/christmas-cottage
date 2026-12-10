import {THREE,v,material,mesh,box,cylinder,tube,bow,random,cream,trim,wood,darkwood,gold,burgundy,pine,contactShadow} from './engine';
import {addMantelHangings} from './mantel';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fabricMaterial,mergeStatic} from './decorations';
import {studioRug,studioSofa,studioTable,studioBasket} from './studio-models';
import {rugs} from './studio-designs';
import {sofaModel,tableModel,sofaStyles,tableStyles} from './furniture';
import {createRoomFixtures} from './room-fixtures';
import {createWindow,createTelevision,createDoor,windowSpec,doorSpec} from './room-features';
import {layout} from './layout';
import {floorStyles,floorFinish} from './room-finishes';
import {greenery,pillar} from './christmas-trim';

export async function createRoom(scene,saved={}, {entryOpening=false}={}){
 const room=new THREE.Group();scene.add(room);const captureHidden=[];
 const enclosure=new THREE.Group();room.add(enclosure);captureHidden.push(enclosure);
 const wallMat=cream.clone();wallMat.side=THREE.FrontSide;
 function wall(a,b,lo,hi,side){const length=b-a,middle=(a+b)/2;const m=mesh(new THREE.PlaneGeometry(length,hi-lo),wallMat,enclosure,side?[4.5,(lo+hi)/2,middle]:[middle,(lo+hi)/2,8.20]);m.rotation.y=side?-Math.PI/2:Math.PI;}
 if(!entryOpening){const {center,width,height}=doorSpec;wall(-4.5,center-width/2,-.05,4.15,false);wall(center+width/2,4.5,-.05,4.15,false);wall(center-width/2,center+width/2,height,4.15,false);}
 const {center,width,bottom,top}=windowSpec;
 wall(-2.35,center-width/2,-.05,4.15,true);wall(center+width/2,8.20,-.05,4.15,true);
 wall(center-width/2,center+width/2,top,4.15,true);wall(center-width/2,center+width/2,-.05,bottom,true);
 const ceilingMat=material('#e8d6b8');ceilingMat.emissive.set('#ddc6a4');ceilingMat.emissiveIntensity=.18;const ceiling=mesh(new THREE.PlaneGeometry(9.0,10.55),ceilingMat,enclosure,[0,4.15,2.925]);ceiling.rotation.x=Math.PI/2;
 const {sofa:seat,table:desk,rug:carpet}=layout;
 contactShadow(room,3.85,1.58,[seat.x,.003,seat.z]).rotation.z=-seat.yaw;
 contactShadow(room,2.68,2.22,[desk.x,.003,desk.z]);
 const floors=new Map(floorStyles.map(([id])=>[id,floorFinish(id)])),floorSeams=new THREE.Group();
 const floorSurface=box(room,10,.12,12.6,floors.get('F01'),[-.5,-.09,2],0),floorProxy=box(room,9,.001,10.55,new THREE.MeshBasicMaterial({visible:false}),[0,-.023,2.925],0);
 floorProxy.castShadow=false;floorProxy.userData.explore='floor';
 room.add(floorSeams);
 const seams=[material('#6b5139'),material('#75563a')];
 for(let x=-5.4;x<4.48;x+=.42){box(floorSeams,.008,.002,12.6,seams[0],[x,-.026,2],0);for(let z=-3.5;z<7.8;z+=1.9)box(floorSeams,Math.min(.418,4.5-x),.001,.006,seams[1],[(x+Math.min(x+.42,4.5))/2,-.025,z+((Math.round(x/.42)%3)*.58)],0);}
 mergeStatic(floorSeams);
 let floorStyle;
 function setFloorStyle(id){if(!floors.has(id))return;floorStyle=id;floorSurface.material=floors.get(id);floorSeams.visible=id==='F01';}
 setFloorStyle(floors.has(saved.floorStyle)?saved.floorStyle:'F01');
 const wx=-3.27,wy=.75,r=.90,spring=2.42,lo=wx-r,hi=wx+r;
 for(const [a,b] of [[-4.5,lo],[hi,4.5]])box(room,b-a,4.2,.18,cream,[(a+b)/2,2.05,-2.35],0);
 box(room,r*2,wy+.05,.18,cream,[wx,(wy-.05)/2,-2.35],0);
 const arch=new THREE.Shape().moveTo(-r,spring);arch.absarc(0,spring,r,Math.PI,0,true);arch.lineTo(r,4.15).lineTo(-r,4.15).closePath();
 mesh(new THREE.ShapeGeometry(arch,40),cream,room,[wx,0,-2.26]);
 const pane=new THREE.Shape().moveTo(-r,wy).lineTo(r,wy).lineTo(r,spring);pane.absarc(0,spring,r,0,Math.PI,false);pane.closePath();
 const glass=new THREE.ShaderMaterial({vertexShader:`varying float h; void main(){h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float h;void main(){gl_FragColor=vec4(mix(vec3(.49,.65,.76),vec3(.10,.19,.32),smoothstep(.67,3.3,h)),1.);}`});
 const oldGlass=mesh(new THREE.ShapeGeometry(pane,40),glass,room,[wx,0,-2.41]);oldGlass.castShadow=false;oldGlass.receiveShadow=false;
 const flakes=[];for(let i=0;i<88;i++){const x=(random()-.5)*1.72,y=wy+.04+random()*(spring-wy+Math.sqrt(r*r-x*x)-.08);flakes.push(wx+x,y,-2.29);}
 const flakesGeometry=new THREE.BufferGeometry();flakesGeometry.setAttribute('position',new THREE.Float32BufferAttribute(flakes,3));
 const oldSnow=new THREE.Points(flakesGeometry,new THREE.PointsMaterial({color:'#daeafb',map:snowTexture(),size:.037,transparent:true,depthWrite:false}));room.add(oldSnow);
 const archTrim=[];for(let i=0;i<=40;i++){const a=Math.PI*i/40;archTrim.push(v(wx+Math.cos(a)*r,spring+Math.sin(a)*r,-2.18));}tube(room,archTrim,.055,trim,44);
 for(const x of [lo,hi])box(room,.115,spring-wy,.22,trim,[x,(spring+wy)/2,-2.18]);
 box(room,1.98,.12,.33,trim,[wx,wy,-2.15]);
 box(room,.057,2.45,.09,darkwood,[wx,1.988,-2.14]);
 for(const y of [1.39,2.08,2.63])box(room,y>spring?1.72:1.78,.048,.09,darkwood,[wx,y,-2.14]);
 box(room,.15,4.2,11,cream,[-4.55,2.05,3],0);
 for(const z of [-2.2]){for(const y of [.12,.22,3.76,3.86])box(room,9,.06,.08,trim,[0,y,z]);}
 for(let i=0;i<4;i++){const cx=-.3+i*1.3;for(const x of [cx-.5,cx+.5])box(room,.032,2.38,.035,trim,[x,2.0,-2.21]);for(const y of [.81,3.19])box(room,1.03,.032,.035,trim,[cx,y,-2.21]);}
 const fire=new THREE.Group();fire.position.set(1.16,0,-1.68);room.add(fire);captureHidden.push(fire);
 box(fire,2.26,.12,.95,trim,[0,.06,0]);box(fire,1.65,1.25,.16,material('#372e29'),[0,.77,-.31]);
 for(let row=0;row<7;row++)for(let col=0;col<6;col++)box(fire,.265,.165,.025,material(row%2?'#514035':'#564438'),[-.69+col*.275+(row%2)*.065,.22+row*.172,-.218],.005);
 for(const x of [-.95,.95]){box(fire,.31,1.65,.55,cream,[x,.92,0]);box(fire,.44,.16,.66,trim,[x,.2,.07]);box(fire,.42,.15,.63,trim,[x,1.64,.07]);for(let i=0;i<5;i++)box(fire,.016,1.18,.026,trim,[x-.115+i*.057,.93,.286],.005);}
 box(fire,2.18,.28,.6,cream,[0,1.61,0]);box(fire,2.43,.12,.75,trim,[0,1.82,.03]);box(fire,2.34,.07,.67,trim,[0,1.72,.02]);for(const x of [-.6,0,.6])box(fire,.39,.145,.015,trim,[x,1.61,.31]);
 for(let i=0;i<4;i++){const log=cylinder(fire,.078,.085,.7,darkwood,[i*.11-.2,.27+(i%2)*.065,.03],12);log.rotation.z=Math.PI/2;log.rotation.y=i*.7;}
 const flames=[];for(let i=0;i<7;i++){const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:{value:0},seed:{value:i*2.31}},vertexShader:'varying vec2 uvFlame;void main(){uvFlame=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float time;uniform float seed;varying vec2 uvFlame;void main(){float y=uvFlame.y;float bend=sin(y*7.0-time*2.1+seed)*.11*y+sin(y*16.0-time*3.0+seed)*.035;float x=(uvFlame.x-.5)*2.0-bend;float width=.70*pow(max(0.0,1.0-y),.68);float edge=width-abs(x);float alpha=smoothstep(0.0,.14,edge)*smoothstep(0.0,.12,y)*(1.0-smoothstep(.82,1.0,y))*.8;float core=clamp(edge/max(.01,width),0.0,1.0);vec3 color=mix(vec3(1.0,.27,.04),vec3(1.0,.75,.28),core);color=mix(color,vec3(1.0,.91,.64),pow(core,3.0)*(1.0-y)*.8);gl_FragColor=vec4(color,alpha);}' });const f=mesh(new THREE.PlaneGeometry(.24,.55),fm,fire,[(i-3)*.102,.47,.01+random()*.13]);f.scale.set(1,.8+random()*.35,1);f.rotation.y=(i%3-1)*.20;f.castShadow=false;flames.push(f);}
 const fireLight=new THREE.PointLight('#ffa65a',7.5,4.25,2);fireLight.position.set(0,.67,.50);fire.add(fireLight);
 const mantleLight=new THREE.PointLight('#ffc07b',1.9,2.35,2);mantleLight.position.set(0,2.02,.54);fire.add(mantleLight);
 greenery(fire,[[-1.14,.98,.36],[-1.12,1.63,.40],[-.94,1.85,.40],[-.46,1.85,.44],[0,1.79,.46],[.46,1.85,.44],[.94,1.85,.40],[1.12,1.63,.40],[1.14,.98,.36]],{frost:true,count:132,size:1.14});
 for(const x of [-.94,.94])bow(fire,[x,1.71,.55],.17);
 for(const [x,h] of [[.60,.24],[.83,.42],[1.00,.28]])pillar(fire,x,1.88,.13,h,.058);
 addMantelHangings(fire);
 const hearthPool=glowPool(room,1.16,-.10,2.3,2.3);
 const candles=[];function candle(parent,x,y,z,height){cylinder(parent,.035,.039,height,trim,[x,y+height/2,z],16);const f=mesh(new THREE.SphereGeometry(1,10,7),new THREE.MeshBasicMaterial({color:'#ffdb95'}),parent,[x,y+height+.035,z]);f.scale.set(.016,.045,.012);f.castShadow=false;candles.push(f);if(parent===room)captureHidden.push(f);}
 for(let i=0;i<3;i++){cylinder(fire,.073,.095,.08,gold,[-.76+i*.17,1.9,.05]);candle(fire,-.76+i*.17,1.94,.05,.25+i*.075);}
 let rugStyle=saved.rugStyle==='none'||rugs.some(([id])=>id===saved.rugStyle)?saved.rugStyle:'DR05';
 const rugRoot=new THREE.Group();rugRoot.position.set(carpet.x,0,carpet.z);rugRoot.scale.set(carpet.sx,1,carpet.sz);room.add(rugRoot);captureHidden.push(rugRoot);
 function setRug(id){if(id!=='none'&&!rugs.some(([key])=>key===id))return;if(rugRoot.children[0]&&id===rugStyle)return;rugRoot.traverse(m=>{if(m.isMesh)m.geometry.dispose();});rugRoot.clear();rugRoot.add(studioRug(id));rugStyle=id;}
 setRug(rugStyle);
 const rugProxy=mesh(new THREE.BoxGeometry(4.9*carpet.sx,.05,2.6*carpet.sz),new THREE.MeshBasicMaterial({visible:false}),room,[carpet.x,.015,carpet.z]);rugProxy.castShadow=false;rugProxy.userData.explore='rug';
 let sofaStyle=sofaStyles.some(s=>s[0]===saved.sofaStyle)?saved.sofaStyle:'cream',tableStyle=tableStyles.some(s=>s[0]===saved.tableStyle)?saved.tableStyle:'walnut';
 const sofa=new THREE.Group();sofa.position.set(seat.x,.005,seat.z);sofa.rotation.y=seat.yaw;sofa.scale.setScalar(seat.scale);room.add(sofa);captureHidden.push(sofa);
 const table=new THREE.Group();table.position.set(desk.x,0,desk.z);table.scale.set(desk.scale,1.07,desk.scale);room.add(table);captureHidden.push(table);
 const furnitureRoots=[new THREE.Group(),new THREE.Group()];sofa.add(furnitureRoots[0]);table.add(furnitureRoots[1]);
 function setFurniture(type,id){const choices=type==='sofa'?sofaStyles:tableStyles;if(!choices.some(s=>s[0]===id))return;const root=furnitureRoots[type==='sofa'?0:1];root.traverse(m=>{if(m.isMesh)m.geometry.dispose();});root.clear();root.add(type==='sofa'?sofaModel(id):tableModel(id));root.traverse(m=>{if(m.isMesh)m.userData.explore=type;});if(type==='sofa')sofaStyle=id;else tableStyle=id;}
 setFurniture('sofa',sofaStyle);setFurniture('table',tableStyle);
 const furnitureTargets=()=>{const targets=[];for(const root of furnitureRoots)root.traverse(o=>{if(o.isMesh)targets.push(o);});return targets;};
 const basket=studioBasket();basket.position.set(2.54,.01,-1.10);room.add(basket);captureHidden.push(basket);
 const notebookColors=[darkwood,fabricMaterial('#873747'),fabricMaterial('#425a45')];
 for(let i=0;i<3;i++){
  const z=-.30-i*.042,journal=new THREE.Group();table.add(journal);journal.position.set(-.29,.873+i*.018,z);journal.rotation.y=.14+i*.19;
  box(journal,.23,.021,.13,notebookColors[i]);box(journal,.208,.013,.126,trim,[.005,0,.009],.003);
 }
 const sprig=[];for(let i=0;i<11;i++){const x=-.95+i*.067,y=1.89+i*.006;for(const s of [-1,1]){const twig=mesh(new THREE.ConeGeometry(.016,.13,5),pine,fire,[x,y,.20+s*.037]);twig.rotation.set(s*.95,0,-.7);}if(i%3===0)mesh(new THREE.SphereGeometry(.025,8,6),burgundy,fire,[x,y+.056,.22]);}
 room.updateMatrixWorld(true);const groups=new Map();
 function owner(m){for(let p=m.parent;p&&p!==room;p=p.parent)if(captureHidden.includes(p))return p;return room;}
 room.traverse(m=>{if(m.isMesh&&m.material.visible!==false&&!furnitureRoots.some(root=>m.parent===root||m.parent?.parent===root)&&!flames.includes(m)&&!candles.includes(m)&&!m.material.transparent&&!m.parent.children.some(c=>c.userData.explore?.startsWith('frame-'))){const group=owner(m);if(!groups.has(group))groups.set(group,new Map());const mats=groups.get(group);if(!mats.has(m.material))mats.set(m.material,[]);mats.get(m.material).push(m);}});
 for(const [parent,mats] of groups)for(const [mat,parts] of mats){if(parts.length<2)continue;const inverse=parent.matrixWorld.clone().invert();const pieces=parts.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inverse.clone().multiply(m.matrixWorld));return g;});const merged=mergeGeometries(pieces);if(merged){parts.forEach(m=>m.parent.remove(m));const m=mesh(merged,mat,parent);m.castShadow=parts.some(m=>m.castShadow);m.receiveShadow=parts.some(m=>m.receiveShadow);}pieces.forEach(g=>g.dispose());}
 const fixtures=createRoomFixtures(room,saved),window=createWindow(room,saved),tv=entryOpening?null:createTelevision(room),door=entryOpening?null:createDoor(room);
 captureHidden.push(...fixtures.roots,window.root,...(tv?[tv.root,door]:[]));
 const emberMat=new THREE.MeshBasicMaterial({color:'#ff842f'}),coals=[];
 for(let i=0;i<13;i++){const coal=mesh(new THREE.IcosahedronGeometry(.04+random()*.028,0),i%3?emberMat:darkwood,fire,[(random()-.5)*.8,.175+random()*.082,.03+random()*.22]);coal.scale.y=.47;coals.push(coal);}
 const sparkData=Array.from({length:20},(_,i)=>[random(),random(),random(),i*.381]);const sparkGeo=new THREE.BufferGeometry(),sparkPos=new Float32Array(60),sparkColors=new Float32Array(60);
 sparkGeo.setAttribute('position',new THREE.BufferAttribute(sparkPos,3));sparkGeo.setAttribute('color',new THREE.BufferAttribute(sparkColors,3));const sparks=new THREE.Points(sparkGeo,new THREE.PointsMaterial({size:.019,map:snowTexture(),transparent:true,opacity:.87,vertexColors:true,depthWrite:false,blending:THREE.AdditiveBlending}));sparks.frustumCulled=false;fire.add(sparks);
 return {root:room,tableRoot:table,snow:window.snow,setSnow:on=>{window.snow.visible=oldSnow.visible=on;},window,tv,captureHidden,fixtures,proxies:[rugProxy,window.proxy,...(tv?[tv.proxy]:[])],floorProxy,setFloorStyle,setCeilingPower:f=>{ceilingMat.emissiveIntensity=.035+.145*f;},furnitureTargets,furniturePoint:(type,p)=>{room.updateMatrixWorld(true);return (type==='sofa'?sofa:table).localToWorld(v(...(p||(type==='sofa'?[0,.85,.40]:[.55,.86,.30]))));},setRug,setFurniture,rugStyle:()=>rugStyle,serialize:()=>({rugStyle,sofaStyle,tableStyle,floorStyle,curtainOpen:window.state().curtainOpen,curtainStyle:window.state().curtainStyle,...fixtures.serialize()}),update:(t,dt)=>{
  emberMat.color.setRGB(1,.14+Math.sin(t*.007)*.07,.025);
  const flameHeights=[.45,.67,.82,1.18,.87,.71,.42];
  flames.forEach((f,i)=>{
   const phase=t*.001*Math.PI,shape=flameHeights[i],variation=Math.sin(phase*1.47+i*1.78)*.17+Math.cos(phase*2.85-i)*.09;
   f.position.set((i-3)*.093+Math.sin(phase+i)*.025,.205+.275*(shape+variation),.085+(i%3)*.062);
   f.scale.set(1.08+(i%3)*.17,shape+variation,1);f.rotation.y=(i%3-1)*.47;f.rotation.z=Math.sin(phase*.64+i)*.12;f.material.uniforms.time.value=t*.001;
  });
  sparkData.forEach(([x,z,s,offset],i)=>{const p=(t*(.00021+s*.00019)+offset)%1,j=i*3,a=Math.sin(p*Math.PI)**2;
   sparkPos.set([(x-.5)*.61+Math.sin(p*4+x*6)*p*.13,.25+p*.91,.16+z*.16],j);sparkColors.set([a,a*.48,a*.11],j);
  });sparkGeo.attributes.position.needsUpdate=sparkGeo.attributes.color.needsUpdate=true;
  if(oldSnow.visible){const p=flakesGeometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)-wx,y=p.getY(i)-dt*(.09+i%5*.026);p.setY(i,y<wy?spring+Math.sqrt(r*r-x*x)-.04:y);}p.needsUpdate=true;}
  window.tick(dt);hearthPool.material.opacity=.41+Math.sin(t*.0037)*.035;fireLight.intensity=7.25+Math.sin(t*.0037)*.61+Math.sin(t*.0071)*.23;candles.forEach((f,i)=>f.scale.y=.043+Math.sin(t*.006+i)*.002);

 }};
}

function snowTexture(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,2,16,16,16);g.addColorStop(0,'#ffffffff');g.addColorStop(.45,'#fffffff5');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);}
function glowPool(parent,x,z,w,d){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffc067bb');g.addColorStop(.3,'#ffa74855');g.addColorStop(1,'#ffa74800');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const m=mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.26,depthWrite:false,blending:THREE.AdditiveBlending}),parent,[x,.029,z]);m.rotation.x=-Math.PI/2;m.castShadow=false;return m;}
