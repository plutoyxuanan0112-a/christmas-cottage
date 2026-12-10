import {THREE} from './engine';
export function softwareQuality(){
 const cache=new WeakMap(),pairs=[];
 function convert(mat){if(!mat?.isMeshStandardMaterial)return mat;if(cache.has(mat))return cache.get(mat);const m=new THREE.MeshLambertMaterial({color:mat.color,map:mat.map,vertexColors:mat.vertexColors,side:mat.side,transparent:mat.transparent,opacity:mat.opacity,visible:mat.visible,depthWrite:mat.depthWrite,emissive:mat.emissive,emissiveIntensity:mat.emissiveIntensity});cache.set(mat,m);pairs.push([mat,m]);return m;}
 return {apply:scene=>scene.traverse(o=>{if(o.isMesh&&!o.userData.dynamicMaterial)o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);}),tick:()=>pairs.forEach(([from,to])=>{if(to.map!==from.map){to.map=from.map;to.needsUpdate=true;}to.color.copy(from.color);to.emissive.copy(from.emissive);to.emissiveIntensity=from.emissiveIntensity;})};
}
