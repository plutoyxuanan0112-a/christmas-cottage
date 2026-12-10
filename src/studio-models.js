import {THREE,v,material,mesh,box,cylinder,tube,gold,trim} from './engine';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mergeStatic,styledBow,fabricMaterial,starGeometry,snowflakeGeometry} from './decorations';
import {studies,rugs} from './studio-designs';

const materials=new Map();
const finish=(color,metal=0)=>{const key=color+metal;if(!materials.has(key))materials.set(key,material(color,.52,metal));return materials.get(key);};
const fabric=color=>{const key='cloth:'+color;if(!materials.has(key))materials.set(key,fabricMaterial(color));return materials.get(key);};
const ivory=finish('#eee1c7'),red=finish('#9c2c43'),forest=finish('#2f5142'),brown=finish('#805032'),dark=finish('#322c2a');
const sphere=(g,m,x,y,z,r,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,16,12),m,g,[x,y,z]);o.scale.set(sx,sy,sz);return o;};
const torus=(g,m,r,d,p,rx=0)=>{const o=mesh(new THREE.TorusGeometry(r,d,6,28),m,g,p);o.rotation.x=rx;return o;};
const sprout=(g,m,p,rot)=>{const o=sphere(g,m,...p,.037,.40,1,.22);o.rotation.z=rot;return o;};
const star=(g,m,r,p)=>mesh(starGeometry(r),m,g,p);
const fir=(g,m,x,y,z,s=1)=>{cylinder(g,.012*s,.017*s,.055*s,brown,[x,y+.02*s,z],10);for(let i=0;i<3;i++)mesh(new THREE.ConeGeometry((.066-i*.013)*s,.084*s,12),m,g,[x,y+(.068+i*.04)*s,z]);};
const arc=(f,n=20)=>Array.from({length:n+1},(_,i)=>f(i/n));
const rows=Object.fromEntries(studies.slice(0,4).flatMap(([, ,items])=>items.map((r,i)=>[r[0],[...r,i]])));

