import {THREE,v,mesh,box,cylinder,tube,material,gold,trim,pine,random} from './engine';
import {mergeStatic} from './decorations';
import {colorHex} from './color-system';
import {studioGlobeLandscape} from './studio-models';
import {photoWindow,photoFrameModel,normalizeFrame} from './globe-frame';
export const globeStyles={classic:{base:'#741e32',frame:'#c9aa72',landscape:'cottage'},ivory:{base:'#e8dcc3',frame:'#c9aa72',landscape:'cottage'},forest:{base:'#234836',frame:'#906e48',landscape:'forest'},frost:{base:'#9bb5c4',frame:'#cbd1ce',landscape:'snowman'},rose:{base:'#d4a5ad',frame:'#c9aa72',landscape:'forest'}};
export function snowglobeModel(initial={}){
 const root=new THREE.Group();let theme={style:'classic',frame:'wave',...initial},photoVisible=false,loadVersion=0;
 const baseMat=material('#741e32',.5).clone();cylinder(root,.215,.235,.072,baseMat,[0,.036,0],48);cylinder(root,.214,.214,.012,gold,[0,.081,0],48);cylinder(root,.237,.237,.01,gold,[0,.01,0],48);
 const landscape=new THREE.Group();root.add(landscape);const frame=new THREE.Group();root.add(frame);frame.position.set(...photoWindow.center);
 const photoCanvas=document.createElement('canvas');photoCanvas.width=600;photoCanvas.height=800;const px=photoCanvas.getContext('2d');px.fillStyle='#d1d3c4';px.fillRect(0,0,600,800);px.fillStyle='#708a7e';px.beginPath();px.moveTo(0,800);px.lineTo(180,300);px.lineTo(420,800);px.fill();px.fillStyle='#a0afa0';px.beginPath();px.moveTo(240,800);px.lineTo(480,180);px.lineTo(600,800);px.fill();px.fillStyle='#f4e7cc';px.beginPath();px.arc(150,150,42,0,Math.PI*2);px.fill();
 const photoTexture=new THREE.CanvasTexture(photoCanvas);photoTexture.colorSpace=THREE.SRGBColorSpace;
 const imageCanvas=document.createElement('canvas');[imageCanvas.width,imageCanvas.height]=photoWindow.pixels;
 const imageTexture=new THREE.CanvasTexture(imageCanvas);imageTexture.colorSpace=THREE.SRGBColorSpace;
 const image=mesh(new THREE.PlaneGeometry(photoWindow.width,photoWindow.height),new THREE.MeshBasicMaterial({map:photoTexture,toneMapped:false}),frame,[0,0,.007]);
 image.userData.dynamicMaterial=true;image.castShadow=false;image.receiveShadow=false;
 const rim=new THREE.Group();frame.add(rim);
 const glassMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide,
  vertexShader:'varying vec3 n;varying vec3 eye;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);n=normalize(normalMatrix*normal);eye=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 n;varying vec3 eye;void main(){vec3 normal=normalize(n);float rim=pow(1.0-clamp(dot(normal,normalize(eye)),0.0,1.0),3.0);vec2 p=(normal.xy-vec2(-.49,.69));float dx=dot(p,vec2(.77,.64));float dy=dot(p,vec2(-.64,.77));float glint=exp(-dx*dx*42.0-dy*dy*1450.0)*.55;gl_FragColor=vec4(mix(vec3(.71,.88,.90),vec3(1.0,.96,.86),clamp(glint*2.0,0.0,1.0)),clamp(.012+rim*.58+glint,0.0,.8));}'});
 const glass=mesh(new THREE.SphereGeometry(.235,48,32),glassMat,root,[0,.285,0]);glass.castShadow=false;glass.receiveShadow=false;glass.renderOrder=5;glass.name='雪全球单层玻璃';
 const disc=document.createElement('canvas');disc.width=disc.height=32;const sx=disc.getContext('2d'),sg=sx.createRadialGradient(16,16,0,16,16,16);sg.addColorStop(0,'#ffffff');sg.addColorStop(.5,'#ffffffee');sg.addColorStop(1,'#ffffff00');sx.fillStyle=sg;sx.fillRect(0,0,32,32);
 const points=[];for(let i=0;i<180;i++){const y=.115+random()*.38,r=Math.sqrt(Math.max(0,.225**2-(y-.285)**2))*.94,a=random()*Math.PI*2,q=Math.sqrt(random());points.push(Math.cos(a)*r*q,y,Math.sin(a)*r*q);}
 const snowG=new THREE.BufferGeometry();snowG.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const snow=new THREE.Points(snowG,new THREE.PointsMaterial({map:new THREE.CanvasTexture(disc),color:'#fff9e8',size:.009,transparent:true,opacity:.88,depthWrite:false}));root.add(snow);snow.renderOrder=4;
 const proxy=mesh(new THREE.SphereGeometry(.25,20,16),new THREE.MeshBasicMaterial({visible:false}),root,[0,.28,0]);proxy.castShadow=false;proxy.userData.tableObject='globe';let shake=0,elapsed=0;
