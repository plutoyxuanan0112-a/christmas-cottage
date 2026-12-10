export const paperColors={ivory:'#eee2cb',aged:'#d8bc8d',linen:'#e5d7bf',rose:'#e9cfc3',sage:'#d3d8c3',vellum:'#dfcda7',blue:'#dae1de',snow:'#f0eadd'};
export const paperFonts={
 'zh-song':'"Songti SC","STSong","Noto Serif CJK SC",serif',
 'zh-kai':'"Kaiti SC","STKaiti","KaiTi",serif',
 'zh-fang':'"FangSong","STFangsong","Songti SC",serif',
 'zh-wenkai':'"LXGW WenKai","Kaiti SC","STKaiti",serif',
 'zh-mashan':'CottageHand,"Kaiti SC",serif',
 'zh-xingkai':'"STXingkai","Kaiti SC",CottageHand,serif',
 'zh-hannotate':'"Hannotate SC","Kaiti SC",serif',
 'zh-hanzipen':'"HanziPen SC","Kaiti SC",serif',
 'zh-yuanti':'"Yuanti SC","PingFang SC",sans-serif',
 'zh-heiti':'"Heiti SC","PingFang SC",sans-serif',
 'en-baskerville':'Baskerville,Georgia,serif',
 'en-garamond':'"Adobe Garamond Pro","Garamond",Georgia,serif',
 'en-didot':'Didot,"Times New Roman",serif',
 'en-hoefler':'"Hoefler Text",Georgia,serif',
 'en-palatino':'Palatino,"Book Antiqua",serif',
 'en-snell':'"Snell Roundhand","Apple Chancery",cursive',
 'en-typewriter':'"American Typewriter","Courier New",monospace',
 'en-copperplate':'Copperplate,"Copperplate Gothic Light",serif',
 'en-cochin':'Cochin,Georgia,serif',
 'en-avenir':'"Avenir Next",Avenir,sans-serif',
 serif:'"Songti SC","Noto Serif CJK SC",serif',hand:'CottageHand,serif',sans:'"PingFang SC",sans-serif',italic:'Georgia,"Songti SC",serif',type:'"Courier New","Songti SC",monospace'
};
import {TreePine,Snowflake,Gift,Star} from 'lucide';
export const paperFontSizes={small:27,medium:34,large:42};
export const postalAssets=[['pine-mark','松树邮票','tree-pine',TreePine],['snow-mark','冰晶邮票','snowflake',Snowflake],['gift-mark','礼盒邮票','gift',Gift]];
function drawIcon(x,icon){for(const [tag,a] of icon[2]){
 if(tag==='path')x.stroke(new Path2D(a.d));
 else if(tag==='line'){x.beginPath();x.moveTo(+a.x1,+a.y1);x.lineTo(+a.x2,+a.y2);x.stroke();}
 else if(tag==='rect'){x.beginPath();x.roundRect(+a.x,+a.y,+a.width,+a.height,+a.rx||0);x.stroke();}
}}
export function paintSeal(x,cx,cy,r){
 x.save();x.translate(cx,cy);x.scale(r/50,r/50);
 const wax=x.createRadialGradient(-16,-21,2,4,7,56);wax.addColorStop(0,'#c35c65');wax.addColorStop(.67,'#84283b');wax.addColorStop(1,'#581a2b');x.fillStyle=wax;
 x.beginPath();for(let i=0;i<=72;i++){const a=i*Math.PI/36,d=48+1.55*Math.cos(a*5)+1.08*Math.sin(a*9);const u=Math.cos(a)*d,v=Math.sin(a)*d;i?x.lineTo(u,v):x.moveTo(u,v);}x.closePath();x.fill();
 x.strokeStyle='#602132';x.lineWidth=2.8;x.beginPath();x.arc(0,0,34,0,Math.PI*2);x.stroke();x.strokeStyle='#d97b7c';x.lineWidth=1.5;x.beginPath();x.arc(0,-1,34,3.3,5.7);x.stroke();
 x.translate(-25.2,-25.2);x.scale(2.1,2.1);x.lineWidth=.85;x.lineJoin='round';x.strokeStyle='#d9787c';drawIcon(x,Star);x.restore();
}
export function sealCanvas(type){const c=document.createElement('canvas');c.width=c.height=160;if(type==='wine')paintSeal(c.getContext('2d'),80,80,72);return c;}
export function stampCanvas(type='sprig'){const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');x.fillStyle='#f0dfbd';x.fillRect(10,10,160,160);x.strokeStyle='#37594e';x.lineWidth=2;x.strokeRect(18,18,144,144);x.fillStyle='#37594e';x.strokeStyle='#37594e';x.lineWidth=3;
 if(type==='none'){x.clearRect(0,0,180,180);return c;}
 const asset=postalAssets.find(item=>item[0]===type);
 if(asset){x.save();x.translate(36,36);x.scale(4.5,4.5);x.lineWidth=1.15;x.lineCap='round';x.lineJoin='round';drawIcon(x,asset[3]);x.restore();}
 else if(type==='star'){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?24:52;x.lineTo(90+Math.sin(a)*r,90-Math.cos(a)*r);}x.closePath();x.stroke();}
 else if(type==='deer'){x.beginPath();x.ellipse(87,108,20,30,-.2,0,Math.PI*2);x.stroke();for(const s of [-1,1]){x.beginPath();x.moveTo(90+s*12,84);x.lineTo(90+s*35,50);x.moveTo(90+s*25,64);x.lineTo(90+s*43,66);x.moveTo(90+s*25,64);x.lineTo(90+s*22,39);x.stroke();}}
 else if(type==='holly'){for(const s of [-1,1]){x.fillStyle='#46604b';x.beginPath();x.moveTo(90,115);x.bezierCurveTo(90+s*65,118,90+s*62,55,90+s*40,45);x.bezierCurveTo(90+s*18,80,90+s*13,85,90,115);x.fill();}x.fillStyle='#863446';for(const [a,b] of [[85,110],[100,109],[92,125]]){x.beginPath();x.arc(a,b,9,0,Math.PI*2);x.fill();}}
 else if(type==='bell'){x.beginPath();x.moveTo(52,123);x.bezierCurveTo(72,108,52,65,90,57);x.bezierCurveTo(128,65,108,108,128,123);x.closePath();x.stroke();x.beginPath();x.arc(90,128,8,0,Math.PI);x.stroke();}
 else if(type==='house'){x.strokeRect(58,86,64,51);x.beginPath();x.moveTo(42,90);x.lineTo(90,45);x.lineTo(138,90);x.stroke();x.strokeRect(82,108,18,29);}
 else if(type==='snow'){for(let i=0;i<6;i++){x.save();x.translate(90,90);x.rotate(i*Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-53);x.moveTo(-14,-29);x.lineTo(0,-40);x.lineTo(14,-29);x.stroke();x.restore();}}
 else if(type==='tree'){for(let i=0;i<3;i++){const y=48+i*25,w=22+i*13;x.fillStyle='#48624c';x.beginPath();x.moveTo(90,y);x.lineTo(90+w,y+40);x.lineTo(90-w,y+40);x.closePath();x.fill();}x.fillStyle='#8b5740';x.fillRect(83,131,14,18);}else if(type==='gift'){x.strokeRect(49,72,82,67);x.strokeRect(44,62,92,16);x.strokeRect(83,64,14,73);for(const q of [-1,1]){x.beginPath();x.ellipse(90+q*20,51,23,11,q*.4,0,Math.PI*2);x.stroke();}}
 else if(type==='candle'){x.strokeRect(72,82,36,60);x.beginPath();x.moveTo(90,76);x.bezierCurveTo(59,63,90,45,91,35);x.bezierCurveTo(116,62,111,72,90,76);x.stroke();}
 else{for(const s of [-1,1]){x.strokeStyle=s===1?'#4a6446':'#7c483a';x.beginPath();x.moveTo(80,138);x.lineTo(90+s*28,46);x.stroke();for(let i=0;i<5;i++){const y=60+i*15,cx=90+s*28*(138-y)/92;for(const q of [-1,1]){x.beginPath();x.moveTo(cx,y);x.quadraticCurveTo(cx+q*25,y-18,cx+q*21,y-24);x.stroke();}}}}
 for(let i=0;i<10;i++)for(const side of [0,1,2,3]){const n=18+i*16;x.fillStyle='#fff4dd';x.beginPath();x.arc(side===0?10:side===1?170:n,side===2?10:side===3?170:n,4,0,Math.PI*2);x.fill();}return c;}