export function studioCharm(id){
 const [, ,kind,hex,index]=rows[id]||rows.A01,g=new THREE.Group(),m=finish('#'+hex,['star','bell','rings','spire','stud','ribs'].includes(kind)?.32:0);
 if(['rings','snow','stud','ribs'].includes(kind)){
  const r=.077+(index%3)*.004;
  sphere(g,m,0,0,0,r,1,1+(index%3)*.09,1);
  if(kind==='rings')for(const y of [-.04,-.016,.016,.04])torus(g,gold,Math.sqrt(r*r-y*y)+.001,.0025,[0,y,0],Math.PI/2);
  if(kind==='ribs')for(let i=0;i<8+index;i++){const o=torus(g,index%2?m:gold,r,.0029,[0,0,0]);o.rotation.y=i*Math.PI/(8+index);o.scale.y=1+(index%3)*.09;}
  if(kind==='stud')for(let j=-1;j<=1;j++)for(let i=0;i<10;i++){const a=i*Math.PI/5+j*.17;sphere(g,gold,Math.sin(a)*r*.93,j*.034,Math.cos(a)*r*.93,.006);}
  if(kind==='snow') for(let i=0;i<4;i++){const a=i*Math.PI/2;const o=mesh(index===5?starGeometry(.026):snowflakeGeometry(.028),ivory,g,[Math.sin(a)*r*.95,.004,Math.cos(a)*r*.95]);o.rotation.y=a;o.scale.z=.25;}
 }else if(kind==='spire'||kind==='bell'){
  const profile=kind==='bell'?[[.052,-.055],[.056,-.051],[.039,-.024],[.031,.04],[.014,.065],[0,.067]]:[[0,-.125],[.033,-.067],[.021,-.048],[.063,-.005],[.041,.03],[.025,.065],[.012,.10],[0,.125]];
  mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),24),m,g);
  if(kind==='bell'){torus(g,gold,.051,.004,[0,-.053,0],Math.PI/2);sphere(g,dark,0,-.057,0,.011);}
  else for(const y of [-.05,.03,.068])torus(g,gold,y===.03?.042:y<0?.022:.024,.003,[0,y,0],Math.PI/2);
 }else if(kind==='star'){
  const points= id==='DT05'||id==='DT08'?16:10;const shape=new THREE.Shape();
  for(let i=0;i<points;i++){const a=i/points*Math.PI*2,r=(i%2?.046:.104)*(i%2===0&&index%3===2?1.12:1),x=Math.sin(a)*r,y=Math.cos(a)*r*(id==='DT03'?1.5:1);i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
  const o=mesh(new THREE.ExtrudeGeometry(shape,{depth:.024,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),m,g,[0,0,-.012]);o.rotation.z=index*.08;
  if(id==='M09')star(g,ivory,.053,[0,0,.016]);
  else sphere(g,gold,0,0,.017,.023,1,1,.34);
 }else if(kind==='angel'||kind==='bird'){
  if(kind==='bird'){torus(g,gold,.102,.008,[0,0,0]);sphere(g,m,0,0,.005,.043,1.4,.66,.54);sphere(g,m,.044,.025,.005,.024);for(let i=0;i<7;i++)sprout(g,forest,[-.08+i*.023,-.06+Math.sin(i*.6)*.022,.011],i*.4);}
  else{cylinder(g,.017,.072,.119,m,[0,-.024,0],18);sphere(g,ivory,0,.064,0,.029);torus(g,gold,.029,.003,[0,.094,0],Math.PI/2);for(const d of [-1,1])for(let i=0;i<4;i++){const o=sphere(g,index%2?gold:ivory,d*(.045+i*.011),.022+i*.009,-.023,.039,.38,1.2,.22);o.rotation.z=-d*(.47+i*.12);}}
 }else if(kind==='fir'){fir(g,m,0,-.095,0);star(g,gold,.021,[0,.087,0]);}
 else if(kind==='snowman'||kind==='santa'){
  sphere(g,kind==='santa'?m:ivory,0,-.036,0,.058);sphere(g,ivory,0,.046,0,.042);
  for(const x of [-.015,.015])sphere(g,dark,x,.056,.038,.005);
  cylinder(g,.023,.043,.035,kind==='santa'?m:dark,[0,.088,0],14);
  torus(g,kind==='santa'?ivory:m,.04,.008,[0,.078,0],Math.PI/2);
  torus(g,red,.041,.006,[0,.013,0],Math.PI/2);
 }else if(kind==='stocking'){
  const foot=sphere(g,m,.025,-.053,0,.058,1.32,.56,.46);foot.rotation.z=.18;
  box(g,.085,.114,.052,m,[-.017,.004,0],.017);box(g,.094,.026,.059,ivory,[-.017,.057,0],.007);
  mesh(snowflakeGeometry(.031),ivory,g,[-.016,.001,.029]).scale.z=.25;
 }else if(kind==='candy'){
  const p=[v(-.023,-.094,0),v(-.023,-.025,0),...arc(t=>v(.011-.034*Math.cos(t*Math.PI),.04+.045*Math.sin(t*Math.PI),0),16)];
  tube(g,p,.019,m,30);for(let i=0;i<p.length;i+=3){const o=torus(g,ivory,.019,.004,p[i].toArray(),Math.PI/2);o.rotation.z=i*.14;}
 }else if(kind==='house'){
  box(g,.126,.09,.082,m,[0,-.019,0],.005);
  for(const d of [-1,1]){const o=box(g,.093,.015,.103,ivory,[d*.035,.043,0],.004);o.rotation.z=-d*.62;box(g,.018,.026,.006,gold,[d*.036,-.017,.043],.002);}
  box(g,.024,.044,.007,red,[0,-.037,.046],.003);
 }else if(kind==='deer'){
  sphere(g,m,0,-.016,0,.058,.77,1,.75);sphere(g,dark,0,-.04,.042,.015);
  for(const d of [-1,1]){sphere(g,m,d*.048,.025,0,.025,1,.56,.40);sphere(g,dark,d*.018,.001,.04,.005);tube(g,[v(d*.024,.022,0),v(d*.044,.078,0),v(d*.053,.103,.006)],.005,brown,7);tube(g,[v(d*.04,.068,0),v(d*.023,.086,.006)],.004,brown,4);}
  torus(g,red,.032,.009,[0,-.062,0],Math.PI/2);
 }else if(kind==='cone'){
  sphere(g,brown,0,0,0,.054,.82,1.55,.82);
  for(let i=0;i<37;i++){const a=i*2.4,y=(i/36-.5)*.139,r=.046*Math.sin((i/36*.84+.08)*Math.PI);const o=sphere(g,m,Math.sin(a)*r,y,Math.cos(a)*r,.016,.82,.44,1);o.rotation.y=a;}
 }else if(kind==='holly'||kind==='sprig'){
  for(let i=0;i<4;i++){const a=(i-1.5)*.48,y=.034+i*.005,x=Math.sin(a)*.066; tube(g,[v(0,-.072,0),v(x,y,0)],.004,brown,5);
   if(kind==='holly')sprout(g,m,[x,y,0],-a);else for(let j=0;j<6;j++)for(const d of [-1,1]){const f=.27+j*.13;const o=sprout(g,m,[x*f+d*.012,-.072+(y+.072)*f,d*.004],-a+d*.69);o.scale.multiplyScalar(.59);}
  }
  for(let i=0;i<3+(index%3);i++)sphere(g,index===3?ivory:red,Math.sin(i*2.4)*.022,-.017+Math.cos(i*2.4)*.023,.015,.012);
 }
 return g;
}

export function studioTop(id){const g=studioCharm(id);g.scale.setScalar(2);return g;}
export function charmGeometry(id){
 const model=studioCharm(id);model.updateMatrixWorld(true);const parts=[];
 model.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(o.matrixWorld);for(const k of Object.keys(a.attributes))if(k!=='position'&&k!=='normal')a.deleteAttribute(k);const c=o.material.color,colors=[];for(let i=0;i<a.attributes.position.count;i++)colors.push(c.r,c.g,c.b);a.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));parts.push(a);o.geometry.dispose();});
 const result=mergeGeometries(parts);parts.forEach(g=>g.dispose());return result;
}

