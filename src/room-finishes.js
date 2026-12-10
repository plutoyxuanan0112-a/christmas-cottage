import {THREE,material,texture} from './engine';

export const floorStyles=[['F01','原木地板'],['F02','浅橡木直拼'],['F03','胡桃木人字拼'],['F04','米灰石砖']];
export const curtainStyles=[['D01','奶油亚麻'],['D02','鼠尾草绿＋花纹纱'],['D03','陶土红＋米白纱']];

const floorCache=new Map();
export function floorFinish(id,preview=false){
 if(id==='F01'){
  const m=material('#e4d1b1',.64).clone();m.map=texture('wood');m.map.repeat.set(2,1);return m;
 }
 if(!floorCache.has(id)){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d'),walnut=id==='F03',stone=id==='F04';
  const colors=stone?['#b8aa97','#c9beae','#bfb2a2','#c6b9a6','#b3a795']:walnut?['#896341','#996e48','#795538','#a27850','#8e6744']:['#d5bb95','#e1c9a3','#dbc29d','#e8d0ac','#cfb38b'];
  ctx.fillStyle=stone?'#9e9384':walnut?'#63432a':'#af9879';ctx.fillRect(0,0,512,512);
  let seed=4721;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function piece(x,y,w,h,vertical,color){
   ctx.save();ctx.translate(x,y);if(vertical){ctx.translate(w,0);ctx.rotate(Math.PI/2);[w,h]=[h,w];}
   const gap=stone?1:.8;ctx.fillStyle=color;ctx.fillRect(gap,gap,w-gap*2,h-gap*2);
   ctx.beginPath();ctx.rect(gap,gap,w-gap*2,h-gap*2);ctx.clip();
   for(let i=0;i<(stone?410:63);i++){
    ctx.strokeStyle=rand()>.46?'#fff4da':'#60482e';ctx.globalAlpha=stone?.04+rand()*.08:.04+rand()*.16;
    const a=rand()*w,b=rand()*h;ctx.beginPath();ctx.moveTo(a,b);
    if(stone)ctx.lineTo(a+rand()*4,b+(rand()-.5)*4);
    else ctx.bezierCurveTo(a+14,b+rand()*3,a+37,b-rand()*3,a+20+rand()*58,b);
    ctx.stroke();
   }
   if(stone)for(let i=0;i<7;i++){
    const a=rand()*w,b=rand()*h,r=8+rand()*30,g=ctx.createRadialGradient(a,b,0,a,b,r);
    g.addColorStop(0,'#fff0d85c');g.addColorStop(1,'#fff0d800');ctx.globalAlpha=.32;ctx.fillStyle=g;ctx.fillRect(a-r,b-r,r*2,r*2);
   }
   ctx.restore();
  }
  if(walnut){
   const mod=(n,d)=>(n%d+d)%d;
   for(let y=-3;y<16;y++)for(let x=-3;x<16;x++){
    const phase=mod(x+y,8);
    if(phase===0||phase===4)piece(x*32,y*32,phase===0?128:32,phase===0?32:128,phase===4,colors[mod(mod(x,16)+3*mod(y,16),5)]);
   }
  }else{
   const rows=stone?4:8,step=512/rows;
   for(let y=0;y<rows;y++)for(let x=-1;x<2;x++){
    const width=stone?256:512,offset=stone?(y%2)*128:(y%4)*128;
    piece(x*width+offset,y*step,width,step,false,colors[((x+2)% (stone?2:1)+y*3)%5]);
   }
  }
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=8;
  floorCache.set(id,tex);
 }
 const m=material('#ffffff',id==='F04'?.76:.58).clone();m.map=floorCache.get(id).clone();
 if(!preview)m.map.repeat.set(id==='F03'?7:4,id==='F03'?8.82:5.04);
 if(id==='F03'){m.map.center.set(.5,.5);m.map.rotation=Math.PI/4;}
 return m;
}
