import {THREE} from './engine';

const cache=new Map();
function canvasTexture(key,paint){
 if(cache.has(key))return cache.get(key);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 paint(canvas.getContext('2d'));
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;cache.set(key,t);return t;
}
let seed=81;
const noise=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
export function timber(dark=false){
 const key=dark?'walnut':'oak';
 if(cache.has(key+'mat'))return cache.get(key+'mat');
 const map=canvasTexture(key,c=>{
  c.fillStyle=dark?'#896048':'#bf9261';c.fillRect(0,0,512,512);
  for(let i=0;i<680;i++){
   const y=noise()*512;c.beginPath();c.strokeStyle=i%3?'rgba(55,27,12,.075)':'rgba(255,235,192,.15)';c.lineWidth=.3+noise()*1.4;
   c.moveTo(0,y);c.bezierCurveTo(110,y+Math.sin(i*.13)*14,355,y-Math.cos(i*.13)*13,512,y);c.stroke();
  }
 });
 const m=new THREE.MeshStandardMaterial({color:'#ffffff',map,roughness:.58});
 cache.set(key+'mat',m);return m;
}
export function upholstery(kind='linen'){
 const key='cloth-'+kind;if(cache.has(key))return cache.get(key);
 const map=canvasTexture(key+'tex',c=>{
  c.fillStyle=kind==='olive'?'#677047':kind==='stripe'?'#eee6d7':kind==='gingham'?'#ecddc7':'#ebe4d7';c.fillRect(0,0,512,512);
  if(kind==='stripe'){for(let x=0;x<512;x+=32){c.fillStyle='#c8b8a5';c.fillRect(x,0,2,512);c.fillRect(x+5,0,1,512);}}
  if(kind==='gingham'||kind==='plaid'){
   if(kind==='plaid'){c.fillStyle='#722e35';c.fillRect(0,0,512,512);}
   for(let p=0;p<512;p+=64){
    c.fillStyle=kind==='plaid'?'#253c31aa':'#b78b7060';c.fillRect(p,0,32,512);c.fillRect(0,p,512,32);
    c.fillStyle=kind==='plaid'?'#dbb67b':'#a8756066';c.fillRect(p+7,0,2,512);c.fillRect(0,p+7,512,2);
    if(kind==='plaid'){c.fillStyle='#eee0b788';c.fillRect(p+45,0,3,512);c.fillRect(0,p+45,512,3);}
   }
  }
  for(let i=0;i<7500;i++){const x=noise()*512,y=noise()*512;c.fillStyle=i%2?'rgba(255,255,255,.09)':'rgba(31,20,12,.05)';c.fillRect(x,y,kind==='boucle'?2:1,kind==='boucle'?2:3);}
 });
 map.repeat.set(kind==='stripe'?2:1,1);
 const m=new THREE.MeshStandardMaterial({color:'#ffffff',map,roughness:.98});
 m.side=THREE.DoubleSide;cache.set(key,m);return m;
}
export function limestone(){
 if(cache.has('stone'))return cache.get('stone');
 const map=canvasTexture('stone-texture',c=>{
  c.fillStyle='#e2d5bc';c.fillRect(0,0,512,512);
  for(let i=0;i<5000;i++){c.fillStyle=i%2?'#a9947620':'#fff7e74a';c.fillRect(noise()*512,noise()*512,1+noise()*7,1);}
 });
 const m=new THREE.MeshStandardMaterial({map,roughness:.72});cache.set('stone',m);return m;
}