export function studioRug(id){
 const g=new THREE.Group(),data=rugs.find(r=>r[0]===id);g.name=id||'none';if(!data)return g;
 const [,,fill,accent,pattern]=data,a=fabric(fill),b=fabric(accent),c=fabric('#e7d7b0');
 const elliptical=pattern==='holly',rounded=pattern==='deer',w=2.45,d=1.30;
 const xy=(u,r=1)=>{const t=u*Math.PI*2,s=Math.sin(t),co=Math.cos(t),p=elliptical?1:rounded?.42:.31,k=rounded?1+.019*Math.cos(t*16):1;return [Math.sign(co)*Math.abs(co)**p*w*r*k,Math.sign(s)*Math.abs(s)**p*d*r*k];};
 const shape=new THREE.Shape();for(let i=0;i<=144;i++){const [x,z]=xy(i/144);i?shape.lineTo(x,z):shape.moveTo(x,z);}shape.closePath();
 const body=mesh(new THREE.ExtrudeGeometry(shape,{depth:.013,bevelEnabled:true,bevelSize:.022,bevelThickness:.009,bevelSegments:2}),a,g,[0,.011,0]);body.rotation.x=-Math.PI/2;body.castShadow=false;
 const stitch=(pts,mat=b,r=.012)=>tube(g,pts.map(([x,z])=>v(x,.034,z)),r,mat,Math.max(5,pts.length-1));
 for(const r of [.88,.96])stitch(arc(t=>xy(t,r),100),b,.017);
 for(let i=0;i<64;i++){const t=i/64;stitch([xy(t,.91),xy(t+.005,.935)],c,.007);}
 for(let x=-4;x<=4;x++)for(let z=-2;z<=2;z++){
  if(elliptical&&Math.abs(x)+Math.abs(z)>4)continue;
  const u=x*.43,k=z*.39;
  if(pattern==='fir'){for(let l=0;l<3;l++)stitch([[u-.087+l*.019,k+.075-l*.049],[u,k-.03-l*.049],[u+.087-l*.019,k+.075-l*.049]]);stitch([[u,k+.08],[u,k+.135]]);}
  else if(pattern==='deer'){if((x+z)%2)continue;stitch([[u-.11,k+.10],[u-.06,k],[u+.04,k],[u+.09,k-.081],[u+.145,k-.08]]);for(const n of [-.06,.035])stitch([[u+n,k],[u+n,k+.10]]);stitch([[u+.092,k-.08],[u+.083,k-.14],[u+.05,k-.18]]);}
  else if(pattern==='holly'){for(const s of [-1,1])stitch([[u,k],[u+s*.103,k-.067],[u+s*.14,k-.035],[u+s*.091,k+.017],[u,k]],b,.009);for(const dx of [-.025,.025])sphere(g,red,u+dx,.035,k+.035,.019,1,.28,1);}
  else if(pattern==='fleck'){stitch([[u-.059,k],[u+.059,k]],b,.008);stitch([[u,k-.055],[u,k+.055]],c,.009);}
  else {stitch([[u-.12,k],[u,k-.094],[u+.12,k],[u,k+.094],[u-.12,k]]);stitch([[u-.033,k],[u+.033,k]],c,.009);}
 }
 mergeStatic(g);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});return g;
}

