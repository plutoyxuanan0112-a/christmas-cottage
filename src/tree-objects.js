import {THREE,v,mesh,material,box,cylinder,tube,gold} from './engine';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {snowflakeGeometry,styledBow} from './decorations';
import {studioCharm} from './studio-models';
import {treeRedesign} from './tree-redesign';
import {characterModel} from './character-models';

const records=new Map(treeRedesign.flatMap(([category,,rows])=>rows.map(row=>[row[0],[category,...row]])));
const replacements=new Map();
export function installTreeMesh(id,group){replacements.set(id,group);}
const pearl=material('#f4e6ca',.50),brass=material('#c7a069',.35,.59),berry=material('#9c293b',.45),dark=material('#3c2d31',.56),green=material('#365744',.62);
const globe=(g,m,p,r,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,18,12),m,g,p);o.scale.set(sx,sy,sz);return o;};
const ring=(g,m,p,r,d,x=0)=>{const o=mesh(new THREE.TorusGeometry(r,d,6,32),m,g,p);o.rotation.x=x;return o;};
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function lathe(g,m,pts){return mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),36),m,g);}
function faceted(g,points,r,inner,depth,m,stretch=1,angle=0){
 const rim=Array.from({length:points*2},(_,i)=>{const a=i*Math.PI/points+angle,k=i%2?inner:r;return [Math.sin(a)*k,Math.cos(a)*k*stretch,0];});
 const verts=[],colors=[],shades=[1,.82,1.12,.92];
 for(const z of [depth,-depth])for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length];verts.push(0,0,z,...(z>0?b:a),...(z>0?a:b));
  const shade=shades[i%4];for(let j=0;j<3;j++)colors.push(shade,shade,shade);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mat=m.clone();mat.vertexColors=true;return {object:mesh(geo,mat,g),rim};
}
function ornamentalLeaf(g,m,length=.10,width=.032){const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(-width*1.15,length*.44,0,length);s.quadraticCurveTo(width*1.05,length*.45,0,0);const o=mesh(new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:true,bevelSize:.0017,bevelThickness:.001,bevelSegments:1,curveSegments:6}),m,g);tube(g,[v(0,.009,.007),v(0,length*.56,.008),v(0,length*.94,.007)],.0013,brass,5);return o;}
function topModel(id,form,m){
 const g=new THREE.Group();cylinder(g,.019,.033,.11,brass,[0,-.24,0],24);
 if(['facet','compass','sun','bowstar'].includes(form)){
  const radius=form==='compass'?.174:.182,n=form==='facet'||form==='bowstar'?5:form==='sun'?12:4;
  const {rim}=faceted(g,n,radius,radius*(form==='sun'?.49:form==='compass'?.23:.48),.057,m,form==='compass'?1.19:1);
  if(form==='sun'){ring(g,brass,[0,0,.002],.158,.005);for(let i=0;i<24;i++){const a=i*Math.PI/12;globe(g,pearl,[Math.sin(a)*.162,Math.cos(a)*.162,.012],.005);}}
  if(form==='facet')for(let i=0;i<rim.length;i+=2){const [x,y]=rim[i];tube(g,[v(x*.35,y*.35,.040),v(x*.72,y*.72,.020),v(x*.98,y*.98,.003)],.0018,pearl,5);}
  if(form==='bowstar')styledBow(g,[0,-.114,.047],.073,'#e0c79e','long');
 }else if(form==='crystal'){
  const crystal=mesh(snowflakeGeometry(.188),m,g);crystal.scale.z=.75;ring(g,brass,[0,0,-.015],.133,.004);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;globe(g,pearl,[Math.sin(a)*.131,Math.cos(a)*.131,.026],.014,1,1,.62);}
 }else if(form==='angel'){
  const dress=lathe(g,m,[[0,-.18],[.097,-.18],[.106,-.165],[.084,-.139],[.055,-.053],[.038,.015],[.029,.059],[0,.066]]);
  dress.scale.z=.72;globe(g,pearl,[0,.092,.006],.036,1,1.1,.95);ring(g,brass,[0,.144,-.003],.038,.005,Math.PI/2);
  for(const d of [-1,1]){
   for(let i=0;i<6;i++){const feather=globe(g,i%2?m:pearl,[d*(.068+i*.012),.038+i*.017,-.032],.051,.27,1.1,.24);feather.rotation.z=-d*(.58+i*.11);}
   tube(g,[v(d*.027,.045,.017),v(d*.056,-.025,.042),v(d*.024,-.052,.058)],.012,m,10);
  }
  for(let i=0;i<10;i++){const a=i*Math.PI/5;tube(g,[v(.029*Math.cos(a),.027,.022*Math.sin(a)),v(.059*Math.cos(a+.10),-.085,.045*Math.sin(a+.1)),v(.095*Math.cos(a+.17),-.167,.069*Math.sin(a+.17))],.0026,brass,10);}
  faceted(g,4,.027,.009,.008,brass).object.position.set(0,-.036,.066);
 }else if(form==='bird'||form==='halo'){
  ring(g,brass,[0,0,0],.165,.007);ring(g,m,[0,0,-.014],.153,.004);
  for(let i=0;i<18;i++){const a=i*Math.PI/9,p=v(Math.sin(a)*.151,Math.cos(a)*.151,.006);
   if(form==='halo')globe(g,i%3?m:pearl,p.toArray(),i%3?.009:.014);
   else if(i>5){const leaf=new THREE.Group();g.add(leaf);leaf.position.copy(p);leaf.rotation.z=-a+.83;ornamentalLeaf(leaf,i%2?green:m,.058,.016);}
  }
  if(form==='halo')faceted(g,6,.093,.039,.023,m);
  else{
   const body=globe(g,m,[-.014,-.024,.007],.057,1.23,.64,.51);body.rotation.z=.32;
   globe(g,m,[.043,.023,.008],.027);const beak=mesh(new THREE.ConeGeometry(.011,.033,10),brass,g,[.071,.021,.011]);beak.rotation.z=-Math.PI/2;
   globe(g,dark,[.047,.032,.032],.004);for(let i=0;i<4;i++){const wing=globe(g,pearl,[-.041-i*.009,.005+i*.01,.015],.042,.26,1.2,.20);wing.rotation.z=.51+i*.15;}
  }
 }else{
  lathe(g,m,[[0,-.21],[.044,-.161],[.035,-.10],[.065,-.045],[.053,.013],[.02,.064],[.027,.089],[.009,.138],[0,.202]]);
  for(const [y,r] of [[-.15,.043],[-.041,.064],[.015,.05],[.09,.026]])ring(g,brass,[0,y,0],r,.004,Math.PI/2);
  faceted(g,4,.048,.018,.015,pearl).object.position.y=.154;
 }
 return g;
}
function fluted(g,m,t,number,twist=0,ratio=1.15){
 const geo=new THREE.SphereGeometry(.081,48,24),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+(t*Math.cos(a*number+y*twist))*(1-Math.abs(y)/.082);p.setXYZ(i,x*f,y*ratio,z*f);}geo.computeVertexNormals();return mesh(geo,m,g);
}
function bauble(g,form,m){
 if(form==='teardrop'||form==='spire'){
  const pts=form==='teardrop'?[[0,-.112],[.026,-.093],[.055,-.065],[.070,-.024],[.066,.019],[.047,.054],[.019,.09],[0,.104]]:[[0,-.121],[.025,-.082],[.048,-.065],[.043,-.045],[.065,-.008],[.050,.032],[.029,.050],[.031,.074],[.014,.103],[0,.119]];
  lathe(g,m,pts);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;tube(g,pts.slice(1,-1).map(([r,y])=>v(Math.cos(a+y*4)*(r+.001),y,Math.sin(a+y*4)*(r+.001))),.0015,brass,15);}
 }else if(form==='diamond'){
  mesh(new THREE.IcosahedronGeometry(.094,1).scale(.86,1.13,.86).toNonIndexed(),m,g);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;tube(g,[v(0,-.098,0),v(Math.cos(a)*.074,0,Math.sin(a)*.074),v(0,.097,0)],.0016,brass,9);}
 }else if(form==='lantern'){
  lathe(g,m,[[0,-.102],[.047,-.094],[.058,-.063],[.075,-.05],[.075,.054],[.053,.061],[.042,.088],[0,.100]]);
  for(const y of [-.051,.054])ring(g,brass,[0,y,0],.074,.0035,Math.PI/2);
  for(let j=0;j<10;j++){const a=j*Math.PI/5;tube(g,[v(Math.sin(a)*.069,-.05,Math.cos(a)*.069),v(Math.sin(a)*.078,0,Math.cos(a)*.078),v(Math.sin(a)*.069,.05,Math.cos(a)*.069)],.0023,brass,8);}
 }else{
  const twist=form==='twist';fluted(g,m,form==='flute'?.14:twist?.105:0,form==='flute'?12:8,twist?84:0);
  if(twist||form==='quilt')for(let i=0;i<8;i++)for(const d of (twist?[1]:[-1,1])){
   const path=arc(20,t=>{const p=(t-.5)*Math.PI*.92,a=i*Math.PI/4+d*t*1.9,r=Math.cos(p)*.083;return v(Math.sin(a)*r,Math.sin(p)*.093,Math.cos(a)*r);});tube(g,path,form==='quilt'?.0015:.0022,form==='quilt'?pearl:brass,20);
  }
  if(['snow','starball','enamel'].includes(form))for(let i=0;i<4;i++){const a=i*Math.PI/2;const tag=new THREE.Group();tag.position.set(Math.sin(a)*.076,.004,Math.cos(a)*.076);tag.rotation.y=a;g.add(tag);
   if(form==='snow'){const s=mesh(snowflakeGeometry(.034),pearl,tag);s.scale.z=.22;}
   if(form==='starball'){faceted(tag,4,.028,.009,.005,brass);for(const d of [-1,1])globe(tag,pearl,[d*.036,.021,.002],.004);}
   if(form==='enamel'){for(const d of [-1,1]){const twig=new THREE.Group();tag.add(twig);twig.rotation.z=d*.83;ornamentalLeaf(twig,green,.047,.014);globe(tag,pearl,[d*.012,-.01,.01],.008);}}
  }
 }
}
function nature(g,form,m){
 if(form==='cone'){g.add(studioCharm('C31'));for(let i=0;i<14;i++){const a=i*2.4,r=.048*Math.sin((i+3)/19*Math.PI);globe(g,pearl,[Math.sin(a)*r,-.059+i*.0095,Math.cos(a)*r],.010,.85,.32,1.1);}return;}
 if(form==='orange'){const disc=cylinder(g,.078,.078,.016,m,[0,0,0],32);disc.rotation.x=Math.PI/2;ring(g,pearl,[0,0,.009],.063,.003);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;tube(g,[v(0,0,.010),v(Math.sin(a)*.061,Math.cos(a)*.061,.010)],.0016,pearl,4);}return;}
 if(form==='acorn'){globe(g,m,[0,-.027,0],.053,.84,1.27,.84);globe(g,dark,[0,.033,0],.055,1,.47,1);for(let i=0;i<29;i++){const a=i*2.4,r=.05*Math.sqrt((i+1)/29);globe(g,brass,[Math.sin(a)*r,.030+Math.sqrt(Math.max(0,.05*.05-r*r))*.53,Math.cos(a)*r],.0068,.83,.53,1);}return;}
 if(form==='cinnamon'){for(const [i,a] of [-.3,.08,.35].entries()){const stick=mesh(new THREE.CylinderGeometry(.014,.015,.16,13,1,true),m,g,[(i-1)*.021,0,0]);stick.rotation.z=a;for(let j=0;j<2;j++)ring(stick,brass,[0,.083,0],.009+j*.005,.001,Math.PI/2);}styledBow(g,[0,.003,.017],.033,'#862d44','slim');return;}
 const leaves=form==='fern'?14:form==='sprig'?18:8;
 tube(g,[v(0,-.084,0),v(-.007,.003,.006),v(.012,.103,0)],.0045,brass,12);
 for(let i=0;i<leaves;i++){
  const d=i%2?-1:1,u=i/(leaves-1),sprig=new THREE.Group();g.add(sprig);sprig.position.set(Math.sin(u*4)*.008,-.067+u*.148,Math.sin(i*1.9)*.013);sprig.rotation.z=d*(.84-u*.48);sprig.rotation.y=d*.33;
  if(form==='cotton'||form==='berries'){tube(sprig,[v(0,0,0),v(0,.049,0)],.0018,brass,5);for(let j=0;j<(form==='cotton'?3:1);j++)globe(sprig,m,[(j-1)*.010,.051+Math.sin(j*2)*.012,.003],form==='cotton'?.014:.010);}
  else ornamentalLeaf(sprig,i%4?m:form==='sprig'?pearl:green,(form==='holly'?.076:form==='mistletoe'?.064:.049)*(1-u*.32),form==='mistletoe'?.026:form==='holly'?.028:.011);
 }
 if(['holly','mistletoe'].includes(form))for(let i=0;i<4;i++){const a=i*2.4;globe(g,form==='holly'?berry:pearl,[Math.sin(a)*.022,.025+Math.cos(a)*.025,.026],.012);}
}
function festive(g,form,m){
 const old={house:'M07',deer:'M02',candy:'M03',stocking:'M01',fir:'A03',snowman:'A02'};
 if(old[form]){
  g.add(studioCharm(old[form]));
  if(form==='house'){for(const p of [[-.048,-.04,.050],[.047,-.042,.050],[0,.059,.054]])globe(g,pearl,p,.010,.93,1,.5);}
  if(form==='deer')globe(g,berry,[0,-.036,.057],.014);
  if(form==='stocking')for(let i=0;i<5;i++)globe(g,pearl,[-.048+i*.017,.061,.034],.006);
  if(form==='fir')for(let i=0;i<9;i++)globe(g,i%2?berry:pearl,[Math.sin(i*3.1)*.043,-.051+i*.014,.028+Math.sin(i)*.013],.0058);
  if(form==='snowman'){const nose=mesh(new THREE.ConeGeometry(.009,.028,12),material('#bd6538'),g,[0,.044,.052]);nose.rotation.x=Math.PI/2;}
  return;
 }
 if(form==='bell'){
  lathe(g,m,[[.060,-.054],[.055,-.061],[.051,-.054],[.040,-.022],[.029,.043],[.012,.063],[0,.064],[0,.056],[.015,.052],[.023,.038],[.035,-.027],[.047,-.053],[.051,-.054]]);
  ring(g,brass,[0,-.048,0],.055,.003,Math.PI/2);globe(g,dark,[0,-.046,0],.012);
  for(const d of [-1,1]){const leaf=new THREE.Group();leaf.rotation.z=d*1.11;leaf.position.set(0,.037,.038);g.add(leaf);ornamentalLeaf(leaf,green,.036,.012);globe(g,berry,[d*.010,.044,.050],.008);}
 }else if(form==='cookie'){
  const {rim}=faceted(g,5,.088,.046,.021,m);
  for(const d of [-1,1]){const pts=[...rim,rim[0]].map(([x,y])=>v(x*.80,y*.80,d*.014));tube(g,pts,.004,pearl,30);}
  for(const [x,y] of rim.filter((_,i)=>i%2===0))globe(g,pearl,[x*.55,y*.55,.018],.0055);
 }else if(form==='bear'){
  globe(g,m,[0,-.031,0],.055,.83,1.03,.69);globe(g,m,[0,.046,0],.044,1,.85,.75);globe(g,pearl,[0,.038,.027],.026,.84,.65,.53);
  for(const d of [-1,1]){globe(g,m,[d*.031,.075,0],.020);globe(g,m,[d*.047,-.023,0],.022);globe(g,m,[d*.028,-.076,0],.023);globe(g,dark,[d*.016,.050,.031],.0036);}
  globe(g,dark,[0,.041,.045],.006);styledBow(g,[0,.008,.035],.03,'#8f283d','slim');
 }else if(form==='soldier'){
  box(g,.069,.084,.044,m,[0,-.009,0],.009);box(g,.056,.044,.043,pearl,[0,.050,0],.009);cylinder(g,.03,.034,.042,dark,[0,.091,0],14);
  for(const d of [-1,1]){box(g,.019,.053,.035,dark,[d*.020,-.065,0],.004);box(g,.019,.064,.031,m,[d*.041,-.008,0],.006);globe(g,dark,[d*.012,.055,.022],.003);}
  for(const y of [-.025,-.004,.017])box(g,.036,.004,.006,brass,[0,y,.024],.001);
 }
}
export function isNewTop(id){return records.get(id)?.[0]==='top';}
export function treeObject(id){
 const data=records.get(id);if(!data)return new THREE.Group();
 const [category,,label,form,color]=data,m=material('#'+color,category==='baubles'?.31:.52,category==='top'||category==='baubles'?.32:0);
 if(category==='top'){const model=topModel(id,form,m);model.name=label;return model;}
 if(category==='cute'){
  const g=new THREE.Group(),model=characterModel(form);g.name=label;g.add(model);model.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(model),s=b.getSize(v()),scale=Math.min(.29/s.y,.31/s.x),center=b.getCenter(v());
  model.scale.setScalar(scale);model.position.set(-center.x*scale,.067-b.max.y*scale,-center.z*scale);
  cylinder(g,.011,.014,.012,brass,[0,.073,0],14);ring(g,brass,[0,.087,0],.012,.0027);
  return g;
 }
 const g=new THREE.Group();g.name=label;
 const override=replacements.get(id);
 if(override){const clone=override.clone(true);clone.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone();});g.add(clone);}
 else if(category==='baubles')bauble(g,form,m);
 else if(category==='festive')festive(g,form,m);
 else if(category==='nature')nature(g,form,m);
 else{const r=styledBow(g,[0,.027,0],.057,'#'+color,form==='linen'?'long':form==='pearl'?'double':form);if(form==='linen'){r.scale.x*=.76;r.rotation.z=-.12;}if(form==='pearl')globe(g,pearl,[0,.03,.024],.016);if(form==='loop')styledBow(g,[.046,.000,.008],.038,'#4b6445','slim');}
 g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),hi=b.max.y,lo=b.min.y,scale=Math.min(1,.219/(hi-lo));
 if(!Number.isFinite(hi))return g;
 for(const o of g.children){o.position.multiplyScalar(scale);o.position.y-=hi*scale-.067;o.scale.multiplyScalar(scale);}
 cylinder(g,.013,.017,.012,brass,[0,.073,0],14);ring(g,brass,[0,.087,0],.012,.0027);
 return g;
}
export function bakedTreeObject(id){
 const g=treeObject(id);g.updateMatrixWorld(true);const parts=[];
 g.traverseVisible(o=>{if(!o.isMesh)return;const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(o.matrixWorld);
  for(const k of Object.keys(a.attributes))if(!['position','normal','color'].includes(k))a.deleteAttribute(k);
  const c=o.material.color,attribute=a.getAttribute('color'),values=[];for(let i=0;i<a.attributes.position.count;i++)values.push(c.r*(attribute?.getX(i)??1),c.g*(attribute?.getY(i)??1),c.b*(attribute?.getZ(i)??1));
  a.setAttribute('color',new THREE.Float32BufferAttribute(values,3));parts.push(a);
 });const geometry=mergeGeometries(parts);parts.forEach(a=>a.dispose());g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});return geometry;
}
