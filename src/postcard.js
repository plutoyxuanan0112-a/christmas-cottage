import {paperSize} from './studio-designs';
import {cardBacks,drawCardBack} from './card-backs';
export const cardStyles=[['classic','经典邮笺'],['border','法式边框'],['minimal','留白祝福'],['lines','手写横笺']];
export const cardColors=[['cream','奶油','#eee5d3'],['sand','麦芽','#d7c6a5'],['blush','浅粉','#e4c5bd'],['sage','鼠尾草','#cdd0b9'],['blue','雾蓝','#c4d3d7']];
const oldArt={pine:'back-2-2',ribbon:'back-1-2',snow:'back-1-3'};
export const cleanCard=state=>({style:cardStyles.some(a=>a[0]===state?.style)?state.style:'classic',color:cardColors.some(a=>a[0]===state?.color)?state.color:'cream',art:cardBacks.some(([id])=>id===state?.art)?state.art:oldArt[state?.art]||'back-1-2',message:typeof state?.message==='string'?state.message.slice(0,240):''});
export function cardBackThumbnail(id){const c=document.createElement('canvas');c.width=162;c.height=228;const x=c.getContext('2d');x.scale(c.width/1080,c.height/1440);drawCardBack(x,id);return c.toDataURL('image/jpeg',.84);}
function textLines(ctx,message,width){return message.split('\n').flatMap(line=>{const tokens=line.match(/[A-Za-zÀ-ÿ0-9'’-]+| +|./gu)||[],out=[];let row='';for(const token of tokens){if(ctx.measureText(row+token).width<=width){row+=token;continue;}if(row){out.push(row.trimEnd());row='';}for(const c of token.trimStart()){if(ctx.measureText(row+c).width>width){out.push(row);row='';}row+=c;}}out.push(row);return out;});}
export async function postcardFace(input,side,{visibleGlyphs=Infinity,pen=false}={}){
 const state=cleanCard(input),canvas=document.createElement('canvas');canvas.width=paperSize.width*10;canvas.height=paperSize.height*10;const x=canvas.getContext('2d');x.scale(canvas.width/1080,canvas.height/1440);
 x.fillStyle=cardColors.find(c=>c[0]===state.color)[2];x.fillRect(0,0,1080,1440);
 if(side==='back'){drawCardBack(x,state.art);return canvas;}
 x.fillStyle='#4d4038';x.strokeStyle='#756d5a70';x.lineWidth=2;
 if(state.style==='border'){x.strokeRect(36,36,1008,1368);x.strokeRect(48,48,984,1344);}
 x.font='italic 34px Georgia';x.textAlign=state.style==='minimal'?'center':'left';x.fillText('Carte de Noël',state.style==='minimal'?540:90,145);x.textAlign='left';
 const top=state.style==='minimal'?420:300,height=state.style==='classic'?640:830;
 if(state.style==='classic'){x.setLineDash([7,7]);x.strokeRect(829,78,153,183);x.setLineDash([]);x.beginPath();x.moveTo(90,1030);x.lineTo(990,1030);x.stroke();x.font='italic 30px Georgia';x.fillText('Pour toi…',90,1135);for(const y of [1160,1240,1320]){x.beginPath();x.moveTo(340,y);x.lineTo(990,y);x.stroke();}}
 let size=48,lines;do{x.font=`${size}px CottageHand,"Songti SC",serif`;lines=textLines(x,state.message,900);if(lines.length*size*1.65<=height)break;size--;}while(size>8);
 const lh=Math.min(size*1.65,height/Math.max(1,lines.length));x.font=`${Math.min(size,lh*.75)}px CottageHand,"Songti SC",serif`;x.textBaseline='top';
 x.save();x.beginPath();x.rect(90,top,900,height);x.clip();
 if(state.style==='lines'){x.strokeStyle='#756d5a30';for(let y=top+lh;y<top+height;y+=lh){x.beginPath();x.moveTo(90,y);x.lineTo(990,y);x.stroke();}}
 let remaining=visibleGlyphs,point=null;
 lines.forEach((l,i)=>{const chars=Array.from(l),shown=chars.slice(0,Math.max(0,remaining)).join('');x.fillText(shown,90,top+i*lh);if(remaining>0&&remaining<=chars.length)point={x:90+x.measureText(shown).width,y:top+i*lh+size*.7};remaining-=chars.length;});
 if(pen&&point){x.save();x.translate(point.x+5,point.y);x.rotate(.55);x.fillStyle='#a58350';x.beginPath();x.moveTo(0,0);x.lineTo(10,-19);x.lineTo(0,-14);x.lineTo(-6,-21);x.closePath();x.fill();x.fillStyle='#503831';x.fillRect(-5,-83,10,64);x.restore();}
 x.restore();x.textBaseline='alphabetic';
 if(state.style==='classic'){x.strokeStyle='#a49265';x.lineWidth=2;x.strokeRect(846,94,119,151);x.fillStyle='#606e54';x.textAlign='center';x.font='32px Georgia';x.fillText('✧',906,168);x.font='12px Georgia';x.fillText('NOËL',906,203);}
 return canvas;
}
export async function postcardPair(state){const [front,back]=await Promise.all([postcardFace(state,'front'),postcardFace(state,'back')]);const c=document.createElement('canvas');c.width=2220;c.height=1600;const x=c.getContext('2d');x.fillStyle='#e8dfce';x.fillRect(0,0,c.width,c.height);x.fillStyle='#6a5143';x.font='24px Georgia';x.fillText('RECTO',40,43);x.fillText('VERSO',1130,43);x.drawImage(front,40,70);x.drawImage(back,1130,70);return c;}

export async function printCardFace(state,side){
 const canvas=await postcardFace(state,side);
 const blob=await new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('PNG encode failed')),'image/png'));
 const bytes=new Uint8Array(await blob.arrayBuffer()),view=new DataView(bytes.buffer);
 const chunk=new Uint8Array(21),data=new DataView(chunk.buffer);
 data.setUint32(0,9);chunk.set([112,72,89,115],4);data.setUint32(8,10000);data.setUint32(12,10000);chunk[16]=1;
 let crc=0xffffffff;for(let i=4;i<17;i++){crc^=chunk[i];for(let b=0;b<8;b++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}data.setUint32(17,crc^0xffffffff);
 const out=[bytes.slice(0,8)];for(let offset=8;offset+12<=bytes.length;){const length=view.getUint32(offset),type=String.fromCharCode(...bytes.subarray(offset+4,offset+8)),end=offset+12+length;if(type!=='pHYs')out.push(bytes.slice(offset,end));if(type==='IHDR')out.push(chunk);offset=end;}
 return new Blob(out,{type:'image/png'});
}