export function studioSofa(){
 const g=new THREE.Group(),cloth=fabricMaterial('#d9c9ad'),edge=fabricMaterial('#f0e3cb'),wood=finish('#593c2b');
 box(g,3.06,.33,1.04,cloth,[0,.31,0],.13);
 box(g,2.89,.79,.33,cloth,[0,.77,-.43],.13).rotation.x=-.10;
 for(const x of [-1.38,1.38]){box(g,.34,.51,1.12,cloth,[x,.60,.03],.145);for(const z of [-.38,.38])cylinder(g,.048,.036,.16,wood,[x,.095,z],14);}
 for(const x of [-.79,0,.79]){
  box(g,.78,.19,.83,edge,[x,.51,.087],.087);
  const back=box(g,.76,.48,.21,edge,[x,.84,-.29],.09);back.rotation.x=-.12;
 }
 mergeStatic(g);g.name='原创三座沙发';return g;
}

export function studioTable(){
 const g=new THREE.Group(),frame=finish('#6f4a32'),top=finish('#b79268'),edge=finish('#9d734e');
 box(g,1.92,.085,1.03,top,[0,.817,0],.042);
 box(g,1.84,.055,.954,edge,[0,.754,0],.018);
 for(const x of [-.76,.76])for(const z of [-.39,.39]){const leg=box(g,.09,.73,.088,frame,[x,.372,z],.015);leg.rotation.z=-Math.sign(x)*.12;leg.rotation.x=Math.sign(z)*.08;}
 for(const z of [-.365,.365])box(g,1.55,.11,.045,frame,[0,.686,z],.009);
 mergeStatic(g);g.name='原创胡桃木桌';return g;
}

export function studioBasket(){
 const g=new THREE.Group(),wicker=finish('#9b6d40');
 cylinder(g,.20,.15,.23,wicker,[0,.125,0],24);
 for(let i=0;i<13;i++)torus(g,i%2?wicker:brown,.154+i*.0038,.006,[0,.018+i*.018,0],Math.PI/2);
 for(let i=0;i<5;i++){const log=cylinder(g,.038,.043,.27,i%2?brown:finish('#aa754a'),[(i-2)*.062,.248,0],10);log.rotation.x=1.48;log.rotation.y=i*.15;}
 mergeStatic(g);g.name='原创藤编木柴篮';return g;
}

