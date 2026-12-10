import {THREE,v,mesh,box,tube,material,gold} from './engine';
import {mergeStatic,fabricMaterial} from './decorations';

function stocking(color,accent,pattern){
 const g=new THREE.Group(),knit=fabricMaterial(color),cuff=fabricMaterial(accent),stitch=material(accent,.9);
 const outline=new THREE.Shape();outline.moveTo(-.093,0);outline.lineTo(.094,0);outline.lineTo(.073,-.292);
 outline.bezierCurveTo(.076,-.329,.125,-.342,.174,-.374);
 outline.bezierCurveTo(.226,-.404,.214,-.449,.174,-.466);
 outline.bezierCurveTo(.104,-.491,.055,-.454,-.012,-.431);
 outline.bezierCurveTo(-.087,-.407,-.108,-.375,-.100,-.323);outline.closePath();
 mesh(new THREE.ExtrudeGeometry(outline,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.019,bevelSegments:3,curveSegments:18}),knit,g,[0,0,-.027]);
 box(g,.239,.115,.107,cuff,[0,-.034,.004],.026);
 for(let i=0;i<13;i++)tube(g,[v(-.105+i*.0175,.001,.061),v(-.105+i*.0175,-.032,.067),v(-.105+i*.0175,-.076,.060)],.0038,stitch,8);
 tube(g,[v(-.071,.011,-.011),v(-.090,.082,-.005),v(-.04,.086,.002),v(-.055,.012,.004)],.009,knit,16);
 if(pattern==='cable'){
  for(const x of [-.054,0,.054])for(let j=0;j<6;j++){
   const y=-.123-j*.037;
   tube(g,[v(x-.014,y,.052),v(x+.005,y-.016,.059),v(x+.014,y-.029,.052)],.0033,stitch,8);
   tube(g,[v(x+.014,y,.052),v(x-.005,y-.016,.061),v(x-.014,y-.029,.052)],.0033,stitch,8);
  }
 }else{
  for(const y of [-.155,-.255])for(const x of [-.043,.034]){
   const diamond=[[-.016,0],[0,.015],[.016,0],[0,-.015],[-.016,0]].map(([a,b])=>v(x+a,y+b,.054));
   tube(g,diamond,.0038,stitch,10);
  }
  for(const y of [-.117,-.211,-.304])tube(g,[v(-.073,y,.046),v(0,y-.001,.06),v(.060,y,.048)],.0035,stitch,14);
 }
 return g;
}
function bell(){
 const g=new THREE.Group(),brass=gold.clone(),profile=[[.009,.047],[.025,.039],[.034,.012],[.040,-.012],[.052,-.035],[.054,-.042]];
 mesh(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),28),brass,g);
 const lip=mesh(new THREE.TorusGeometry(.053,.004,6,28),brass,g,[0,-.039,0]);lip.rotation.x=Math.PI/2;
 mesh(new THREE.SphereGeometry(.010,12,8),brass,g,[0,-.048,0]);
 mesh(new THREE.TorusGeometry(.010,.003,6,18),brass,g,[0,.055,0]);
 return g;
}
export function addMantelHangings(fire){
 const hangings=new THREE.Group();hangings.name='壁炉针织袜与黄铜铃';fire.add(hangings);
 for(const [x,y,color,accent,pattern,rz] of [
  [-.86,1.66,'#96394c','#f0e2c7','fairisle',-.10],
  [.80,1.66,'#eee0c8','#63715a','cable',.08]
 ]){
  const s=stocking(color,accent,pattern);s.position.set(x,y,.40);s.rotation.z=rz;hangings.add(s);
  const hook=mesh(new THREE.TorusGeometry(.025,.004,6,24),gold,hangings,[x-.06,1.764,.394]);hook.rotation.y=.25;
 }
 const ribbon=material('#734433',.9);
 for(const [x,y] of [[-.19,1.42],[.20,1.46]]){
  tube(hangings,[v(x*.22,1.68,.432),v(x*.75,1.59,.450),v(x,y+.061,.46)],.0045,ribbon,16);
  const b=bell();b.position.set(x,y,.46);b.rotation.z=x*.6;hangings.add(b);
 }
 mergeStatic(hangings);return hangings;
}
