import {THREE,v} from './engine';
import {layout} from './layout';

export function editPose(view,{table,wreath,aspect,phone}){
 const {tree,sofa,table:desk,rug,lamp,chandelier}=layout;
 let look,pos,width,height;
 switch(view){
  case 'tree': look=v(tree.x,1.67,tree.z+.23);pos=v(tree.x-.28,2.26,tree.z+4.10);width=3.12;height=4.34;break;
  case 'sofa': look=v(sofa.x,.77,sofa.z).addScaledVector(v(Math.sin(sofa.yaw),0,Math.cos(sofa.yaw)),.14);pos=v(sofa.x,2.24,sofa.z).add(v(.1,0,3.04).applyAxisAngle(v(0,1,0),sofa.yaw));width=4.40;height=2.33;break;
  case 'tv':look=v(.79,1.99,7.89);pos=phone?v(.73,2.41,2.72):v(.64,1.97,2.93);width=5.85;height=4.10;break;
  case 'table': look=v(desk.x,.51,desk.z+.12);pos=v(desk.x-.70,2.36,desk.z+2.48);width=3.29;height=2.48;break;
  case 'rug': look=v(rug.x,.06,rug.z+.39);pos=v(rug.x-.53,3.67,rug.z+4.45);width=5.45;height=3.35;break;
  case 'globe':
   look=table.point('globe');pos=look.clone().add(v(.10,.24,1.28));width=1.12;height=.90;break;
  case 'wreath':
   look=wreath.point();pos=look.clone().add(v(.06,.12,1.99));width=1.59;height=1.47;break;
  case 'lighting':look=v(lamp.x-.15,1.13,lamp.z);pos=v(lamp.x-.82,1.48,lamp.z+2.78);width=1.38;height=2.65;break;
  case 'ceiling':look=v(chandelier.x,3.37,chandelier.z);pos=v(chandelier.x-.30,2.17,chandelier.z+2.54);width=2.02;height=1.74;break;
  case 'floor':look=v(-.67,.05,2.95);pos=v(-1.75,3.57,6.55);width=4.62;height=3.05;break;
  case 'curtain':look=v(4.08,1.91,4.52);pos=v(-.25,2.02,4.89);width=4.15;height=3.94;break;
  case 'book':return {pos:phone?v(1.42,2.40,1.78):v(1.14,2.40,1.78),look:phone?v(1.42,1.51,-.025):v(1.14,1.51,-.025),fov:phone?33:37};
  default:return null;
 }
 const distance=pos.distanceTo(look),extent=Math.max(height,width/Math.max(.42,aspect));
 const fov=THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2*Math.atan(extent*.57/distance)),28,view==='tv'?104:88);
 return {pos,look,fov};
}
