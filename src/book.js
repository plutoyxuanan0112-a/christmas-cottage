import {THREE,v,mesh,box,material} from './engine';
import {mergeStatic} from './decorations';
import {bookEntries as entries,bookPageCanvas as pageCanvas,loadBookFonts} from './book-content';
const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
export async function createBook(scene,saved,onChange){
 const load=url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});
 const [images]=await Promise.all([Promise.all(entries.map(entry=>load(entry.image))),loadBookFonts()]);
 const root=new THREE.Group();scene.add(root);const rest=v(1.67,1.917,-1.53),focus=v(1.14,1.49,-.025);root.position.copy(rest);root.rotation.set(-Math.PI/2,0,-.12);
 const W=.56,H=.75,bookCover=material('#34533e',.82),pages=material('#decdb0',.97),staticRoot=new THREE.Group();root.add(staticRoot);
 box(staticRoot,W+.055,H+.06,.045,bookCover,[W/2,0,-.036],.012);box(staticRoot,W-.016,H-.028,.039,pages,[W/2,0,-.005],.006);
 for(let i=0;i<10;i++)box(staticRoot,.012,H-.026,.001,material(i%2?'#bba889':'#f5e9d1',.98),[W-.014,0,-.019+i*.003],0);
 const spine=box(staticRoot,.03,H+.05,.072,bookCover,[0,0,-.011],.009);mergeStatic(staticRoot);
 const coverPivot=new THREE.Group();root.add(coverPivot);const cover=box(coverPivot,W+.045,H+.06,.023,bookCover,[W/2,0,.025],.009);
 const c=document.createElement('canvas');c.width=700;c.height=940;const cx=c.getContext('2d');cx.fillStyle='#34533e';cx.fillRect(0,0,700,940);cx.strokeStyle='#c6ac72';cx.lineWidth=3;cx.strokeRect(40,40,620,860);cx.textAlign='center';cx.fillStyle='#d8be85';cx.font='43px "Cottage Garamond"';cx.fillText('CHRONIQUES',350,295);cx.font='96px "Cottage Parisienne"';cx.fillText('de Noël',350,405);cx.font='80px Georgia';cx.fillText('✧',350,555);cx.font='500 italic 32px "Cottage Garamond"';cx.fillText('Coutumes et fêtes',350,715);
 const title=mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:tex(c),roughness:.86}),coverPivot,[W/2,0,.038]);title.userData.dynamicMaterial=true;
 const textures=entries.map((_,i)=>[tex(pageCanvas(i,true,images)),tex(pageCanvas(i,false,images))]);let index=THREE.MathUtils.clamp(saved.bookPage||0,0,entries.length-1),face=saved.bookFace||0;const portrait=()=>innerWidth<640;
 const paperMat=map=>new THREE.MeshStandardMaterial({map,color:'#ffffff',roughness:.97,side:THREE.FrontSide});
 const left=mesh(new THREE.PlaneGeometry(W,H),paperMat(textures[index][0]),root,[-W/2,0,.018]);left.userData.dynamicMaterial=true;
 const right=mesh(new THREE.PlaneGeometry(W,H),paperMat(textures[index][1]),root,[W/2,0,.018]);right.userData.dynamicMaterial=true;
 const leftBacking=box(root,W,H,.025,pages,[-W/2,0,-.011],.004);const leftCover=box(root,W+.03,H+.04,.02,bookCover,[-W/2,0,-.035],.008);
 const pageGeo=new THREE.PlaneGeometry(W,H,28,12);pageGeo.translate(W/2,0,0);const front=mesh(pageGeo,paperMat(textures[index][1]),root,[0,0,.027]);const back=mesh(pageGeo.clone(),paperMat(textures[Math.min(index+1,5)][0]),root,[0,0,.026]);back.material.side=THREE.BackSide;const buv=back.geometry.attributes.uv;for(let i=0;i<buv.count;i++)buv.setX(i,1-buv.getX(i));front.userData.dynamicMaterial=back.userData.dynamicMaterial=true;
 const proxy=mesh(new THREE.BoxGeometry(W+.16,H+.12,.12),new THREE.MeshBasicMaterial({visible:false}),root,[W/2,0,.018]);proxy.castShadow=false;proxy.userData.explore='book';
 const turnProxy=mesh(new THREE.BoxGeometry(W*2,H,.16),new THREE.MeshBasicMaterial({visible:false}),root,[0,0,.03]);turnProxy.castShadow=false;turnProxy.userData.explore='book-page';turnProxy.visible=false;
 let amount=0,opened=false,turn=null;
 function update(){left.material.map=textures[index][0];right.material.map=textures[index][portrait()?face:1];onChange();}
 function bend(progress){for(const g of [front.geometry,back.geometry]){const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=i%29/28,y=H/2-Math.floor(i/29)/12*H,a=-Math.PI*progress+Math.sin(progress*Math.PI)*u*.62,xx=W*u*Math.cos(a),zz=-W*u*Math.sin(a);p.setXYZ(i,xx,y+Math.sin(progress*Math.PI)*u*u*(y/H)*.035,zz+.018);}p.needsUpdate=true;g.computeVertexNormals();}}
 function flip(direction){if(!opened||amount<.99||turn)return false;const num=portrait()?index*2+face:index,toNum=num+direction,count=portrait()?12:6;if(toNum<0||toNum>=count)return false;const to=portrait()?Math.floor(toNum/2):toNum,toFace=portrait()?toNum%2:1;turn={direction,to,face:toFace,p:0};if(portrait()){front.material.map=direction>0?textures[index][face]:textures[to][toFace];back.material.map=direction>0?textures[to][toFace]:textures[index][face];right.material.map=textures[to][toFace];}else{front.material.map=textures[direction>0?index:to][1];back.material.map=textures[direction>0?to:index][0];if(direction>0)right.material.map=textures[to][1];else left.material.map=textures[to][0];}front.visible=back.visible=true;return true;}

 function begin(){opened=true;update();}function end(){opened=false;turn=null;update();}
 let wasPortrait=portrait();window.addEventListener('resize',()=>{if(wasPortrait!==portrait()){if(turn){index=turn.to;face=turn.face;turn=null;}wasPortrait=portrait();update();}});
 front.visible=back.visible=left.visible=leftBacking.visible=leftCover.visible=false;
 return {root,proxy,turnProxy,begin,end,flip,ready:()=>opened&&amount>=.99&&!turn,chapter:()=>index,page:()=>portrait()?index*2+face:index,count:()=>portrait()?12:6,point:()=>root.localToWorld(v(.1,0,0)),serialize:()=>({bookPage:index,bookFace:face}),stats:()=>({page:index,face,ready:opened&&amount>=.99&&!turn,entries:entries.map((entry,i)=>({title:entry.title,paragraphs:entry.paragraphs,textBottom:Number(textures[i][1].image.dataset.textBottom),fontSize:Number(textures[i][1].image.dataset.fontSize),imageSize:[images[i].width,images[i].height]}))}),tick:dt=>{
 amount=THREE.MathUtils.clamp(amount+(opened?dt/1.55:-dt/1.25),0,1);const lift=Math.min(1,amount/.48),e=lift*lift*(3-2*lift),open=THREE.MathUtils.clamp((amount-.30)/.70,0,1),f=open*open*(3-2*open);root.position.copy(rest).lerp(focus,e);root.rotation.set(THREE.MathUtils.lerp(-Math.PI/2,-.32,e),0,THREE.MathUtils.lerp(-.12,0,e));coverPivot.rotation.y=-Math.PI*f;
 left.visible=leftBacking.visible=leftCover.visible=f>.94&&!portrait();coverPivot.visible=!portrait()||amount<.995;right.visible=true;proxy.visible=amount<.95;turnProxy.visible=amount>.95;turnProxy.position.x=portrait()?W/2:0;turnProxy.scale.x=portrait()?.5:1;
 if(turn){turn.p=Math.min(1,turn.p+dt/1.0);const p=turn.p**2*(3-2*turn.p),b=turn.direction>0?p:1-p;bend(b);if(turn.p===1){index=turn.to;face=turn.face;turn=null;update();front.visible=back.visible=false;}}
 else front.visible=back.visible=false;
 }};
}
