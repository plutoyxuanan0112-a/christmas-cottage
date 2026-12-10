import {THREE,v,mesh,cylinder,box,tube,material,gold} from './engine';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {starGeometry,snowflakeGeometry,styledBow,fabricMaterial} from './decorations';
const extrude=points=>{const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.024,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1});};
const join=parts=>{const geos=parts.map(g=>g.index?g.toNonIndexed():g);const merged=mergeGeometries(geos);geos.forEach(g=>g.dispose());return merged;};
const lathe=pts=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),20);
const sphere=(r,x,y,z=0)=>new THREE.SphereGeometry(r,12,8).translate(x,y,z);
export function extraOrnamentGeometries(){
 const leaf=extrude([[0,-.10],[-.025,-.06],[-.045,-.055],[-.03,-.025],[-.065,.015],[-.035,.028],[-.038,.075],[0,.12],[.038,.075],[.035,.028],[.065,.015],[.03,-.025],[.045,-.055],[.025,-.06]]);
 const berry=[new THREE.CylinderGeometry(.003,.003,.20,5)];for(let i=0;i<7;i++)berry.push(sphere(.023,Math.sin(i*2.4)*.05,-.06+i*.025,Math.cos(i*2.4)*.02));
 const flower=[];for(let i=0;i<7;i++){const g=new THREE.SphereGeometry(.042,10,6).scale(.65,1.8,.17);g.translate(0,.056,0);g.rotateZ(i*Math.PI*2/7);flower.push(g);}flower.push(sphere(.014,0,0,.012));
 const twig=[new THREE.CylinderGeometry(.003,.003,.22,5)];for(let i=0;i<9;i++)for(const sign of [-1,1])twig.push(new THREE.ConeGeometry(.008,.07,4).rotateZ(sign*-.65).translate(sign*.022,-.075+i*.02,0));
 return {
  egg:new THREE.SphereGeometry(.065,20,14).scale(1,1.45,1),drop:lathe([[0,-.13],[.025,-.08],[.067,.01],[.055,.055],[.02,.09],[0,.105]]),
  finial:lathe([[0,-.15],[.016,-.08],[.06,-.01],[.04,.045],[.03,.06],[0,.105]]),onion:lathe([[0,-.10],[.045,-.07],[.084,0],[.064,.035],[.02,.067],[0,.095]]),
  diamond:new THREE.OctahedronGeometry(.106),medallion:join([new THREE.CylinderGeometry(.078,.078,.012,32).rotateX(Math.PI/2),new THREE.TorusGeometry(.071,.006,6,32).translate(0,0,.010),starGeometry(.048).translate(0,0,.012)]),
  lantern:join([new THREE.TorusGeometry(.057,.008,5,16).rotateX(Math.PI/2).translate(0,.055,0),new THREE.TorusGeometry(.057,.008,5,16).rotateX(Math.PI/2).translate(0,-.055,0),...[0,1,2,3,4,5].map(i=>new THREE.CylinderGeometry(.004,.004,.11,5).translate(Math.sin(i*Math.PI/3)*.057,0,Math.cos(i*Math.PI/3)*.057))]),
  stocking:extrude([[-.038,.11],[.045,.11],[.04,-.02],[.09,-.045],[.09,-.092],[.01,-.11],[-.04,-.07]]),
  house:extrude([[-.08,-.07],[.08,-.07],[.08,.045],[0,.115],[-.08,.045]]),
  drum:join([new THREE.CylinderGeometry(.07,.07,.09,20),...[-.045,.045].map(y=>new THREE.TorusGeometry(.072,.009,6,24).rotateX(Math.PI/2).translate(0,y,0))]),
  acorn:join([new THREE.SphereGeometry(.054,16,12).scale(1,1.5,1).translate(0,-.025,0),new THREE.SphereGeometry(.065,14,8,0,Math.PI*2,0,Math.PI/2).translate(0,.015,0)]),
  leaf,berries:join(berry),flower:join(flower),orange:new THREE.CylinderGeometry(.085,.085,.012,32).rotateX(Math.PI/2),
  cinnamon:join([-1,0,1].map(i=>new THREE.CylinderGeometry(.017,.017,.19,10,1,true).rotateZ(.12*i).translate(i*.026,0,0))),
  twig:join(twig)
 };
}
export function topperModel(type,color='wine'){
 const g=new THREE.Group();
 if(type==='bow')styledBow(g,[0,0,0],.16,color,'long');
 else if(type==='snowflake')mesh(snowflakeGeometry(.19),gold,g);
 else if(type==='finial')mesh(lathe([[0,-.2],[.07,-.12],[.055,0],[.028,.10],[0,.3]]),gold,g);
 else if(type==='angel'){mesh(new THREE.SphereGeometry(.046,16,10),gold,g,[0,.14,0]);mesh(new THREE.ConeGeometry(.1,.24,16),gold,g,[0,-.03,0]);for(const s of [-1,1]){const w=mesh(new THREE.SphereGeometry(.1,16,10),gold,g,[s*.11,.04,0]);w.scale.set(1,.55,.16);w.rotation.z=s*.4;}}
 else if(type==='rosette'){for(let i=0;i<8;i++){const p=mesh(new THREE.SphereGeometry(.07,14,8),gold,g,[Math.sin(i*Math.PI/4)*.12,Math.cos(i*Math.PI/4)*.12,0]);p.scale.z=.2;}mesh(new THREE.SphereGeometry(.05,14,8),gold,g);}
 else {mesh(starGeometry(type==='sunburst'?.14:.20),gold,g);if(type==='sunburst')for(let i=0;i<16;i++){const a=i*Math.PI/8;const p=mesh(new THREE.ConeGeometry(.011,.14,5),gold,g,[Math.sin(a)*.19,Math.cos(a)*.19,0]);p.rotation.z=-a;}if(type==='comet')for(let i=0;i<3;i++){const p=mesh(new THREE.ConeGeometry(.024,.36,6),gold,g,[.20,-.09-i*.04,-.01]);p.rotation.z=1.1;}}
 return g;
}
export function baseModel(type){
 const g=new THREE.Group(),mat=fabricMaterial(type==='velvet'?'#751c30':type==='patchwork'?'#365b43':'#e2d1b4');
 if(type==='metal'||type==='wood'){const m=type==='metal'?material('#b4945d',.34,.72):material('#956e46',.92);cylinder(g,.31,.42,.36,m,[0,.18,0],48);for(let i=0;i<32;i++){const a=i*Math.PI/16;const bar=box(g,.045,.34,.015,m,[Math.sin(a)*.37,.18,Math.cos(a)*.37],.005);bar.rotation.set(0,a,.12*Math.sin(a));}return g;}
 cylinder(g,.25,.59,.13,mat,[0,.065,0],64);cylinder(g,.59,.59,.014,mat,[0,0,0],64);
 const count=type==='scallop'?18:32;for(let i=0;i<count;i++){const a=i/count*Math.PI*2;
  if(type==='scallop'||type==='fur'){const p=mesh(new THREE.SphereGeometry(type==='fur'?.055:.10,10,6),mat,g,[Math.sin(a)*.56,.018,Math.cos(a)*.56]);p.scale.y=.23;}
  else if(type==='patchwork'){const p=mesh(new THREE.CylinderGeometry(.575,.575,.016,4,1,false,0,Math.PI/16),i%2?mat:fabricMaterial('#e6cfb1'),g,[0,.01,0]);p.rotation.y=a;}
  else tube(g,[v(Math.sin(a)*.25,.13,Math.cos(a)*.25),v(Math.sin(a+.015)*.43,.06,Math.cos(a+.015)*.43),v(Math.sin(a)*.59,.017,Math.cos(a)*.59)],.007,mat,5);
 }return g;
}
export function bulbGeometry(style){
 if(style==='star')return starGeometry(.042);
 if(style==='snowflake')return snowflakeGeometry(.046);
 return new THREE.SphereGeometry(style==='globe'?.038:.021,10,7);
}
