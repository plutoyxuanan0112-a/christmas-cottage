import {THREE,box,bow,cylinder,material,mesh,trim,tube,v} from './engine';
import {mergeStatic} from './decorations';
import {timber,upholstery} from './furniture-materials';
import {curtainStyles} from './room-finishes';
import {addTVTrim,stringLights} from './christmas-trim';
import TV_VIDEO_URL from './assets/cottage-tv.mp4?inline';

export const windowSpec={center:4.52,width:3.54,bottom:.055,top:3.76,wall:4.5};
const basic=(color)=>new THREE.MeshBasicMaterial({color,fog:false,toneMapped:false});
function group(parent,x=0,y=0,z=0,yaw=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;}
function hit(parent,name,w,h,d,x,y,z){const o=box(parent,w,h,d,new THREE.MeshBasicMaterial({visible:false}),[x,y,z],0);o.castShadow=false;o.userData.explore=name;return o;}
function glowMap(){const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(16,16,1,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.32,'#fffd');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);}
function snowyStreet(parent){
 const street=group(parent,0,-.30,-.32);
 let seed=367;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const sky=new THREE.ShaderMaterial({vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;void main(){vec3 c=mix(vec3(.50,.62,.74),vec3(.105,.19,.32),smoothstep(.36,.68,p.y));gl_FragColor=vec4(c,1.);}`});
 const bg=mesh(new THREE.PlaneGeometry(61,27),sky,street,[0,2,-27]);bg.castShadow=false;
 const snow=basic('#adbed3'),shade=basic('#8da5bf'),road=basic('#536a83'),line=basic('#788ca2'),trunk=basic('#374559'),gold=basic('#ffc581'),iron=basic('#334355');
 const b=(w,h,d,m,x,y,z)=>box(street,w,h,d,m,[x,y,z],0);
 b(53,.16,35,snow,0,-.12,-14);
 b(45,.03,3.6,road,0,-.026,-5.1);
 for(const z of [-2.91,-7.30]){
  b(44,.10,.68,shade,0,.018,z);
  b(44,.066,.45,snow,0,.065,z);
 }
 for(let i=-16;i<=16;i++){b(.68,.004,.033,line,i*1.52,-.007,-5.15);b(.88+rand()*.52,.015,.055+rand()*.21,shade,i*1.4,.004,-3.47-rand()*.23);}
 const siding=['#6a839f','#738da9','#4f6986','#8697ac'].map(basic);
 const roof=basic('#425873'),warm=[basic('#f3b875'),basic('#ffe0a3')];
 for(let i=-4;i<=4;i++){
  const x=i*3.7+.54,z=-9-rand()*2.8,w=2.55+rand()*.58,h=1.65+rand()*.85,d=2.4;
  b(w,h,d,siding[(i+8)%4],x,h/2,z);
  const end=new THREE.Shape().moveTo(-w/2,0).lineTo(w/2,0).lineTo(0,1.0).closePath();
  mesh(new THREE.ExtrudeGeometry(end,{steps:1,depth:d,bevelEnabled:false}),siding[(i+8)%4],street,[x,h,z-d/2]);
  for(const s of [-1,1]){
   const angle=-s*Math.atan2(1,w/2),length=Math.hypot(w/2,1)+.16;
   b(length,.14,d+.24,roof,x+s*w/4,h+.50,z).rotation.z=angle;
   b(length,.10,d+.27,snow,x+s*w/4,h+.61,z).rotation.z=angle;
   for(const y of [.69,h-.40]){
    b(.49,.55,.043,roof,x+s*w*.265,y,z+d/2+.018);
    b(.38,.44,.044,warm[(i+9)%2],x+s*w*.265,y,z+d/2+.043);
    b(.023,.45,.022,roof,x+s*w*.265,y,z+d/2+.069);
    b(.39,.022,.023,roof,x+s*w*.265,y,z+d/2+.069);
   }
  }
  b(.44,.94,.045,roof,x,.47,z+d/2+.03);
  b(.28,.57,.047,warm[0],x,.59,z+d/2+.056);
 }
 function branch(a,b,r){const p=v(...a),q=v(...b),o=cylinder(street,r*.64,r,p.distanceTo(q),trunk,p.clone().lerp(q,.5).toArray(),6);o.quaternion.setFromUnitVectors(v(0,1,0),q.sub(p).normalize());}
 for(const [x,z,h] of [[-1.91,-2.53,4.3],[3.40,-3.04,4.0],[-7,-7.6,4.6],[7.8,-8.1,4.2]]){
  branch([x,0,z],[x+.24,h,z-.16],.105);
  for(let i=0;i<6;i++){const s=i%2?1:-1,y=h*(.42+i*.077),xx=x+s*(.63+rand()*.65),yy=y+.55+rand()*.62;
   branch([x+.24*y/h,y,z],[xx,yy,z-.32],.043-i*.003);
   branch([xx,yy,z-.32],[xx+s*.36,yy+.50,z-.21],.017);
  }
 }
 for(let i=0;i<36;i++){
  const s=mesh(new THREE.SphereGeometry(1,9,5),i%4?snow:shade,street,[(rand()-.5)*27,.045,-2.6+rand()*.28]);
  s.scale.set(.19+rand()*.45,.05+rand()*.06,.15+rand()*.10);
 }
 const map=glowMap();
 for(const [x,z] of [[-2.05,-3.05],[2.55,-7.35],[7,-3.02],[-7.4,-7.36]]){
  cylinder(street,.025,.05,1.86,iron,[x,.93,z],7);
  b(.145,.23,.145,gold,x,1.98,z);b(.20,.052,.20,iron,x,1.86,z);
  cylinder(street,.022,.155,.09,iron,[x,2.14,z],4);
  const sm=new THREE.SpriteMaterial({map,color:'#ffc57d',opacity:.34,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const glow=new THREE.Sprite(sm);glow.position.set(x,1.98,z);glow.scale.setScalar(.84);street.add(glow);
 }
 mergeStatic(street);street.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
 const positions=new Float32Array(250*3);
 for(let i=0;i<250;i++)positions.set([(rand()-.5)*13,rand()*5.1,-.15-rand()*11],i*3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const flakes=new THREE.Points(g,new THREE.PointsMaterial({map,color:'#deeeff',size:.047,transparent:true,opacity:.87,depthWrite:false,fog:false}));street.add(flakes);
 return {flakes,tick(dt){if(!flakes.visible)return;for(let i=0;i<250;i++){const k=i*3;positions[k]+=(.07+i%5*.015)*dt;if(positions[k]>6.5)positions[k]-=13;positions[k+1]-=(.16+i%7*.046)*dt;if(positions[k+1]<0)positions[k+1]+=5.1;}g.attributes.position.needsUpdate=true;}};
}

function sheerFabric(patterned){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle=patterned?'#ffebcc66':'#fff0d5a3';ctx.fillRect(0,0,256,256);
 ctx.strokeStyle='#fff3d751';ctx.lineWidth=1;
 for(let x=0;x<256;x+=4){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke();}
 if(patterned){ctx.strokeStyle='#fff5dcdd';ctx.fillStyle='#fff5dcbf';ctx.lineWidth=1.5;
  for(let y=-24;y<284;y+=64)for(let x=-16;x<280;x+=64){
   const a=x+(Math.round(y/64)%2)*25;
   ctx.beginPath();ctx.moveTo(a,y+25);ctx.quadraticCurveTo(a+13,y+10,a+1,y-9);ctx.stroke();
   for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(a+(i%2?8:-4),y+i*7-5,6,2.5,i%2?-.6:.6,0,2*Math.PI);ctx.fill();}
  }
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2,4);
 return new THREE.MeshStandardMaterial({map:tex,color:'#fff1dc',roughness:.98,side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
}
export function createWindow(parent,saved){
 const {center,width,bottom,top,wall}=windowSpec;
 const root=group(parent,wall,0,center,-Math.PI/2),fixed=group(root);
 const outside=snowyStreet(root);
 const dark=material('#4b3a2d',.54),brass=material('#c19b5c',.37,.58),fabric=upholstery('linen').clone();fabric.color.set('#f6e5cf');fabric.side=THREE.DoubleSide;
 const height=top-bottom,mid=(top+bottom)/2;
 for(const x of [-width/2,width/2])box(fixed,.12,height+.13,.40,trim,[x,mid,.06],.008);
 for(const x of [-width/2,width/2]){box(fixed,.17,height+.14,.24,trim,[x,mid,0]);box(fixed,.061,height,.13,dark,[x*.955,mid,.027]);}
 for(const y of [bottom+.035,top-.035])box(fixed,width,.075,.14,dark,[0,y,.038]);
 box(fixed,width+.22,.075,.24,trim,[0,bottom,.023]);
 box(fixed,width+.22,.14,.24,trim,[0,top,.023]);
 for(const x of [-width/6,width/6])box(fixed,.046,height-.09,.088,dark,[x,mid,.067]);
 for(const y of [2.91])box(fixed,width-.14,.041,.08,dark,[0,y,.065]);
 const curtainDepth=.43,railHalf=width/2+.23;
 const rod=cylinder(fixed,.023,.023,railHalf*2,brass,[0,3.83,curtainDepth],12);rod.rotation.z=Math.PI/2;
 for(const x of [-railHalf,railHalf]){
  mesh(new THREE.SphereGeometry(.05,10,7),brass,fixed,[x,3.83,curtainDepth]);
  box(fixed,.048,.048,curtainDepth,brass,[x*.96,3.83,curtainDepth/2],.008);
 }
 mergeStatic(fixed);
 const festoon=group(root);
 stringLights(festoon,Array.from({length:17},(_,i)=>{const x=-railHalf+.05+i*(railHalf-.05)/8;return [x,3.80-.20*Math.sin(i*Math.PI/4)**2-.035*Math.cos(i*.7),curtainDepth+.14];}),25,.036);
 mergeStatic(festoon);festoon.traverse(o=>{if(o.isMesh)o.castShadow=false;});
 const sheers={D02:sheerFabric(true),D03:sheerFabric(false)};
 const cords=material('#ccad79',.78);
 const curtains=[-1,1].flatMap(s=>[true,false].map(isSheer=>{
  const geometry=new THREE.PlaneGeometry(1,1,48,24),cloth=mesh(geometry,isSheer?sheers.D02:fabric,root);
  cloth.castShadow=false;cloth.receiveShadow=false;cloth.frustumCulled=false;
  const tie=isSheer?null:group(root);
  if(tie){mesh(new THREE.TorusGeometry(.085,.012,7,30),cords,tie).rotation.x=Math.PI/2;mesh(new THREE.ConeGeometry(.026,.11,9),cords,tie,[-s*.051,-.07,.056]).rotation.z=Math.PI;}
  return {s,geometry,cloth,isSheer,tie};
 }));
 let open=saved.curtainOpen===true,amount=Number(open),last,curtainStyle;
 const proxy=hit(root,'window',railHalf*2,top,.21,0,mid,curtainDepth+.02);
 function shape(t){
  if(last===t)return;last=t;
  const layered=curtainStyle!=='D01';
  for(const {s,geometry,cloth,isSheer,tie} of curtains){
   cloth.visible=!isSheer||layered;if(!cloth.visible)continue;
   const pos=geometry.attributes.position,uv=geometry.attributes.uv;
   for(let i=0;i<pos.count;i++){
    const u=uv.getX(i),h=uv.getY(i),edge=railHalf-.074;
    const gathered=isSheer?.46+Math.abs(h-.38)*.56:layered?.21+Math.abs(h-.38)*.64:.35+(.5-h)**2*.28;
    const w=THREE.MathUtils.lerp(edge+.025,gathered,t),f=Math.sin(u*Math.PI*(isSheer?21:17))*(isSheer?.024:.038+.017*t);
    pos.setXYZ(i,s*(edge-u*w),.068+h*(isSheer?3.68:3.72)+.022*Math.cos(u*18)*((1-h)**12),curtainDepth-(isSheer?.144:0)+f+.029*u*t*Math.sin(h*Math.PI));
   }
   pos.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
   if(tie){
    tie.visible=layered&&t>.76;
    const w=THREE.MathUtils.lerp(railHalf-.049,.21,t);tie.position.set(s*(railHalf-.074-w*.50),1.48,curtainDepth);
    tie.scale.x=Math.max(1,w/.15);
   }
  }
 }
 function setStyle(id){
  if(!curtainStyles.some(([key])=>key===id))return;
  curtainStyle=id;fabric.color.set({D01:'#f6e5cf',D02:'#a1aa88',D03:'#b36c52'}[id]);
  for(const {cloth,isSheer} of curtains)if(isSheer)cloth.material=sheers[id]||sheers.D02;
  last=undefined;shape(amount);
 }
 setStyle(curtainStyles.some(([key])=>key===saved.curtainStyle)?saved.curtainStyle:'D01');
 return {root,proxy,snow:outside.flakes,setStyle,toggle(){open=!open;return open;},state:()=>({curtainOpen:open,curtainStyle,amount}),tick(dt){outside.tick(dt);const dest=Number(open);if(amount!==dest){amount=THREE.MathUtils.lerp(amount,dest,1-Math.exp(-dt*7));if(Math.abs(amount-dest)<.001)amount=dest;shape(amount);}}};
}

export function createTelevision(parent){
 const root=group(parent,.79,0,8.09,Math.PI),cabinet=group(root);
 const oak=timber(),walnut=material('#52402e',.57),edge=material('#a38156',.53),white=material('#e4d5bd',.79),shadow=material('#342b24');
 const b=(w,h,d,m,x,y,z,r=.008)=>box(cabinet,w,h,d,m,[x,y,z],r);
 b(5.67,3.63,.064,white,0,1.96,-.023);
 b(5.63,.078,.69,oak,0,.69,.41,.02);b(5.46,.49,.60,walnut,0,.41,.421,.016);
 b(5.36,.11,.54,shadow,0,.113,.39);
 for(let i=0;i<5;i++){
  const x=(i-2)*1.08;
  if(i===2){
   b(1.035,.49,.022,shadow,x,.41,.731);b(1.008,.034,.098,oak,x,.38,.756);
   b(1.008,.034,.098,oak,x,.18,.756);
  }else{
   b(1.048,.439,.034,oak,x,.405,.738,.012);
   b(.925,.333,.014,oak,x,.407,.762);
   for(let j=-8;j<=8;j++)b(.015,.30,.013,edge,x+j*.051,.407,.773,.003);
   b(.16,.021,.049,WalnutHandle,x,.565,.777);
  }
 }
 const housing=material('#171719',.5,.17);
 b(4.65,2.64,.083,housing,0,2.26,.079,.024);
 b(4.66,.027,.082,shadow,0,.929,.081);
 b(.016,.016,.012,basic('#8b3328'),2.22,.962,.125,.004);
 mergeStatic(cabinet);
 addTVTrim(root);
 const off=basic('#08090b'),idle=basic('#2c3d54');
 const bezel=mesh(new THREE.PlaneGeometry(4.54,2.55375),off,root,[0,2.26,.123]);bezel.castShadow=false;bezel.receiveShadow=false;
 const screen=mesh(new THREE.PlaneGeometry(4.54,2.55375),idle,root,[0,2.26,.126]);screen.castShadow=false;screen.receiveShadow=false;
 const proxy=hit(root,'tv',4.65,2.64,.025,0,2.26,.143);
 const video=document.createElement('video');video.defaultMuted=true;video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';
 let on=false,playable=false,videoMat,listener=()=>{};
 const state=()=>({on,source:!!video.getAttribute('src'),playing:on&&!video.paused,muted:video.muted,currentTime:video.currentTime,duration:video.duration,loop:video.loop,aspect:video.videoWidth/video.videoHeight,frameAspect:4.54*screen.scale.x/(2.55375*screen.scale.y),error:!!video.error});
 function render(){screen.visible=on;screen.material=playable?videoMat:idle;listener(state());}
 video.addEventListener('loadedmetadata',()=>{
  const ratio=video.videoWidth/video.videoHeight,frame=16/9;
  screen.scale.set(Math.min(1,ratio/frame),Math.min(1,frame/ratio),1);
 });
 video.addEventListener('loadeddata',()=>{playable=true;render();});
 video.addEventListener('error',()=>{playable=false;render();});
 for(const name of ['play','pause','playing','volumechange'])video.addEventListener(name,()=>listener(state()));
 function play(){if(on&&video.getAttribute('src'))video.play().catch(e=>{if(e.name!=='AbortError')listener({...state(),error:true});});}
 function setVideo(source){
  video.pause();playable=false;
  if(source){
   if(!videoMat){const map=new THREE.VideoTexture(video);map.colorSpace=THREE.SRGBColorSpace;videoMat=new THREE.MeshBasicMaterial({map,toneMapped:false});}
   video.src=source;if(on)play();
  }else{video.removeAttribute('src');video.load();}
  render();
 }
 if(TV_VIDEO_URL)setVideo(TV_VIDEO_URL);
 return {root,proxy,setVideo,state,onChange:fn=>{listener=fn;listener(state());},
  open(){if(on)return;on=true;render();play();},
  close(){on=false;video.pause();render();},
  togglePlayback(){if(!on)return;if(video.paused)play();else video.pause();},
  toggleAudio(){video.muted=!video.muted;listener(state());}};
}
const WalnutHandle=material('#a4875e',.37,.55);

export const doorSpec={center:-3.15,width:1.34,height:2.79};
export function createDoor(parent){
 const g=group(parent,doorSpec.center,.021,8.125,Math.PI),oak=timber(true),inner=material('#584231',.69),edge=material('#896045',.64),brass=material('#b29052',.34,.67),iron=material('#36312b',.52);
 const b=(w,h,d,m,x,y,z,r=.012)=>box(g,w,h,d,m,[x,y,z],r);
 b(1.57,.13,.23,trim,0,2.62,.045);b(1.55,.08,.25,edge,0,.024,.047);
 for(const s of [-1,1])b(.11,2.57,.21,trim,s*.72,1.32,.054);
 for(const x of [-.585,.585])b(.17,2.47,.11,oak,x,1.28,.067);
 for(const [y,h] of [[.21,.29],[.84,.14],[2.44,.19]])b(1.2,h,.11,oak,0,y,.067);
 b(1.08,.62,.085,inner,0,.514,.048);b(.925,.46,.025,edge,0,.527,.106);b(.843,.385,.035,oak,0,.527,.124);
 const glass=new THREE.MeshStandardMaterial({color:'#596977',roughness:.24,metalness:.35,emissive:'#202933',emissiveIntensity:.43});
 b(1.02,1.50,.055,glass,0,1.63,.047);
 b(.036,1.54,.047,edge,0,1.63,.109);
 for(const y of [1.38,1.89])b(1.038,.037,.047,edge,0,y,.109);
 b(.055,.178,.027,brass,.539,1.02,.137);b(.111,.031,.044,brass,.501,1.04,.165);
 const greens=['#263e2d','#40543b','#55603d'].map(c=>material(c,.94)),berries=material('#781e2a',.82),light=basic('#ffdb98');
 tube(g,[v(-.93,.63,.16),v(-.93,1.59,.16),v(-.91,2.67,.16),v(0,2.70,.16),v(.91,2.67,.16),v(.93,1.59,.16),v(.93,.63,.16)],.047,greens[0],52);
 for(let i=0;i<197;i++){
  const u=i/196*5.95,s=u<2.05?-1:1,t=u>=2.05&&u<=3.90;
  const x=t?-.925+u-2.05:s*(.925+.018*Math.sin(u*9)),y=t?2.69:.64+(s<0?u:5.95-u);
  const leaf=mesh(new THREE.ConeGeometry(.038+(i%3)*.008,.17+(i%5)*.014,5),greens[i%3],g,[x+.092*Math.sin(i*2.4),y+.055*Math.cos(i*3.7),.177+.08*Math.sin(i*1.66)]);leaf.rotation.set(.6*Math.sin(i*2.3),0,(t?1.57:0)+1.2*Math.cos(i*2.4));
  if(i%4===0)mesh(new THREE.SphereGeometry(.014,7,5),light,g,[x+.079*Math.cos(i),y+.06*Math.sin(i),.282]);
  if(i%13===0)mesh(new THREE.SphereGeometry(.029,8,5),berries,g,[x+.076*Math.sin(i),y-.035,.277]);
 }
 for(const s of [-1,1]){
  bow(g,[s*.86,2.64,.301],.17,berries);
  const tail=b(.074,.35,.018,berries,s*.85,2.45,.279,.008);tail.rotation.z=s*.17;
  const x=s*1.15,z=.50;
  b(.26,.036,.26,iron,x,.046,z);b(.25,.042,.25,iron,x,.38,z);
  for(const dx of [-.105,.105])for(const dz of [-.105,.105])b(.019,.34,.019,iron,x+dx,.21,z+dz,.004);
  cylinder(g,.035,.044,.17,material('#f1dcc4'),[x,.145,z],10);
  mesh(new THREE.SphereGeometry(.024,8,6),light,g,[x,.252,z]).scale.set(.55,1.3,.55);
  cylinder(g,.052,.191,.11,iron,[x,.45,z],4).rotation.y=Math.PI/4;
 }
 mergeStatic(g);
 g.scale.y=doorSpec.height/2.59;
 return g;
}