export function wishCanvas(text='',editing=false,theme={}){const c=document.createElement('canvas');c.width=960;c.height=1260;const x=c.getContext('2d'),kind=theme.paper||'ivory';x.fillStyle=paperColors[kind]||paperColors.ivory;x.fillRect(0,0,960,1260);
 let seed=701;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};for(let i=0;i<16000;i++){x.fillStyle=rand()>.5?'#fff5db':'#725232';x.globalAlpha=.015+rand()*.045;const a=rand()*960,b=rand()*1260;if(kind==='linen'||kind==='vellum')x.fillRect(a,b,rand()*9+2,.8);else x.fillRect(a,b,rand()*2.8+.3,rand()*2.8+.3);}x.globalAlpha=1;
 const g=x.createRadialGradient(480,630,280,480,630,780);g.addColorStop(0,'#71503100');g.addColorStop(1,kind==='aged'?'#6a43262b':'#76502d10');x.fillStyle=g;x.fillRect(0,0,960,1260);
 if(['ivory','blue','snow'].includes(kind)){x.strokeStyle='#3b615522';x.lineWidth=1;for(let y=290;y<1100;y+=56){x.beginPath();x.moveTo(96,y);x.lineTo(864,y);x.stroke();}}
 x.strokeStyle='#79928255';x.lineWidth=1.5;x.strokeRect(42,42,876,1176);
 if(!editing&&text){const family=paperFonts[theme.font]||paperFonts['zh-wenkai'];let size=paperFontSizes[theme.fontSize]||paperFontSizes.medium,lines;
  const wrap=()=>{x.font=`${size}px ${family}`;return text.replace(/\r/g,'').split('\n').flatMap(paragraph=>{
   const tokens=paragraph.match(/[A-Za-zÀ-ÿ0-9'’_-]+|[^\S\n]+|./gu)||[],out=[];let line='';
   for(const token of tokens){if(x.measureText(line+token).width<=768){line+=token;continue;}
    if(line){out.push(line.trimEnd());line='';}if(!token.trim())continue;
    for(const char of token){if(x.measureText(line+char).width>768){out.push(line);line='';}line+=char;}
   }out.push(line.trimEnd());return out;
  });};
  do{lines=wrap();if(lines.length*size*1.48<=870||size<=7)break;size--;}while(true);
  const step=Math.min(size*1.48,870/lines.length);x.fillStyle=theme.ink||'#604832';x.textBaseline='top';lines.forEach((l,i)=>x.fillText(l,96,225+i*step));
 }return c;}
export async function shareCanvas(c,name){const blob=await new Promise(r=>c.toBlob(r,'image/png'));const file=new File([blob],name,{type:'image/png'});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return;}catch(e){if(e.name==='AbortError')return;}}
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);return blob;}
export function exportWish(text,theme){return shareCanvas(wishCanvas(text,false,theme),'christmas-wish.png');}
export function attachPaper(el,points){const src=[[0,0],[600,0],[600,780],[0,780]],A=[],b=[];src.forEach(([x,y],i)=>{const {x:u,y:v}=points[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);});for(let i=0;i<8;i++){let pivot=i;for(let k=i+1;k<8;k++)if(Math.abs(A[k][i])>Math.abs(A[pivot][i]))pivot=k;[A[i],A[pivot]]=[A[pivot],A[i]];[b[i],b[pivot]]=[b[pivot],b[i]];const n=A[i][i];if(Math.abs(n)<1e-9)return;for(let j=i;j<8;j++)A[i][j]/=n;b[i]/=n;for(let k=0;k<8;k++){if(k===i)continue;const f=A[k][i];for(let j=i;j<8;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i];}}const [a,c,e,d,f,g,h,i]=b;el.style.transform=`matrix3d(${a},${d},0,${h},${c},${f},0,${i},0,0,1,0,${e},${g},0,1)`;}

