import {THREE,v,material,mesh,box,cylinder} from './engine';
import {mergeStatic} from './decorations';
import {timber,upholstery} from './furniture-materials';
import {layout} from './layout';
import {addShelfTrim} from './christmas-trim';

export const floorLampStyles=[['L01','花瓣玻璃灯'],['L02','弯臂阅读灯'],['L03','四球叠式灯'],['L04','直杆布罩灯']];
export const ceilingStyles=[['C01','黄铜乳白球'],['C02','象牙白花瓣'],['C03','金枝水晶蒲公英'],['C04','琥珀垂珠']];
const brass=()=>material('#b49a60',.28,.74),bronze=()=>material('#655041',.40,.67);
function path(g,points,r,m,segments=64){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
 return mesh(new THREE.TubeGeometry(curve,segments,r,10,false),m,g);
}
function ring(g,r,y,m,t=.012,x=0,z=0){
 const o=mesh(new THREE.TorusGeometry(r,t,10,64),m,g,[x,y,z]);o.rotation.x=Math.PI/2;return o;
}
function lathe(g,points,m,p=[0,0,0]){
 return mesh(new THREE.LatheGeometry(points.map(a=>new THREE.Vector2(...a)),64),m,g,p);
}
function archShape(w,h){
 const s=new THREE.Shape(),r=w/2,cy=h-r;
 s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,cy);s.absarc(0,cy,r,0,Math.PI,false);s.lineTo(-r,0);s.closePath();return s;
}
export function bookcaseModel(){
 const g=new THREE.Group(),oak=timber(),edge=material('#bd905c',.65),cane=material('#c6aa76',.92);
 const carcass=new THREE.Group();g.add(carcass);
 const w=1.55,d=.52,h=2.9,foot=.08,r=w/2,spring=h-r;
 const back=mesh(new THREE.ExtrudeGeometry(archShape(w-.065,h-foot),{depth:.025,bevelEnabled:false,curveSegments:48}),oak,carcass,[0,foot,-d/2]);back.name='拱形背板';
 for(const x of [-w/2+.028,w/2-.028])box(carcass,.056,spring-foot,d,oak,[x,(spring+foot)/2,0],.013);
 const outer=new THREE.Shape();outer.absarc(0,spring,r,0,Math.PI,false);outer.absarc(0,spring,r-.068,Math.PI,0,true);outer.closePath();
 mesh(new THREE.ExtrudeGeometry(outer,{depth:d,bevelEnabled:false,curveSegments:64}),oak,carcass,[0,0,-d/2]);
 for(const y of [.15,1.09,1.66,2.21])box(carcass,w-.064,.056,d-.02,oak,[0,y,0],.009);
 for(const x of [-.70,.70])for(const z of [-.19,.19])box(carcass,.085,.15,.085,oak,[x,.075,z],.012);
 const covers=['#74453c','#405846','#8f7759','#475367','#b0916e','#87534a'].map(c=>material(c,.87));
 const paper=material('#e0cda8',.92),foil=material('#c7a676',.61,.32);
 function book(x,y,z,w,h,d,index,flat=false){
  const cover=covers[index%covers.length],b=new THREE.Group();carcass.add(b);b.position.set(x,y,z);if(flat)b.rotation.z=Math.PI/2;
  for(const s of [-1,1])box(b,.014,h,d,cover,[s*(w/2-.007),0,0],.004);
  box(b,w-.018,h-.026,d-.024,paper,[0,0,-.007],.003);
  box(b,w,h,.018,cover,[0,0,d/2-.009],.009);
  for(const yy of [-h*.35,h*.30,h*.34])box(b,w*.72,.008,.004,foil,[0,yy,d/2+.001],.002);
 }
 for(const [tier,start,count] of [[1.118,-.63,8],[1.688,-.16,7],[2.238,-.47,5],[.178,-.57,5]]){
  let x=start;for(let i=0;i<count;i++){const w=.078+(i*7%5)*.012,h=.24+(i*7%4)*.039;book(x+w/2,tier+h/2,.035,w,h,.25,i+Math.round(tier*7));x+=w+.012;}
 }
 for(const [x,y,j] of [[.45,1.167,1],[.46,1.252,4],[-.42,1.74,3],[-.41,1.82,0],[.42,.22,2]])book(x,y,.045,.076,.32,.26,j,true);
 mergeStatic(carcass);
 addShelfTrim(g,spring);
 const doors=[];
 for(const [i,cx] of [-.378,.378].entries()){
  const side=Math.sign(cx),pivot=new THREE.Group();pivot.position.set(side*.737,.612,.255);g.add(pivot);
  const door=new THREE.Group();pivot.add(door);door.position.set(cx-pivot.position.x,0,-.009);door.name='藤编柜门';
  door.scale.y=1.19;
  box(door,.731,.733,.04,edge,[0,0,0],.012);
  box(door,.586,.590,.032,material('#755739',.9),[0,0,.023],.006);
  for(let i=0;i<24;i++)box(door,.008,.587,.008,cane,[-.278+i*.0242,0,.044],.0015);
  for(let i=0;i<25;i++)box(door,.582,.007,.008,cane,[0,-.28+i*.0233,.050],.0015);
  for(let i=-11;i<=11;i++){
   const pts=[];for(let k=0;k<=60;k++){const x=-.278+k*.556/60,y=x+i*.052;if(Math.abs(y)<.28)pts.push([x,y,.054+Math.sin(k*1.57)*.002]);}
   if(pts.length>1)path(door,pts,.0028,cane,pts.length);
  }
  for(const x of [-.335,.335])box(door,.052,.7,.043,oak,[x,0,.028],.006);
  for(const y of [-.337,.337])box(door,.68,.052,.043,oak,[0,y,.028],.006);
  const knob=mesh(new THREE.SphereGeometry(.024,16,12),brass(),door,[cx<0?.263:-.263,.02,.081]);knob.scale.z=.75;
  mergeStatic(door);
  const hit=box(door,.731,.733,.11,new THREE.MeshBasicMaterial({visible:false}),[0,0,.04],0);hit.castShadow=false;hit.userData.cabinetDoor=i;
  doors.push({pivot,hit,side});
 }
 g.name='拱顶藤编书柜';g.userData.assetID='B01';g.cabinetDoors=doors;return g;
}
function haloTexture(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'rgba(255,196,100,.38)');gr.addColorStop(.3,'rgba(255,160,46,.15)');gr.addColorStop(1,'rgba(255,147,29,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
}
let glowMap;
function lightController(root,body,emission,sources,intensity,halos=true){
 const haloRoot=new THREE.Group();haloRoot.name='光晕';root.add(haloRoot);
 if(!glowMap)glowMap=haloTexture();
 if(halos)for(const p of sources){const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sprite.position.set(...p);sprite.scale.set(.88,.88,1);haloRoot.add(sprite);}
 const source=sources.reduce((a,p)=>a.add(v(...p)),v()).multiplyScalar(1/sources.length);
 const light=new THREE.PointLight('#ffbd65',intensity,halos?2.95:6.2,2);light.position.copy(source);light.name='橙黄光源';root.add(light);
 let on=false;
 function setLevel(f,visible=true){
  emission.forEach(m=>{m.emissive.set('#ffad3d');m.emissiveIntensity=.85*f;});
  haloRoot.visible=f>0&&halos;light.intensity=intensity*f;light.visible=visible;
 }
 function setOn(value){
  on=!!value;setLevel(Number(on),on);if(!on)emission.forEach(m=>m.emissive.set('#000'));
  root.userData.on=on;
 }
 setOn(false);
 return {root,body,setOn,setLevel,on:()=>on,stats:()=>({on,intensity:light.intensity,range:light.distance,haloVisible:haloRoot.visible,emissive:emission.map(m=>({color:m.emissive.getHexString(),intensity:m.emissiveIntensity}))})};
}
function shadeMaterial(cloth=false){
 const m=cloth?upholstery('linen').clone():new THREE.MeshStandardMaterial({color:'#eeeae1',roughness:.32,metalness:.03});
 m.side=THREE.DoubleSide;m.emissive.set('#000000');m.emissiveIntensity=0;return m;
}
function base(g,m){
 lathe(g,[[0,0],[.245,0],[.247,.022],[.23,.050],[.17,.068],[.11,.082],[.066,.095],[.043,.14],[0,.14]],m);
 ring(g,.227,.047,m,.009);cylinder(g,.026,.031,.18,m,[0,.17,0],24);
}
function flowerShade(g,m,x,y){
 const pos=[],uv=[],ix=[],N=96,M=28;
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
  const t=i/M,a=j/N*Math.PI*2,rad=(.075+.19*Math.sin(t*Math.PI*.48))*(1+.022*Math.cos(a*32)+.037*t**4*Math.cos(a*8));
  pos.push(x+rad*Math.cos(a),y-.38*t+.022*t**6*Math.cos(a*8),rad*Math.sin(a));uv.push(j/N,t);
 }
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,m,g);
 const lip=[];for(let j=0;j<=96;j++){const a=j/96*Math.PI*2,rad=(.075+.19*Math.sin(Math.PI*.48))*(1+.022*Math.cos(a*32)+.037*Math.cos(a*8));lip.push([x+rad*Math.cos(a),y-.38+.022*Math.cos(a*8),rad*Math.sin(a)]);}path(g,lip,.008,m,128);
}
export function floorLampModel(id='L01'){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.name='灯具本体';
 const metal=id==='L01'||id==='L02'?brass():bronze(),shade=shadeMaterial(id==='L02'||id==='L04'),sources=[];
 if(id==='L01'||id==='L02')base(body,metal);else{cylinder(body,.235,.24,.035,metal,[0,.021,0],64);ring(body,.225,.038,metal,.006);}
 if(id==='L01'){
  path(body,[[0,.18,0],[0,1.75,0],[-.025,2.14,0],[-.23,2.31,0],[-.43,2.18,0],[-.47,2.04,0]],.022,metal);
  lathe(body,[[.026,0],[.036,.06],[.08,.078],[.095,.093],[0,.10]],metal,[-.47,1.94,0]);flowerShade(body,shade,-.47,1.968);
  sources.push([-.47,1.75,0]);
 }else if(id==='L02'){
  path(body,[[0,.19,0],[0,1.94,0],[-.06,2.12,0],[-.24,2.19,0]],.022,metal);
  const head=new THREE.Group();head.position.set(-.24,2.18,0);head.rotation.z=-.32;body.add(head);
  mesh(new THREE.CylinderGeometry(.11,.25,.37,64,1,true),shade,head,[0,-.19,0]);
  ring(head,.108,-.005,material('#b4a186'),.007);ring(head,.25,-.375,material('#b4a186'),.007);
  cylinder(head,.022,.022,.12,metal,[0,.055,0],24);sources.push([-.30,1.97,0]);
 }else if(id==='L03'){
  cylinder(body,.017,.018,2.26,metal,[0,1.145,0],24);
  for(let i=0;i<4;i++){
   const y=1.31+i*.292,s=mesh(new THREE.SphereGeometry(1,40,26),shade,body,[0,y,0]);s.scale.set(.219,.133,.219);
   for(const dy of [-.138,.138])cylinder(body,.042,.042,.028,metal,[0,y+dy,0],24);
   sources.push([0,y,0]);
  }
 }else{
  cylinder(body,.018,.02,2.16,metal,[0,1.12,0],24);
  mesh(new THREE.CylinderGeometry(.285,.316,.48,64,1,true),shade,body,[0,2.09,0]);
  ring(body,.285,2.33,material('#d2c5ad'),.008);ring(body,.316,1.85,material('#d2c5ad'),.008);
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2;path(body,[[0,2.04,0],[Math.cos(a)*.303,1.85,Math.sin(a)*.303]],.005,metal,2);}
  sources.push([0,2.04,0]);
 }
 mergeStatic(body);root.name=floorLampStyles.find(([key])=>key===id)?.[1];root.userData.assetID=id;
 return lightController(root,body,[shade],sources,id==='L03'?7:6.2);
}
export function chandelierModel(id='C01'){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);body.name='吊灯本体';
 const metal=brass(),glass=shadeMaterial(id==='C02'),sources=[];
 if(id==='C02'){
  glass.color.set('#fff0cd');
  cylinder(body,.16,.115,.07,metal,[0,-.045,0],32);
  cylinder(body,.012,.012,.56,metal,[0,-.34,0],16);
  cylinder(body,.065,.084,.16,metal,[0,-.65,0],20);
  for(let layer=0;layer<3;layer++)for(let j=0;j<8;j++){
   const angle=(j+layer*.5)*Math.PI/4,g=new THREE.PlaneGeometry(1,1,12,17),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const u=g.attributes.uv.getX(i)*2-1,t=g.attributes.uv.getY(i);
    const r=.065+(1-t)*(.69-layer*.11)-.10*(1-t)**7;
    const x=u*(.025+(.21-layer*.021)*Math.sin(Math.PI*t)**.69);
    const y=-.68-layer*.14-(1-t)*(.33-layer*.04)+u*u*.052+.10*(1-t)**7;
    p.setXYZ(i,r*Math.cos(angle)-x*Math.sin(angle),y,r*Math.sin(angle)+x*Math.cos(angle));
   }
   g.computeVertexNormals();mesh(g,glass,body);
  }
  const globe=mesh(new THREE.SphereGeometry(.14,25,18),glass,body,[0,-1.04,0]);globe.scale.y=.68;
  sources.push([0,-1.12,0]);
 }else if(id==='C03'){
  glass.color.set('#fff4da');glass.roughness=.30;
  cylinder(body,.145,.11,.07,metal,[0,-.045,0],32);cylinder(body,.011,.011,.84,metal,[0,-.47,0],18);
  const center=v(0,-.94,0);mesh(new THREE.SphereGeometry(.12,22,14),metal,body,center.toArray());
  for(let i=0;i<43;i++){
   const y=1-2*((i+.5)/43),a=i*2.39996,r=Math.sqrt(1-y*y),axis=v(r*Math.cos(a),y*.82,r*Math.sin(a));
   const tip=center.clone().addScaledVector(axis,.50+(i*13%9)*.023);
   path(body,[center.toArray(),tip.toArray()],.0055,metal,2);
   for(let j=0;j<3;j++){
    const q=tip.clone().add(v(Math.sin(a+j*2.1)*.049,(j-1)*.036,Math.cos(a+j*2.1)*.049));
    path(body,[tip.toArray(),q.toArray()],.0032,metal,2);
    mesh(new THREE.IcosahedronGeometry(j===1?.028:.021,0),glass,body,q.toArray());
   }
  }
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;mesh(new THREE.SphereGeometry(.037,14,10),glass,body,[.24*Math.sin(a),-.96,.24*Math.cos(a)]);}
  sources.push([0,-1.10,0]);
 }else if(id==='C04'){
  const black=material('#312720',.47,.48),bulb=shadeMaterial();
  glass.color.set('#b86828');glass.transparent=true;glass.opacity=.31;glass.depthWrite=false;glass.roughness=.23;
  cylinder(body,.52,.52,.079,black,[0,-.048,0],48);ring(body,.509,-.076,metal,.009);
  for(let i=0;i<7;i++){
   const a=i*2.39996,r=i===0?0:.17+(i%3)*.145,x=r*Math.cos(a),z=r*Math.sin(a),y=-.46-(i*3%7)*.113;
   cylinder(body,.006,.006,-y-.04,black,[x,y/2-.04,z],10);
   cylinder(body,.046,.052,.098,metal,[x,y-.02,z],18);
   const outer=mesh(new THREE.SphereGeometry(.13+(i%3)*.015,22,16),glass,body,[x,y-.143,z]);outer.scale.y=1.12;
   const core=mesh(new THREE.SphereGeometry(.043,14,12),bulb,body,[x,y-.113,z]);core.scale.y=1.22;
  }
  sources.push([0,-1.15,0]);mergeStatic(body);body.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});
  root.name='琥珀垂珠';root.userData.assetID=id;return lightController(root,body,[bulb],sources,5,false);
 }else{
 lathe(body,[[0,0],[.14,0],[.14,-.04],[.105,-.072],[.045,-.085],[0,-.085]],metal);
 cylinder(body,.015,.015,.84,metal,[0,-.49,0],24);
 lathe(body,[[0,-1.06],[.09,-1.06],[.12,-1.02],[.09,-.95],[.06,-.91],[0,-.91]],metal);
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2,arm=new THREE.Group();arm.rotation.y=a;body.add(arm);
  const y=i%2?-.92:-.79,r=i%2?.76:.58;
  path(arm,[[.06,-.99,0],[.22,-.93,.018],[r*.62,-1.02,.02],[r,y-.15,0],[r,y-.07,0]],.015,metal);
  lathe(arm,[[.03,0],[.09,.01],[.093,.027],[.05,.054],[0,.057]],metal,[r,y-.055,0]);
  mesh(new THREE.SphereGeometry(.158,36,24),glass,arm,[r,y+.118,0]);
  sources.push([Math.cos(a)*r,y+.118,-Math.sin(a)*r]);
 }
 }
 mergeStatic(body);body.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});root.name=ceilingStyles.find(([key])=>key===id)?.[1];root.userData.assetID=id;
 return lightController(root,body,[glass],sources,5,false);
}
export function wallSwitchModel(id='L01'){
 const root=new THREE.Group(),metal=brass(),ceramic=material('#eee7d9',.38),dark=material('#756956',.7);
 box(root,.227,.29,.028,metal,[0,0,0],.024);box(root,.211,.275,.028,ceramic,[0,0,.009],.022);
 box(root,.132,.176,.009,dark,[0,0,.029],.007);
 const rocker=box(root,.119,.164,.022,ceramic,[0,0,.044],.007);
 for(const y of [-.12,.12]){const screw=mesh(new THREE.SphereGeometry(.005,12,8),metal,root,[0,y,.029]);screw.scale.z=.4;}
 const bar=box(rocker,.020,.002,.001,dark,[0,.046,.012],0);
 const o=mesh(new THREE.TorusGeometry(.006,.0009,4,20),dark,rocker,[0,-.046,.012]);
 for(let i=0,n=Number(id.slice(1));i<n;i++)mesh(new THREE.SphereGeometry(.0022,8,6),dark,root,[(i-(n-1)/2)*.009,-.105,.025]);
 const targets=[];root.traverse(m=>{if(m.isMesh){m.userData.lampSwitch=id;targets.push(m);}});
 root.name=floorLampStyles.find(([key])=>key===id)?.[1]+'墙面开关';root.userData.assetID='W'+id.slice(1);
 const setOn=on=>{root.userData.on=!!on;rocker.rotation.x=on?-.11:.11;};
 setOn(false);return {root,targets,setOn};
}
export function createRoomFixtures(parent,saved={}){
 const bookcase=bookcaseModel();bookcase.position.set(layout.bookcase.x,0,layout.bookcase.z);bookcase.rotation.y=Math.PI/2;bookcase.scale.set(1.11,1.025,1.10);parent.add(bookcase);
 const doorsOpen=bookcase.cabinetDoors.map((_,i)=>saved.cabinetDoors?.[i]===true);
 const doorAngle=(door,i)=>door.side*(doorsOpen[i]?1.75:0);
 bookcase.cabinetDoors.forEach((door,i)=>{door.pivot.rotation.y=doorAngle(door,i);});
 const lamps=new Map(floorLampStyles.map(([id])=>[id,floorLampModel(id)]));
 const stand=new THREE.Group();stand.position.set(layout.lamp.x,0,layout.lamp.z);parent.add(stand);
 for(const lamp of lamps.values())lamp.body.traverse(o=>{if(o.isMesh)o.userData.explore='lighting';});
 const sw=wallSwitchModel('L01');sw.root.name='落地灯墙面开关';sw.root.position.set(layout.wallSwitch.x,layout.wallSwitch.y,layout.wallSwitch.z);sw.root.rotation.y=-Math.PI/2;parent.add(sw.root);
 const ceiling=new THREE.Group();ceiling.position.set(layout.chandelier.x,4.137,layout.chandelier.z);parent.add(ceiling);
 const chandeliers=new Map(),ceilingHit=box(ceiling,1.72,1.18,1.35,new THREE.MeshBasicMaterial({visible:false}),[0,-.77,0],0);
 ceilingHit.castShadow=false;ceilingHit.userData.explore='ceiling';
 let ceilingStyle,ceilingOn=saved.lighting!==false,ceilingLevel=Number(ceilingOn);
 function setCeilingStyle(id){
  if(!ceilingStyles.some(([key])=>key===id)||ceilingStyle===id)return;
  if(ceilingStyle)ceiling.remove(chandeliers.get(ceilingStyle).root);
  if(!chandeliers.has(id))chandeliers.set(id,chandelierModel(id));
  ceilingStyle=id;const chandelier=chandeliers.get(id);ceiling.add(chandelier.root);chandelier.setOn(ceilingOn);chandelier.setLevel(ceilingLevel);
 }
 const setCeilingPower=(value,level)=>{const lamp=chandeliers.get(ceilingStyle);if(ceilingOn!==!!value){ceilingOn=!!value;lamp.setOn(ceilingOn);}ceilingLevel=level;lamp.setLevel(level);};
 setCeilingStyle(ceilingStyles.some(([id])=>id===saved.ceilingStyle)?saved.ceilingStyle:'C01');
 let style, on=saved.floorLampOn??(saved.lighting!==false);
 function setFloorPower(value){on=!!value;sw.setOn(on);lamps.get(style).setOn(on);}
 function setStyle(id){if(!lamps.has(id)||id===style)return;if(style)lamps.get(style).setOn(false);style=id;stand.clear();stand.add(lamps.get(id).root);lamps.get(id).setOn(on);}
 setStyle(lamps.has(saved.floorLampStyle)?saved.floorLampStyle:floorLampStyles.find(([id])=>saved.floorLamps?.[id])?.[0]||'L01');setFloorPower(on);
 return {
  roots:[bookcase,ceiling,stand,sw.root],
  targets:()=>[ceilingHit,...sw.targets,...bookcase.cabinetDoors.map(d=>d.hit)],
  toggleCabinet:i=>{doorsOpen[i]=!doorsOpen[i];},
  tick:dt=>bookcase.cabinetDoors.forEach((door,i)=>{const a=doorAngle(door,i),p=door.pivot; if(p.rotation.y!==a){const next=THREE.MathUtils.damp(p.rotation.y,a,9,dt);p.rotation.y=Math.abs(next-a)<.001?a:next;}}),
  bodies:()=>[lamps.get(style).body],
  setFloorPower,setCeilingPower,setCeilingStyle,setStyle,floorOn:()=>on,
  point:(id,part='lamp')=>part==='cabinet'?bookcase.cabinetDoors[id].hit.localToWorld(v(0,0,.06)):(part==='switch'?sw.root:id?.startsWith('C')?ceiling:stand).localToWorld(part==='switch'?v(0,0,.07):v(0,id?.startsWith('C')?-.88:1.5,0)),
  serialize:()=>({floorLampStyle:style,floorLampOn:on,ceilingStyle,cabinetDoors:[...doorsOpen]}),
  stats:()=>{
   parent.updateMatrixWorld(true);const bounds=root=>{const b=new THREE.Box3().setFromObject(root);return {min:b.min.toArray(),max:b.max.toArray()};};
   return {bookcase:bounds(bookcase),chandelier:chandeliers.get(ceilingStyle).stats(),style,on,switchCount:1,lamp:lamps.get(style).stats()};
  }
 };
}
