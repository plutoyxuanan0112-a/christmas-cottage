import {THREE,v,material,mesh,box,cylinder,tube,bow,gold,burgundy,texture} from './engine';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const colors=[['wine','酒红','#741e32'],['cream','奶油白','#eedec0'],['pine','松绿','#234836'],['gold','香槟金','#c9aa72'],['blue','雾蓝','#9db6c1'],['pink','浅粉','#d8acae']];
export const silk=Object.fromEntries(colors.map(([key,,color])=>[key,new THREE.MeshPhysicalMaterial({color,roughness:.72,sheen:1,sheenColor:color,sheenRoughness:.35})]));
export function mergeStatic(root){
 root.updateMatrixWorld(true);const groups=new Map(),inv=root.matrixWorld.clone().invert();
 root.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.visible){if(!groups.has(m.material))groups.set(m.material,[]);groups.get(m.material).push(m);}});
 for(const [mat,parts] of groups){if(parts.length<2)continue;const geos=parts.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(inv.clone().multiply(m.matrixWorld));return g;});const geo=mergeGeometries(geos);if(geo){parts.forEach(m=>{m.parent.remove(m);m.geometry.dispose();});mesh(geo,mat,root);}geos.forEach(g=>g.dispose());}
 return root;
}
export function starGeometry(r=.09){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,rad=i%2?r*.45:r;i?s.lineTo(Math.sin(a)*rad,Math.cos(a)*rad):s.moveTo(0,r);}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});}
export function snowflakeGeometry(r=.1){
 const geos=[];function line(a,b){const d=b.clone().sub(a);const g=new THREE.CylinderGeometry(.0035,.0035,d.length(),5);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());geos.push(g);}
 for(let i=0;i<6;i++){const a=i*Math.PI/3,dir=v(Math.sin(a),Math.cos(a),0),side=v(dir.y,-dir.x,0);line(v(),dir.clone().multiplyScalar(r));for(const s of [-1,1])for(const f of [.5,.75]){const p=dir.clone().multiplyScalar(r*f);line(p,p.clone().add(dir.clone().multiplyScalar(-r*.16)).add(side.clone().multiplyScalar(r*.18*s)));}}
 const merged=mergeGeometries(geos);geos.forEach(g=>g.dispose());return merged;
}
export function ornamentGeometries(){
 const candy=[];for(let i=0;i<=24;i++){const t=i/24;const a=t*Math.PI;candy.push(v(.035*Math.cos(a),.055+.035*Math.sin(a),0));}candy.push(v(-.035,-.09,0));
 const ginger=new THREE.Shape();ginger.moveTo(-.02,.055);ginger.bezierCurveTo(-.09,.16,.09,.16,.02,.055);ginger.lineTo(.085,.03);ginger.quadraticCurveTo(.115,-.005,.073,-.017);ginger.lineTo(.035,.006);ginger.lineTo(.065,-.08);ginger.quadraticCurveTo(.055,-.12,.023,-.098);ginger.lineTo(0,-.048);ginger.lineTo(-.023,-.098);ginger.quadraticCurveTo(-.055,-.12,-.065,-.08);ginger.lineTo(-.035,.006);ginger.lineTo(-.073,-.017);ginger.quadraticCurveTo(-.115,-.005,-.085,.03);ginger.closePath();
 const bell=new THREE.LatheGeometry([new THREE.Vector2(.06,-.055),new THREE.Vector2(.05,-.045),new THREE.Vector2(.036,.01),new THREE.Vector2(.025,.05),new THREE.Vector2(0,.06)],20);
 const heart=new THREE.Shape();heart.moveTo(0,-.10);heart.bezierCurveTo(-.13,-.02,-.12,.10,-.052,.095);heart.bezierCurveTo(-.025,.095,0,.07,0,.053);heart.bezierCurveTo(.045,.12,.13,.10,.10,.018);heart.bezierCurveTo(.075,-.033,.02,-.075,0,-.10);heart.closePath();
 return {star:starGeometry(.105),heart:new THREE.ExtrudeGeometry(heart,{depth:.025,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2}),icicle:new THREE.CylinderGeometry(.025,0,.20,12).translate(0,-.035,0),red:new THREE.SphereGeometry(.078,18,12),pearl:new THREE.SphereGeometry(.078,18,12),gold:new THREE.SphereGeometry(.078,18,12),bell,candy:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(candy),36,.012,8,false),ginger:new THREE.ExtrudeGeometry(ginger,{depth:.018,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:1}),snowflake:snowflakeGeometry(.105),pinecone:new THREE.SphereGeometry(.052,10,9).scale(1,1.6,1)};
}
export function candyTexture(){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#f5e6cd';x.fillRect(0,0,256,64);x.fillStyle='#8d2636';for(let i=-64;i<320;i+=38){x.beginPath();x.moveTo(i,0);x.lineTo(i+18,0);x.lineTo(i+50,64);x.lineTo(i+32,64);x.fill();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,1);return t;}
export function gingerTexture(geometry){const uv=geometry.attributes.uv,p=geometry.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+.13)/.26,(p.getY(i)+.13)/.26);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#b27b46';x.fillRect(0,0,256,256);x.strokeStyle='#f2dfbd';x.fillStyle='#f2dfbd';x.lineWidth=4;for(const [cx,cy] of [[117,42],[139,42]]){x.beginPath();x.arc(cx,cy,3,0,Math.PI*2);x.fill();}x.beginPath();x.arc(128,52,12,0,Math.PI);x.stroke();for(const cy of [104,128,152]){x.fillStyle=cy===128?'#416346':'#822b36';x.beginPath();x.arc(128,cy,5,0,Math.PI*2);x.fill();}for(const sign of [-1,1]){x.beginPath();x.moveTo(128+sign*40,82);x.quadraticCurveTo(128+sign*97,103,128+sign*75,113);x.stroke();x.beginPath();x.moveTo(128+sign*25,143);x.lineTo(128+sign*46,196);x.quadraticCurveTo(128+sign*54,221,128+sign*23,206);x.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
export function pineconeTexture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6e4f32';x.fillRect(0,0,256,256);x.lineWidth=3;for(let row=0;row<12;row++)for(let col=0;col<8;col++){const cx=col*32+(row%2)*16,cy=row*22;x.strokeStyle='#ac8758';x.beginPath();x.moveTo(cx-14,cy);x.quadraticCurveTo(cx,cy+24,cx+14,cy);x.stroke();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
export function wrappingTexture(color,pattern="forest"){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,512,512);x.strokeStyle='#ecddbc';x.fillStyle='#ecddbc';x.lineWidth=2;
 if(pattern==='plaid'){for(let a=0;a<512;a+=64){x.globalAlpha=.35;x.fillRect(a,0,20,512);x.fillRect(0,a,512,20);}x.globalAlpha=1;}
 if(pattern==='chevron'){for(let y=-50;y<570;y+=55){x.beginPath();for(let a=0;a<600;a+=32)x.lineTo(a,y+(a/32%2)*20);x.lineWidth=5;x.stroke();}}
 if(pattern==='stars'){for(let a=0;a<512;a+=80)for(let y=0;y<512;y+=80){x.beginPath();for(let i=0;i<10;i++){const angle=i*Math.PI/5,r=i%2?4:11;x.lineTo(a+30+Math.sin(angle)*r,y+30+Math.cos(angle)*r);}x.closePath();x.fill();}}
 if(pattern==='stripe'){for(let a=-512;a<1024;a+=70){x.beginPath();x.moveTo(a,0);x.lineTo(a+16,0);x.lineTo(a+528,512);x.lineTo(a+512,512);x.fill();}}else if(['forest','snow','dots'].includes(pattern))for(let i=0;i<5;i++)for(let j=0;j<5;j++){const cx=i*103+25+(j%2)*36,cy=j*103+25;x.save();x.translate(cx,cy);if(pattern==='dots'){x.beginPath();x.arc(0,0,4,0,Math.PI*2);x.fill();}else if((i+j)%2||pattern==='snow'){for(let k=0;k<6;k++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-10);x.moveTo(0,-6);x.lineTo(-3,-8);x.moveTo(0,-6);x.lineTo(3,-8);x.stroke();}}else{x.beginPath();x.moveTo(0,-12);x.lineTo(10,10);x.lineTo(-10,10);x.closePath();x.fill();}x.restore();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export function fabricMaterial(color){const m=material(color,1).clone();m.bumpMap=texture('cloth');m.bumpScale=.025;return m;}