function setTheme(patch={}){Object.assign(theme,patch);theme.frame=normalizeFrame(theme.frame);const preset=globeStyles[theme.style]||globeStyles.classic;baseMat.color.set(theme.baseColor?colorHex(theme.baseColor):preset.base);
  if(rim.userData.style!==theme.frame){rim.traverse(m=>{if(m.isMesh)m.geometry.dispose();});rim.clear();rim.add(photoFrameModel(theme.frame));rim.userData.style=theme.frame;}
  landscape.traverse(m=>{if(m.isMesh)m.geometry.dispose();});landscape.clear();
  studioGlobeLandscape(landscape,theme.landscape||preset.landscape);
  mergeStatic(landscape);
 }
 function showPhoto(active){photoVisible=active;image.material.map=active?imageTexture:photoTexture;image.material.needsUpdate=true;landscape.visible=true;snow.position.z=active?-.12:0;snow.scale.z=active?.18:1;}
 setTheme();async function loadPhoto(url){
  const version=++loadVersion,img=new Image();img.src=url;await img.decode();if(version!==loadVersion)return null;
  const w=img.naturalWidth,h=img.naturalHeight,ratio=3/4,sw=Math.min(w,h*ratio),sh=sw/ratio;
  const x=imageCanvas.getContext('2d');x.fillStyle='#f2e9da';x.fillRect(0,0,600,800);x.drawImage(img,(w-sw)/2,(h-sh)/2,sw,sh,0,0,600,800);
  imageTexture.needsUpdate=true;showPhoto(true);
  return imageCanvas.toDataURL('image/jpeg',.84);
 }
 return {root,proxy,setTheme,theme:()=>({...theme}),loadPhoto,clearPhoto:()=>{loadVersion++;showPhoto(false);},shake:()=>{shake=1;elapsed=0;},snowState:()=>({particle:snowG.attributes.position.array.slice(0,3),shake,photoVisible,landscapeVisible:landscape.visible,photoSize:photoVisible?[600,800]:null,framePosition:frame.position.toArray(),frameRotation:frame.rotation.toArray().slice(0,3),aperture:[photoWindow.width,photoWindow.height],frameStyle:theme.frame}),tick:dt=>{elapsed+=dt;shake=Math.max(0,shake-dt*.65);root.rotation.z=Math.sin(elapsed*12)*shake*.11;root.rotation.x=Math.sin(elapsed*10)*shake*.04;const a=snowG.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.035+(i%5)*.007+shake*.12),x=a.getX(i),z=a.getZ(i);if(y<.12){y=.43+(i%7)*.008;x=(random()-.5)*.15;z=(random()-.5)*.15;}const radius=Math.sqrt(Math.max(.0001,.219**2-(y-.285)**2));if(Math.hypot(x,z)>radius){const f=radius/Math.hypot(x,z)*.95;x*=f;z*=f;}a.setXYZ(i,x,y,z);}a.needsUpdate=true;}};
}
export function createSnowglobe(saved,onChange){const model=snowglobeModel(saved.globeTheme);let photo=typeof saved.photo==='string'?saved.photo:null;if(photo)model.loadPhoto(photo).then(data=>{if(data)photo=data;}).catch(()=>photo=null);return {...model,setTheme:patch=>{model.setTheme(patch);onChange();},loadPhoto:async url=>{const data=await model.loadPhoto(url);if(data){photo=data;onChange();}},clearPhoto:()=>{photo=null;model.clearPhoto();onChange();},serialize:()=>({photo,globeTheme:model.theme()})};}