export async function downloadCanvas(canvas,name){const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw new Error('图片导出失败');const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);return blob;}

export function envelopeCanvas(theme={},flap=false){
 const c=document.createElement('canvas');c.width=1200;c.height=800;const x=c.getContext('2d');x.fillStyle=paperColors[theme.paper]||paperColors.ivory;x.fillRect(0,0,1200,800);
 let n=319;const rand=()=>{n=n*16807%2147483647;return n/2147483647;};for(let i=0;i<20000;i++){x.globalAlpha=.025+rand()*.035;x.fillStyle=rand()>.5?'#fff8e8':'#957d5d';x.fillRect(rand()*1200,rand()*800,rand()*3+.2,rand()*1.4+.3);}x.globalAlpha=1;
 const edge=x.createRadialGradient(600,400,260,600,400,740);edge.addColorStop(0,'#70502c00');edge.addColorStop(1,'#8d704c18');x.fillStyle=edge;x.fillRect(0,0,1200,800);
 if(!flap){if(theme.stamp!=='none'){x.drawImage(stampCanvas(theme.stamp),990,45,145,145);x.strokeStyle='#76624b66';x.lineWidth=2;x.beginPath();x.arc(973,139,66,0,Math.PI*2);x.stroke();for(let i=0;i<3;i++){x.beginPath();x.moveTo(875,110+i*20);x.bezierCurveTo(955,82+i*20,1020,160+i*20,1160,108+i*20);x.stroke();}}x.font='italic 72px Georgia,serif';x.fillStyle='#87939a66';x.fillText('To...',700,560);x.lineWidth=1;x.strokeStyle='#a48e6c55';for(const y of [600,650,700]){x.beginPath();x.moveTo(700,y);x.lineTo(1110,y);x.stroke();}}
 return c;
}
export function letterCardCanvas(text,theme){
 const c=document.createElement('canvas');c.width=1080;c.height=1560;const x=c.getContext('2d');x.fillStyle='#e5d5b9';x.fillRect(0,0,1080,1560);
 x.save();x.shadowColor='#62442838';x.shadowBlur=24;x.shadowOffsetY=10;x.drawImage(wishCanvas(text,false,theme),190,70,700,919);x.restore();
 const back=envelopeFaceCanvas(theme,true),front=envelopeFaceCanvas(theme,false);
 if(theme.seal==='wine'&&theme.stamp!=='none'){x.drawImage(front,72,1098,450,300);x.drawImage(back,558,1098,450,300);x.fillStyle='#5c4836';x.font='24px sans-serif';x.fillText('信封正面',72,1436);x.fillText('信封背面',558,1436);}
 else{x.drawImage(theme.seal==='wine'?back:front,190,1020,700,466);}
 x.strokeStyle='#baa17c';x.lineWidth=1.5;x.strokeRect(28,28,1024,1504);return c;
}
export function envelopeFaceCanvas(theme,back){
 const c=envelopeCanvas(theme,back),x=c.getContext('2d');x.strokeStyle='#a8916d';x.lineWidth=3;x.strokeRect(2,2,c.width-4,c.height-4);
 if(back){x.beginPath();x.moveTo(3,3);x.lineTo(600,415);x.lineTo(1197,3);x.moveTo(3,797);x.lineTo(492,344);x.moveTo(1197,797);x.lineTo(708,344);x.stroke();if(theme.seal==='wine')paintSeal(x,600,404,78);}
 return c;
}