export function styledBow(parent,pos,size,color='wine',style='classic'){
 if(/^#[0-9a-f]{6}$/i.test(color)&&!silk[color])silk[color]=new THREE.MeshPhysicalMaterial({color,roughness:.72,sheen:1,sheenColor:color,sheenRoughness:.35});const g=bow(parent,pos,size,silk[color]||burgundy);
 const tails=g.children.filter(m=>m.isMesh&&m.geometry.parameters?.height===1.5);if(style==='long')tails.forEach(m=>{m.scale.y=1.6;m.position.y-=.35;});
 if(style==='double'){const b=bow(g,[0,.13,-.07],.7,silk[color]||burgundy);b.children.filter(m=>m.geometry.parameters?.height===1.5).forEach(m=>m.visible=false);}
 if(style==='slim')g.scale.x*=.5;
 if(style==='rosette'){tails.forEach(m=>m.visible=false);for(let i=1;i<4;i++){const b=bow(g,[0,0,-.03*i],1,silk[color]||burgundy);b.rotation.z=i*Math.PI/4;b.children.filter(m=>m.geometry.parameters?.height===1.5).forEach(m=>m.visible=false);}}
 if(style==='fan'){for(const s of [-1,1]){const b=bow(g,[s*.35,.22,-.07],.65,silk[color]||burgundy);b.rotation.z=-s*.55;}g.scale.y*=.8;}
 if(style==='cascade'){tails.forEach((m,i)=>{m.scale.y=2.6-i*.55;m.position.y-=.7;});g.scale.x*=.78;}
 if(style==='loop'){g.children.forEach((m,i)=>{if(i===1)m.visible=false;});g.rotation.z=.45;tails.forEach(m=>m.scale.y=1.7);}
 return g;
}