export function studioCardArt(id){
 const g=new THREE.Group();
 if(id==='ribbon'){torus(g,gold,.094,.006,[0,0,0]);studioRibbon(g,'long','#963349',[0,.034,.011],.068);}
 else if(id==='snow'){torus(g,gold,.103,.003,[0,0,0]);mesh(snowflakeGeometry(.077),ivory,g,[0,0,.009]).scale.z=.38;for(let i=0;i<8;i++)sphere(g,red,Math.sin(i*Math.PI/4)*.10,Math.cos(i*Math.PI/4)*.10,0,.008);}
 else{torus(g,gold,.109,.003,[0,0,0]);const sprig=studioCharm('C02');sprig.scale.setScalar(1.35);g.add(sprig);star(g,gold,.024,[.031,.075,.006]);}
 return g;
}

export function studioRibbon(g,key,color,pos=[0,0,0],size=.1){
 const item=studies[4][2].find(r=>r[2]===key);
 const tint=color||(item?'#'+item[3]:'wine');
 const result=styledBow(g,pos,size,tint,key==='linen'?'long':key==='pearl'?'double':key);
 if(key==='linen'){result.scale.x*=.72;result.rotation.z=-.17;result.traverse(o=>{if(o.isMesh)o.material=fabric(tint.startsWith('#')?tint:'#c5a579');});}
 if(key==='pearl'){result.scale.y*=.82;sphere(result,ivory,0,.02,.16,.27,1,.85,.75);}
 return result;
}

