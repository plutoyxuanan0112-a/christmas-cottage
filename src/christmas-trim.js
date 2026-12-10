import {THREE,v,mesh,box,cylinder,tube,material,bow} from './engine';
import {mergeStatic} from './decorations';

const greens=['#244232','#3d5638','#57704a'].map(c=>material(c,.89));
const snow=material('#deded1',.96),berry=material('#90283a',.52),branch=material('#57422d',.95);
const glow=new THREE.MeshBasicMaterial({color:'#ffd28a',toneMapped:false});
const cream=material('#efdbb8',.6),amber=material('#a86a3b',.45,.16);
const leafGeo=new THREE.SphereGeometry(1,7,5),lightGeo=new THREE.SphereGeometry(.017,8,6);
export function greenery(g,points,{frost=false,lights=true,count=100,size=1}={}){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
 tube(g,points.map(p=>v(...p)),.013*size,branch,Math.max(24,count/2|0));
 for(let i=0;i<count;i++){
  const p=curve.getPoint(i/(count-1)),a=i*2.39996,r=.056+(.061*(i%7)/7),leaf=mesh(leafGeo.clone(),greens[i%3],g,[p.x+Math.sin(a)*r*size,p.y+Math.cos(a)*r*size,p.z+.036*size]);
  leaf.rotation.set(.35,.45*Math.sin(a),a);leaf.scale.set(.026*size,(.061+(i%5)*.014)*size,.014*size);
  if(frost&&i%3===0){const f=mesh(leafGeo.clone(),snow,g,[leaf.position.x,leaf.position.y+.018*size,leaf.position.z+.012]);f.rotation.copy(leaf.rotation);f.scale.copy(leaf.scale).multiplyScalar(.67);}
  if(i%11===0)for(let j=0;j<3;j++)mesh(new THREE.SphereGeometry(.019*size,7,5),berry,g,[p.x+(j-1)*.03*size,p.y+.04+(j%2)*.025,p.z+.097*size]);
  if(lights&&i%4===0)mesh(lightGeo.clone(),glow,g,[p.x,p.y+Math.sin(i)*.045*size,p.z+.116*size]);
 }
}
let haloMap;
export function stringLights(g,points,count,r=.024){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>v(...p)));tube(g,points.map(p=>v(...p)),.006,branch,count*3);
 if(!haloMap){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),a=ctx.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#ffe4a9bb');a.addColorStop(.32,'#ffbd5655');a.addColorStop(1,'#ff9b2000');ctx.fillStyle=a;ctx.fillRect(0,0,64,64);haloMap=new THREE.CanvasTexture(c);haloMap.colorSpace=THREE.SRGBColorSpace;}
 const pos=[];
 for(let i=0;i<count;i++){
  const p=curve.getPoint(i/(count-1)),y=p.y-r*.64,z=p.z+.013;
  const m=mesh(lightGeo.clone(),glow,g,[p.x,y,z]);m.scale.set(r/.017,r/.017*1.25,r/.017);m.castShadow=false;m.receiveShadow=false;pos.push(p.x,y,z);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.add(new THREE.Points(geo,new THREE.PointsMaterial({map:haloMap,size:r*8,opacity:.87,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})));
}
export function pillar(g,x,y,z,h,r=.07){
 cylinder(g,r,r*1.03,h,cream,[x,y+h/2,z],16);
 cylinder(g,r*1.2,r*1.2,.022,amber,[x,y+.012,z],16);
 const flame=mesh(leafGeo.clone(),glow,g,[x,y+h+.032,z]);flame.scale.set(.015,.041,.015);flame.castShadow=false;
}
export function potted(g,x,y,z,s=1,trail=false){
 cylinder(g,.102*s,.079*s,.16*s,amber,[x,y+.08*s,z],18);
 cylinder(g,.093*s,.093*s,.014*s,branch,[x,y+.16*s,z],18);
 for(let i=0;i<7;i++){
  const a=i*2.399,r=(.13+(i%3)*.034)*s,tip=[x+Math.cos(a)*r,y+(.30+(i%3)*.063)*s,z+Math.sin(a)*r];
  greenery(g,[[x,y+.16*s,z],[(tip[0]+x)/2,tip[1]-.06*s,(tip[2]+z)/2],tip],{count:7,lights:false,size:s*.72});
 }
 if(trail)for(const dir of [-1,1])greenery(g,[[x,y+.23*s,z],[x+.15*dir*s,y+.13*s,z+.18*s],[x+.26*dir*s,y-.32*s,z+.26*s],[x+.38*dir*s,y-.57*s,z+.22*s]],{count:22,lights:false,size:.67*s});
}
export function addTVTrim(root){
 const g=new THREE.Group();root.add(g);
 const red=material('#742735',.61),linen=material('#ddd0b4',.88),ink=material('#4d5443',.75);
 const stem=(a,b,r=.007)=>tube(g,[v(...a),v(...b)],r,branch,6);
 function books(x,y,z,n,s=1){
  for(let i=0;i<n;i++){const w=(.19+(i%3)*.032)*s;box(g,w,.041*s,.153*s,[red,ink,amber,linen][i%4],[x+.023*Math.sin(i),y+i*.043*s+.023*s,z],.004);box(g,w-.041*s,.022*s,.005,linen,[x+.023*Math.sin(i),y+i*.043*s+.023*s,z+.077*s],0);}
 }
 function house(x,y,z,s){
  box(g,.21*s,.24*s,.12*s,linen,[x,y+.12*s,z],.008);
  for(const sign of [-1,1]){const roof=box(g,.167*s,.034*s,.163*s,red,[x+sign*.055*s,y+.269*s,z],.004);roof.rotation.z=-sign*.65;}
  for(const dx of [-.052,.052])for(const h of [.073,.156])box(g,.043*s,.054*s,.008,glow,[x+dx*s,y+h*s,z+.063*s],.003);
 }
 box(g,5.16,.056,.29,amber,[.06,3.72,.171],.009);
 greenery(g,[[-2.37,3.70,.26],[-1.62,3.72,.27],[-.95,3.72,.29],[-.32,3.71,.29],[.28,3.74,.27],[.81,3.74,.29],[1.43,3.72,.28],[2.15,3.72,.27]],{frost:true,count:116,size:.80,lights:false});
 potted(g,2.52,3.14,.38,1.34,true);
 for(const dx of [-.11,.11])stem([2.51,4.11,.33],[2.52+dx,3.25,.43],.011);
 potted(g,-2.79,.02,.76,2.85);potted(g,1.60,.736,.49,1.10);
 for(const [x,h,r] of [[-2.17,.16,.077],[-1.94,.21,.055],[-.92,.10,.060],[.96,.11,.059],[2.10,.22,.072],[2.36,.13,.075]])pillar(g,x,.736,.61,h,r);
 house(-1.48,.736,.38,.87);house(-1.19,.736,.38,.56);house(1.97,.736,.37,.72);
 books(-.54,.736,.41,3,1.32);books(1.17,.736,.41,2,1.03);books(-.26,.20,.688,3,1.25);
 for(let i=0;i<5;i++){const b=box(g,.048,.15-i%3*.016,.104,[red,ink,linen][i%3],[.07+i*.058,.273,.69],.004);b.rotation.z=(i-2)*.043;}
 const ribbon=material('#d2ae71',.61);
 for(const [x,y,z,s] of [[.41,.736,.57,.87],[.65,.736,.43,.62],[-.27,.40,.69,.58]]){
  box(g,.235*s,.157*s,.185*s,red,[x,y+.079*s,z],.012);
  box(g,.039*s,.160*s,.191*s,ribbon,[x,y+.08*s,z],.004);
  box(g,.240*s,.160*s,.027*s,ribbon,[x,y+.08*s,z],.004);
  bow(g,[x,y+.164*s,z+.015],.035*s,ribbon);
 }
 for(let i=0;i<5;i++){const x=2.50+(i%2)*.18,y=1.62+i*.175;const card=box(g,.122,.157,.014,linen,[x,y,.116],.002);card.rotation.z=.10*Math.sin(i*4);const face=box(g,.085,.098,.006,i%2?red:ink,[x,y+.015,.125],.001);face.rotation.z=card.rotation.z;}
 stringLights(g,[[-2.87,.72,.38],[-2.72,1.70,.25],[-2.80,2.75,.28],[-2.68,3.79,.27],[-2.48,3.92,.28],[-1.70,3.66,.34],[-.84,3.63,.34],[0,3.65,.35],[.82,3.61,.37],[1.56,3.66,.36],[2.36,3.78,.31],[2.62,3.57,.28],[2.77,2.59,.27],[2.65,1.66,.26],[2.80,.79,.35]],55,.024);
 for(const [x,y,int] of [[-2.23,1.12,1.20],[2.09,1.10,1.28],[-1.67,3.77,.89],[1.55,3.77,.83]]){const light=new THREE.PointLight('#ffb46c',int,1.59,2);light.position.set(x,y,.51);root.add(light);}
 mergeStatic(g);g.traverse(o=>{if(o.isMesh&&o.material===glow){o.castShadow=false;o.receiveShadow=false;}});
}
export function addShelfTrim(root,spring){
 const g=new THREE.Group();root.add(g);
 greenery(g,[[-.72,spring-.18,.31],[-.65,spring+.18,.31],[-.47,spring+.50,.31],[0,spring+.77,.31],[.47,spring+.50,.31],[.65,spring+.18,.31],[.72,spring-.18,.31]],{count:83,frost:true,size:.76});
 bow(g,[0,spring+.66,.414],.122,berry);
 potted(g,.53,1.12,.08,.56);
 mergeStatic(g);
}
