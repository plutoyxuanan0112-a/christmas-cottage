import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export const v = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const materialCache=new Map();
export function material(color,roughness=.7,metalness=0){const key=color+':'+roughness+':'+metalness;if(!materialCache.has(key))materialCache.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness}));return materialCache.get(key);}
export function mesh(geo,mat,parent,pos=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function box(parent,w,h,d,mat,pos,r=.02){return mesh(r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2)):new THREE.BoxGeometry(w,h,d),mat,parent,pos);}
export function tube(parent,points,r,mat,segments=30){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),segments,r,5,false),mat,parent);}
export function cylinder(parent,r1,r2,h,mat,pos,segments=24){return mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat,parent,pos);}
export function rod(parent,a,b,r,mat){const m=cylinder(parent,r*.6,r,a.distanceTo(b),mat,a.clone().add(b).multiplyScalar(.5).toArray(),3);m.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());return m;}
let shadowMaterial;
export function contactShadow(parent,w,d,pos){if(!shadowMaterial){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(52,34,22,.42)');g.addColorStop(.42,'rgba(52,34,22,.23)');g.addColorStop(1,'rgba(52,34,22,0)');x.fillStyle=g;x.fillRect(0,0,64,64);shadowMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});}const m=mesh(new THREE.PlaneGeometry(w,d),shadowMaterial,parent,pos);m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=false;return m;}
let seed=29371;
export function random(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
export function texture(kind){const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle=kind==='wood'?'#b49268':'#dfcfb3';ctx.fillRect(0,0,512,512);for(let i=0;i<900;i++){ctx.globalAlpha=.02+random()*.045;ctx.strokeStyle=random()>.5?'#614429':'#ffedce';ctx.beginPath();if(kind==='wood'){const y=random()*512;ctx.moveTo(0,y);ctx.bezierCurveTo(170,y+random()*5,320,y-random()*5,512,y);}else{const x=random()*512,y=random()*512;ctx.moveTo(x,y);ctx.lineTo(x+random()*4,y+random()*4);}ctx.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
export const cream=material('#e3d2b8',.82),trim=material('#eedfc6',.7),wood=material('#ad7e51',.48),darkwood=material('#664631',.55),gold=material('#c5a266',.28,.72),burgundy=new THREE.MeshPhysicalMaterial({color:'#661d30',roughness:.86,sheen:1,sheenColor:'#a95e66',sheenRoughness:.55}),pine=material('#193d2c',.88);
wood.map=texture('wood');
export function bow(parent,pos,scale=.15,mat=burgundy){const g=new THREE.Group();parent.add(g);g.position.set(...pos);g.scale.setScalar(scale);for(const s of [-1,1]){const shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(s*.5,.5,s*1.6,.8,s*1.7,.35);shape.bezierCurveTo(s*1.8,-.5,s*.9,-.65,0,-.06);const loop=mesh(new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.06,bevelThickness:.06,curveSegments:12}),mat,g);loop.rotation.y=s*.15;const tail=box(g,.46,1.5,.07,mat,[s*.5,-.88,0],.025);tail.rotation.z=s*-.3;}box(g,.42,.36,.32,mat,[0,0,.13],.08);return g;}
