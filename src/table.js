import {THREE,v,mesh,box,material} from './engine';
import {createSnowglobe} from './snowglobe';
import {cleanCard,postcardFace} from './postcard';
export function createTableObjects(scene,saved,onChange,tableRoot){
 const root=new THREE.Group();scene.add(root);
 if(tableRoot){tableRoot.add(root);root.position.set(-.64,0,-1.65);}
 let cardState=cleanCard(saved.cardState||{message:saved.wish||''}),version=0;
 const envelope=new THREE.Group();root.add(envelope);envelope.position.set(.78,.866,1.79);envelope.rotation.set(-Math.PI/2,0,-.15);
 const width=.46,height=width*148/105;
 box(envelope,width+.021,height+.021,.012,material('#ded1b6'),[0,0,0],.003);
 const face=mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({roughness:.91,emissive:'#e7c79e',emissiveIntensity:.14}),envelope,[0,0,.007]);face.userData.dynamicMaterial=true;face.castShadow=false;
 async function refresh(){const n=++version;const c=await postcardFace(cardState,'back');if(n!==version)return;const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;face.material.map?.dispose();face.material.map=texture;face.material.needsUpdate=true;}
 refresh();
 const envProxy=mesh(new THREE.BoxGeometry(.52,.70,.055),new THREE.MeshBasicMaterial({visible:false}),envelope);envProxy.castShadow=false;envProxy.userData.tableObject='envelope';
 const snowGlobe=createSnowglobe(saved,onChange),globe=snowGlobe.root;root.add(globe);const globeRest=v(.02,.864,1.54);globe.position.copy(globeRest);
 return {root,envelope,globe,begin:()=>{},end:()=>{},returning:()=>false,proxies:[envProxy,snowGlobe.proxy],
 getCard:()=>cleanCard(cardState),setCard:patch=>{cardState=cleanCard({...cardState,...patch});refresh();onChange();},
 loadPhoto:snowGlobe.loadPhoto,clearPhoto:snowGlobe.clearPhoto,setGlobeTheme:snowGlobe.setTheme,getGlobeTheme:snowGlobe.theme,snowState:snowGlobe.snowState,shake:snowGlobe.shake,
 serialize:()=>({cardState:cleanCard(cardState),...snowGlobe.serialize()}),point:which=>which==='envelope'?envelope.getWorldPosition(v()):globe.localToWorld(v(0,.28,0)),
 tick:dt=>snowGlobe.tick(dt)};
}
