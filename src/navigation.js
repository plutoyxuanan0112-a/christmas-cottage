import {THREE,v} from './engine';
import {layout} from './layout';
const clamp=THREE.MathUtils.clamp;
export function createNavigation(){
 const home=()=>innerWidth<640?v(-1.95,2.24,7.30):v(-1.88,2.47,7.15);
 const homeYaw=()=>innerWidth<640?-.065:-.22;
 let roomPosition=home(),yaw=homeYaw(),pitch=-.19,yawNow=yaw,pitchNow=pitch,positionNow=roomPosition.clone();
 let focusYaw=0,focusPitch=0,focusZoom=1,fy=0,fp=0,fz=1,mode='room',moved=false,pinch=null;
 const pointers=new Map(),keys=new Set();
 const {tree,sofa,table,lamp,bookcase}=layout;
 const circles=[[tree.x,tree.z,1.36],[lamp.x,lamp.z,.48],[2.54,-1.10,.44]];
 const rectangles=[[sofa.x,sofa.z,1.89,.86,sofa.yaw],[table.x,table.z,1.62,1.40],[bookcase.x,bookcase.z,.52,.96],[1.16,-1.68,1.35,.68],[.79,7.81,2.99,.54]];
 const canWalk=(x,z)=>!circles.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r)&&!rectangles.some(([cx,cz,hx,hz,a=0])=>{const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return Math.abs(dx*c-dz*s)<hx&&Math.abs(dx*s+dz*c)<hz;});
 function translate(side,forward){const dx=Math.cos(yaw)*side-Math.sin(yaw)*forward,dz=-Math.sin(yaw)*side-Math.cos(yaw)*forward,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));for(let i=0;i<n;i++){const x=clamp(roomPosition.x+dx/n,-4.17,4.15),z=clamp(roomPosition.z+dz/n,-1.92,7.69);if(canWalk(x,z)){roomPosition.x=x;roomPosition.z=z;}else if(canWalk(x,roomPosition.z))roomPosition.x=x;else if(canWalk(roomPosition.x,z))roomPosition.z=z;}}
 function roomPose(){const direction=v(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));return {pos:roomPosition.clone(),look:roomPosition.clone().addScaledVector(direction,5),fov:innerWidth<640?68:58};}
 function enter(next){mode=next;focusYaw=focusPitch=fy=fp=0;focusZoom=fz=1;pointers.clear();keys.clear();pinch=null;}
 function down(e){pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});moved=false;if(pointers.size===2){const p=[...pointers.values()];pinch={distance:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};}}
 function move(e){const p=pointers.get(e.pointerId);if(!p)return false;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pointers.size>1){const q=[...pointers.values()],n={distance:Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),x:(q[0].x+q[1].x)/2,y:(q[0].y+q[1].y)/2};if(pinch){if(mode==='room'){translate(-(n.x-pinch.x)*.008,(n.distance-pinch.distance)*.013);roomPosition.y=clamp(roomPosition.y+(n.y-pinch.y)*.003,1.35,3.2);}else focusZoom=clamp(focusZoom*Math.max(.8,pinch.distance/Math.max(n.distance,10)),.72,1.45);}pinch=n;moved=true;return true;}
  if(Math.hypot(p.x-p.startX,p.y-p.startY)>7)moved=true;if(!moved)return false;
  if(mode==='room'){yaw+=dx*.005;pitch=clamp(pitch+dy*.003,-.62,.42);}else if(mode!=='book'){const span=mode==='tree'?.65:mode==='globe'?.5:.22;focusYaw=clamp(focusYaw-dx*.003,-span,span);focusPitch=clamp(focusPitch+dy*.0015,-.09,.09);}return true;
 }
 function up(e){const drag=moved;pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;return drag;}
 function wheel(delta){if(mode==='room')translate(0,-delta*.003);else if(mode!=='book')focusZoom=clamp(focusZoom+delta*.0008,.78,1.22);}
 function apply(camera,target,base,dt){const f=1-Math.exp(-dt*8);if(mode==='room'){positionNow.lerp(roomPosition,f);yawNow+=(yaw-yawNow)*f;pitchNow+=(pitch-pitchNow)*f;camera.position.copy(positionNow);target.copy(positionNow).add(v(-Math.sin(yawNow)*Math.cos(pitchNow),Math.sin(pitchNow),-Math.cos(yawNow)*Math.cos(pitchNow)).multiplyScalar(5));if(keys.has('w')||keys.has('ArrowUp'))translate(0,dt*1.35);if(keys.has('s')||keys.has('ArrowDown'))translate(0,-dt*1.35);if(keys.has('a')||keys.has('ArrowLeft'))translate(-dt*1.35,0);if(keys.has('d')||keys.has('ArrowRight'))translate(dt*1.35,0);}
  else{fy+=(focusYaw-fy)*f;fp+=(focusPitch-fp)*f;fz+=(focusZoom-fz)*f;const s=new THREE.Spherical().setFromVector3(base.pos.clone().sub(base.look));s.theta+=fy;s.phi=clamp(s.phi+fp,.08,Math.PI-.08);const desired=base.look.clone().add(v().setFromSpherical(s));desired.x=clamp(desired.x,-4.30,4.28);desired.z=clamp(desired.z,-1.90,7.70);desired.y=clamp(desired.y,.75,3.85);camera.position.lerp(desired,f);target.lerp(base.look,f);}
  const fov=mode==='room'||mode==='book'?base.fov:clamp(base.fov*fz,23,mode==='tv'?108:101);
  if(Math.abs(camera.fov-fov)>.03){camera.fov=fov;camera.updateProjectionMatrix();}
  camera.lookAt(target);
 }
 function reset(){roomPosition.copy(home());yaw=homeYaw();pitch=-.19;}
 function synchronize(camera,target){if(mode==='room'){positionNow.copy(camera.position);const dir=target.clone().sub(camera.position).normalize();yawNow=Math.atan2(-dir.x,-dir.z);pitchNow=Math.asin(clamp(dir.y,-1,1));}}
 window.addEventListener('keydown',e=>{if(mode!=='room'||document.querySelector('dialog[open]')||e.target.matches('input,textarea'))return;if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys.add(e.key);e.preventDefault();}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>{keys.clear();pointers.clear();});
 return {roomPose,enter,down,move,up,wheel,apply,reset,synchronize,step:direction=>{if(mode==='room')translate(direction==='left'?-.45:direction==='right'?.45:0,direction==='forward'?.5:direction==='back'?-.5:0);},state:()=>({position:roomPosition.toArray(),yaw,pitch,focusZoom})};
}
