import {THREE,v,mesh,box,tube,material,gold} from './engine';
import {styledBow} from './decorations';

export const photoWindow={width:.150,height:.200,pixels:[600,800],center:[.024,.244,.055]};
export const frameStyles=[['wave','奶油波浪'],['pearl','香槟珠边'],['ribbon','酒红绸结'],['wood','胡桃木雕'],['gold','细金圆角']];
export const normalizeFrame=id=>id==='ivory'?'wave':frameStyles.some(([key])=>key===id)?id:'wave';
const line=(x,y,z=.002)=>v(x,y,z);
function contour(w,h,r=.010){
 const points=[];
 for(const [cx,cy,start] of [[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180],[w/2-r,-h/2+r,270]])
  for(let i=0;i<=12;i++){const a=(start+i*90/12)*Math.PI/180;points.push(v(cx+Math.cos(a)*r,cy+Math.sin(a)*r,.003));}
 points.push(points[0].clone());return points;
}
function ring(g,mat,outer){
 const shape=new THREE.Shape(outer.map(p=>new THREE.Vector2(p.x,p.y)));
 const hole=new THREE.Path();hole.moveTo(-.076,-.101);hole.lineTo(-.076,.101);hole.lineTo(.076,.101);hole.lineTo(.076,-.101);hole.closePath();shape.holes.push(hole);
 return mesh(new THREE.ExtrudeGeometry(shape,{depth:.006,bevelEnabled:true,bevelSize:.0014,bevelThickness:.001,bevelSegments:2,curveSegments:18}),mat,g,[0,0,-.003]);
}
export function photoFrameModel(value='wave'){
 const id=normalizeFrame(value),g=new THREE.Group(),cream=material('#f1e4ca',.55),brass=gold.clone(),wine=material('#8f2b43',.6),wood=material('#815435',.8);
 const base=id==='wood'?wood:id==='ribbon'?wine:id==='wave'?cream:brass;
 if(id==='wave'){
  const p=[];
  for(let i=0;i<=36;i++){const u=i/36;p.push(line(.083+.007*(.5+.5*Math.cos(u*Math.PI*12)),.111-u*.222));}
  for(let i=0;i<=28;i++){const u=i/28;p.push(line(.083-u*.166,-.111-.006*(.5+.5*Math.cos(u*Math.PI*10))));}
  for(let i=0;i<=36;i++){const u=i/36;p.push(line(-.083-.007*(.5+.5*Math.cos(u*Math.PI*12)),-.111+u*.222));}
  for(let i=0;i<=28;i++){const u=i/28;p.push(line(-.083+u*.166,.111+.006*(.5+.5*Math.cos(u*Math.PI*10))));}
  ring(g,cream,p);tube(g,contour(.157,.207,.004),.0014,brass,72);
 }else if(id==='pearl'){
  ring(g,brass,contour(.174,.224,.014));
  const path=new THREE.CatmullRomCurve3(contour(.170,.220,.014).slice(0,-1),true);
  for(let i=0;i<56;i++){const p=path.getPointAt(i/56);const pearl=mesh(new THREE.SphereGeometry(.0035,10,8),cream,g,[p.x,p.y,.006]);pearl.scale.z=.8;}
 }else if(id==='ribbon'){
  ring(g,wine,contour(.177,.222,.017));tube(g,contour(.161,.207,.006),.0018,brass,72);
  styledBow(g,[0,.111,.010],.023,'#8f2b43','classic');
  for(const s of [-1,1])tube(g,[line(s*.008,.105,.013),line(s*.018,.093,.015),line(s*.012,.082,.014)],.0037,wine,12);
 }else if(id==='wood'){
  ring(g,wood,contour(.180,.229,.012));
  for(const scale of [1,1.035])tube(g,contour(.159*scale,.209*scale,.006),.0015,brass,72);
  for(const s of [-1,1])for(const y of [-.104,.104]){const leaf=mesh(new THREE.SphereGeometry(1,12,8),brass,g,[s*.078,y,.006]);leaf.scale.set(.007,.004,.002);leaf.rotation.z=s*y*7;}
 }else{
  ring(g,brass,contour(.166,.216,.010));tube(g,contour(.174,.224,.014),.0015,brass,72);
 }
 box(g,.114,.008,.052,base,[0,-.123,-.014],.003);
 box(g,.019,.018,.015,base,[0,-.111,-.012],.003);
 g.name=frameStyles.find(([key])=>key===id)[1];g.userData.frameStyle=id;return g;
}