export function studioGlobeLandscape(g,id){
 const snow=trim,ice=finish('#79a5ad',.12),warm=new THREE.MeshBasicMaterial({color:'#f9c16d'});
 cylinder(g,.201,.193,.026,snow,[0,.104,0],40);
 const tree=(x,z,s=1)=>{
  const t=new THREE.Group();g.add(t);t.position.set(x,.117,z);
  cylinder(t,.009*s,.011*s,.04*s,brown,[0,.02*s,0],12);
  for(let i=0;i<4;i++){const r=(.050-i*.010)*s,y=(.064+i*.037)*s;mesh(new THREE.ConeGeometry(r,.072*s,24),forest,t,[0,y,0]);mesh(new THREE.ConeGeometry(r*.81,.022*s,24),snow,t,[0,y+.021*s,0]);}
  return t;
 };
 if(id==='village'){
  const train=new THREE.Group();g.add(train);train.position.set(-.116,.117,.006);train.rotation.y=-.18;
  for(const x of [-.036,.036])box(train,.004,.006,.27,dark,[x,.004,-.02],.001);
  for(let z=-.14;z<=.10;z+=.026)box(train,.095,.004,.009,brown,[0,.004,z],.001);
  box(train,.065,.018,.135,red,[0,.029,.011],.005);
  const boiler=cylinder(train,.027,.027,.077,forest,[0,.064,.032],24);boiler.rotation.x=Math.PI/2;
  cylinder(train,.012,.009,.035,dark,[0,.102,.043],16);
  box(train,.058,.075,.045,forest,[0,.071,-.035],.006);box(train,.074,.012,.061,red,[0,.115,-.035],.004);
  for(const x of [-.030,.030])box(train,.003,.028,.025,warm,[x,.086,-.031],.001);
  box(train,.027,.027,.003,warm,[0,.086,-.010],.001);
  for(const x of [-.036,.036])for(const z of [-.027,.054]){const wheel=cylinder(train,.020,.020,.008,dark,[x,.025,z],20);wheel.rotation.z=Math.PI/2;sphere(train,gold,x*1.12,.025,z,.006);}
  const wagon=box(train,.067,.049,.070,red,[0,.049,-.110],.004);box(train,.074,.008,.078,snow,[0,.078,-.110],.003);
  for(const x of [-.037,.037])for(const z of [-.132,-.088]){const wheel=cylinder(train,.017,.017,.008,dark,[x,.021,z],20);wheel.rotation.z=Math.PI/2;}
  tree(.143,-.01,.73);
 }else if(id==='aurora'){
  const lake=cylinder(g,.132,.132,.007,ice,[0,.121,0],48);lake.scale.z=.73;
  for(const [x,z,h,r] of [[-.117,-.05,.16,.054],[-.022,-.128,.23,.049],[.130,-.065,.14,.044]]){
   mesh(new THREE.ConeGeometry(r,h,6),finish('#73909b'),g,[x,.117+h/2,z]);
   mesh(new THREE.ConeGeometry(r*.43,h*.44,6),snow,g,[x,.117+h*.78,z]);
  }
  tree(-.145,.051,.42);tree(.145,.054,.49);
  const ribbon=arc(t=>v((t-.5)*.29,.316+.071*Math.sin(t*Math.PI),-.101),26);tube(g,ribbon,.005,new THREE.MeshBasicMaterial({color:'#9ddcc1',transparent:true,opacity:.6}),26);
 }else if(id==='forest'){
  for(const [x,z,s] of [[-.122,-.020,1.03],[.147,-.049,.97],[-.150,.067,.53],[.103,-.125,.66]])tree(x,z,s);
  star(g,gold,.015,[-.122,.117+.22,-.020]).scale.z=.6;
  for(let i=0;i<6;i++)sphere(g,brown,-.13+i*.019,.122,.112,.009,1,.25,.8);
 }else if(id==='snowman'){
  const x=-.126,z=.025;for(const [r,y] of [[.041,.158],[.032,.216],[.026,.262]])sphere(g,snow,x,y,z,r);
  cylinder(g,.024,.027,.033,dark,[x,.304,z],24);cylinder(g,.036,.036,.007,dark,[x,.285,z],24);
  torus(g,red,.029,.006,[x,.238,z],Math.PI/2);box(g,.010,.045,.006,red,[x+.017,.219,z+.027],.003);
  for(const dx of [-.009,.009])sphere(g,dark,x+dx,.268,z+.024,.003);
  const carrot=mesh(new THREE.ConeGeometry(.005,.021,12),finish('#d88635'),g,[x,.258,z+.033]);carrot.rotation.x=Math.PI/2;
  for(const y of [.213,.194])sphere(g,dark,x,y,z+.032,.003);
  for(const s of [-1,1])tube(g,[v(x+s*.026,.216,z),v(x+s*.050,.234,z+.009)],.003,brown,8);
  tree(.145,-.055,.78);
  for(const [gx,gz,size] of [[.142,.054,.045],[.103,-.02,.032]]){box(g,size,size,size,red,[gx,.117+size/2,gz],.004);box(g,size*.15,size+.002,size+.002,gold,[gx,.117+size/2,gz],.001);}
 }else{
  const house=new THREE.Group();g.add(house);house.position.set(-.117,.117,-.009);
  box(house,.104,.089,.077,finish('#c5a886'),[0,.0445,0],.003);
  const gable=new THREE.Shape();gable.moveTo(-.052,0);gable.lineTo(.052,0);gable.lineTo(0,.038);gable.closePath();
  mesh(new THREE.ExtrudeGeometry(gable,{depth:.077,bevelEnabled:false}),finish('#c5a886'),house,[0,.089,-.0385]);
  for(const s of [-1,1]){const roof=box(house,.073,.012,.097,red,[s*.029,.108,0],.003);roof.rotation.z=-s*.60;const frosting=box(house,.070,.006,.093,snow,[s*.029,.116,0],.002);frosting.rotation.z=-s*.60;}
  box(house,.019,.039,.022,brown,[-.028,.137,-.012],.002);box(house,.025,.006,.028,snow,[-.028,.159,-.012],.002);
  box(house,.024,.046,.006,red,[0,.023,.042],.002);sphere(house,gold,.007,.022,.047,.0025);
  for(const x of [-.034,.034]){box(house,.020,.024,.004,warm,[x,.055,.041],.001);box(house,.003,.024,.006,ivory,[x,.055,.045],.001);box(house,.023,.003,.006,ivory,[x,.055,.045],.001);}
  box(house,.029,.005,.015,snow,[0,.003,.049],.001);
  tree(.146,-.025,.85);tree(.103,-.121,.58);
 }
}
