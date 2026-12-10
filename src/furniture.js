import {THREE,v,mesh,box,cylinder,tube,material} from './engine';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeStatic} from './decorations';
import {timber,upholstery,limestone} from './furniture-materials';

export const sofaStyles=[['cream','细条纹裙摆'],['cloud','奶油弧形绒面'],['forest','橄榄绿豆形'],['rose','奶油环抱双人'],['oak','橡木亚麻三人']];
export const tableStyles=[['walnut','橡木格纹圆桌'],['oval','胡桃木双层圆桌'],['round','格纹垂布茶几'],['trestle','奶油石材柱脚'],['brass','橡木竖纹鼓桌']];
const soft=(g,w,h,d,m,p,r=.09)=>mesh(new RoundedBoxGeometry(w,h,d,5,Math.min(r,w/2,h/2,d/2)),m,g,p);
const ball=(g,m,p,s)=>{const o=mesh(new THREE.SphereGeometry(1,32,24),m,g,p);o.scale.set(...s);return o;};
const line=(g,points,r,m)=>tube(g,points.map(p=>v(...p)),r,m,Math.max(32,points.length*10));
const signPow=(n,p)=>Math.sign(n)*Math.abs(n)**p;
function band(g,points,width,height,m){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>v(...p))),a=[],uv=[],indices=[],N=84,M=20;
 for(let i=0;i<=N;i++){
  const p=curve.getPoint(i/N),t=curve.getTangent(i/N),normal=v(-t.z,0,t.x).normalize();
  for(let j=0;j<=M;j++){const th=j/M*Math.PI*2,x=signPow(Math.cos(th),.75)*width/2,y=signPow(Math.sin(th),.75)*height/2;a.push(p.x+normal.x*x,p.y+y,p.z+normal.z*x);uv.push(i/N*3,j/M);}
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=i*(M+1)+j;indices.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(a,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();mesh(geo,m,g);
 for(const t of [0,1]){const p=curve.getPoint(t),end=ball(g,m,p.toArray(),[width/2,height/2,width/2]);end.name='软包扶手端面';}
}
function beanShape(w,d,indent=.08){
 const s=new THREE.Shape();s.moveTo(-w*.5,0);
 s.bezierCurveTo(-w*.52,-d*.39,-w*.32,-d*.50,0,-d*.50);
 s.bezierCurveTo(w*.33,-d*.50,w*.53,-d*.37,w*.5,0);
 s.bezierCurveTo(w*.5,d*.48,w*.33,d*.58,w*.18,d*.41);
 s.bezierCurveTo(w*.07,d*(.41-indent),-w*.06,d*(.41-indent),-w*.18,d*.43);
 s.bezierCurveTo(-w*.38,d*.59,-w*.5,d*.38,-w*.5,0);s.closePath();return s;
}
function planSlab(g,shape,depth,bevel,m,y){
 const geo=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.01,depth-2*bevel),bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:32});
 geo.rotateX(Math.PI/2);geo.translate(0,y+depth-bevel,0);return mesh(geo,m,g);
}
function seam(g,w,d,y,m){
 const p=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;p.push([signPow(Math.cos(a),.28)*w/2,y,signPow(Math.sin(a),.28)*d/2]);}line(g,p,.004,m);
}
function skirt(g,w,d,top,bottom,m){
 const N=160,V=10,pos=[],uv=[],ix=[];
 for(let i=0;i<=N;i++){
  const a=i/N*2*Math.PI,baseX=signPow(Math.cos(a),.12)*w/2,baseZ=signPow(Math.sin(a),.12)*d/2;
  for(let j=0;j<=V;j++){const f=j/V,fold=(Math.sin(i/N*2*Math.PI*38)*.019+.017)*f;pos.push(baseX+Math.cos(a)*fold,top+(bottom-top)*f+Math.sin(i*.76)*.010*f,baseZ+Math.sin(a)*fold);uv.push(i/N*6,1-f);}
 }
 for(let i=0;i<N;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j;ix.push(a,a+1,a+V+1,a+1,a+V+2,a+V+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,m,g);
}
export function sofaModel(style='cream'){
 const g=new THREE.Group(),oak=timber(),walnut=timber(true),cloth=upholstery(style==='cream'?'stripe':style==='forest'?'olive':style==='oak'?'linen':'boucle'),piping=material(style==='forest'?'#657044':'#d5caba',1);
 if(style==='cream'){
  soft(g,2.95,.33,1.11,cloth,[0,.40,0],.10);
  skirt(g,3.02,1.14,.40,.045,cloth);seam(g,3.025,1.15,.398,piping);
  soft(g,2.82,.67,.24,cloth,[0,.87,-.46],.12).rotation.x=-.1;
  for(const x of [-.88,0,.88]){
   const seat=soft(g,.855,.20,.86,cloth,[x,.64,.08],.08);
   const back=soft(g,.87,.68,.22,cloth,[x,.99,-.31],.10);back.rotation.x=-.13;
   const edge=new THREE.Group();edge.position.copy(seat.position);g.add(edge);seam(edge,.815,.82,.069,piping);
  }
  for(const x of [-1.41,1.41]){
   soft(g,.31,.43,1.03,cloth,[x,.63,.005],.15);
   const roll=cylinder(g,.169,.169,1.04,cloth,[x,.82,.015],40);roll.rotation.x=Math.PI/2;
   const curl=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*3.5,r=.129*(1-i/80);curl.push([x+Math.cos(a)*r,.82+Math.sin(a)*r,.544]);}line(g,curl,.004,piping);
  }
 }else if(style==='oak'){
  soft(g,3.03,.16,1.06,oak,[0,.32,0],.035);
  for(const x of [-1.44,1.44])for(const z of [-.43,.43])soft(g,.10,.73,.10,oak,[x,.37,z],.035);
  for(const x of [-1.46,1.46]){
   soft(g,.105,.10,1.12,oak,[x,.80,0],.047);
   for(const y of [.44,.57,.68])soft(g,.047,.042,.95,oak,[x,y,-.015],.016);
  }
  for(const y of [.46,.65,.85,1.04])soft(g,2.86,.052,.08,oak,[0,y,-.465],.018);
  for(const x of [-.88,0,.88]){
   soft(g,.855,.235,.94,cloth,[x,.53,.027],.09);
   soft(g,.855,.64,.22,cloth,[x,.93,-.34],.11).rotation.x=-.13;
  }
 }else{
  const w=style==='rose'?2.52:style==='forest'?2.97:3.10,d=style==='rose'?1.22:1.28;
  planSlab(g,beanShape(w-.16,d-.1,style==='rose'?0:.13),.16,.035,walnut,.065);
  planSlab(g,beanShape(w-.05,d-.04,style==='rose'?0:.16),.37,.11,cloth,.20);
  const points=style==='rose'?[[-1.10,.65,.34],[-1.04,.83,-.24],[-.66,.94,-.46],[0,.98,-.53],[.66,.94,-.46],[1.04,.83,-.24],[1.10,.65,.34]]:
   [[-w*.445,.70,.34],[-w*.465,.79,-.10],[-w*.35,.89,-.47],[0,.95,-.51],[w*.35,.89,-.47],[w*.465,.79,-.10],[w*.445,.70,.34]];
  band(g,points,style==='rose'?.30:.31,style==='forest'?.46:.52,cloth);
  const seat=planSlab(g,beanShape(w-.53,d-.30,style==='rose'?0:.18),.21,.085,cloth,.44);seat.position.z=.10;
  if(style==='cloud')for(const x of [-1.12,1.12])cylinder(g,.056,.066,.095,walnut,[x,.047,.26],24);
 }
 mergeStatic(g);g.name=sofaStyles.find(s=>s[0]===style)?.[1]||'沙发';g.userData.assetID={cream:'S01',cloud:'S02',forest:'S03',rose:'S04',oak:'S05'}[style];return g;
}
function flutes(g,r,h,y,m,count=48,cx=0){
 cylinder(g,r-.024,r-.024,h,m,[cx,y,0],64);
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2;cylinder(g,.033,.033,h,m,[cx+Math.cos(a)*(r-.029),y,Math.sin(a)*(r-.029)],10);}
}
function clothSurface(g,w,d,drop,m,runner=false){
 const N=runner?20:66,M=66,pos=[],uv=[],ix=[],halfX=w/2,halfZ=d/2;
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
  const u=i/N,vv=j/M,x0=(u-.5)*(w+(runner?0:drop*2)),z0=(vv-.5)*(d+drop*2);
  const ox=Math.max(0,Math.abs(x0)-halfX),oz=Math.max(0,Math.abs(z0)-halfZ),fall=Math.max(ox,oz),f=Math.min(1,fall/drop);
  const xx=Math.sign(x0)*Math.min(Math.abs(x0),halfX)+(runner?0:Math.sign(x0)*(.030+Math.sin(vv*62)*.022)*Math.min(1,ox/.04));
  const zz=Math.sign(z0)*Math.min(Math.abs(z0),halfZ)+Math.sign(z0)*(.030+Math.sin(u*48)*.022)*Math.min(1,oz/.04);
  pos.push(xx,.865-fall+Math.sin(u*54+vv*9)*.016*f,zz);uv.push(u*2,vv*3);
 }
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(geo,m,g);
}
export function tableModel(style='walnut'){
 const g=new THREE.Group(),oak=timber(),walnut=timber(true),stone=limestone();
 if(style==='walnut'){
  cylinder(g,1.055,1.055,.095,oak,[0,.8125,0],96);
  for(const x of [-.65,.65])for(const z of [-.62,.62])soft(g,.16,.77,.17,oak,[x,.387,z],.025);
  for(const z of [-.69,.69])soft(g,1.46,.17,.08,oak,[0,.72,z],.025);
  clothSurface(g,.47,2.04,.20,upholstery('plaid'),true);
  for(const z of [-1.028,1.028])for(let i=0;i<20;i++)line(g,[[-.223+i*.023,.67,z],[-.223+i*.023,.626,z]],.0025,material('#cab899',1));
 }else if(style==='oval'){
  cylinder(g,1.04,1.04,.078,walnut,[0,.821,0],96);
  cylinder(g,.98,.98,.061,walnut,[0,.135,0],96);
  const lip=mesh(new THREE.TorusGeometry(1.017,.017,10,96),walnut,g,[0,.854,0]);lip.rotation.x=Math.PI/2;
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2,leg=soft(g,.43,.77,.10,walnut,[Math.sin(a)*.72,.385,Math.cos(a)*.72],.012);leg.rotation.y=a+Math.PI/2;}
 }else if(style==='round'){
  soft(g,2.08,.09,1.27,oak,[0,.815,0],.038);
  for(const x of [-.86,.86])for(const z of [-.46,.46])soft(g,.095,.78,.095,oak,[x,.39,z],.025);
  clothSurface(g,2.08,1.27,.34,upholstery('gingham'));
 }else if(style==='trestle'){
  const shape=beanShape(2.43,1.29,.10);planSlab(g,shape,.083,.028,stone,.777);
  for(const x of [-.69,.69])flutes(g,.27,.765,.383,stone,32,x);
 }else{
  cylinder(g,1.08,1.08,.088,oak,[0,.816,0],96);flutes(g,.71,.69,.416,oak,72);
  cylinder(g,.66,.66,.115,walnut,[0,.0575,0],72);
 }
 mergeStatic(g);g.name=tableStyles.find(s=>s[0]===style)?.[1]||'桌子';g.userData.assetID={walnut:'T01',oval:'T02',round:'T03',trestle:'T04',brass:'T05'}[style];return g;
}
