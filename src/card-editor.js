import {cardBacks} from './card-backs';
import {cardBackThumbnail,postcardFace,postcardPair,printCardFace} from './postcard';
const $=selector=>document.querySelector(selector);
export function createCardEditor(table,complete){
 const dialog=$('#card-editor');let side='front',renderId=0,finishing=false;
 const host=$('#card-art-options');
 function prepareBacks(){if(host.childElementCount)return;for(const [id,name] of cardBacks){const button=document.createElement('button'),image=new Image(),text=document.createElement('span');button.dataset.cardArt=id;button.setAttribute('aria-label',name);image.src=cardBackThumbnail(id);image.alt='';text.textContent=name;button.append(image,text);button.onclick=()=>{table.setCard({art:id});options();render();};host.append(button);}options();}
 function options(){const state=table.getCard();for(const [attr,key] of [['data-card-style','style'],['data-card-color','color'],['data-card-art','art']])document.querySelectorAll(`[${attr}]`).forEach(b=>b.setAttribute('aria-pressed',b.getAttribute(attr)===state[key]));
  $('#card-count').textContent=`${state.message.length} / 240`;
 }
 const writing=document.createElement('canvas');writing.id='card-writing';writing.className='postcard-face';writing.hidden=true;$('.card-rotator').append(writing);
 async function render(animate=false){const id=++renderId;writing.hidden=true;$('#flip-postcard').classList.remove('writing');try{await document.fonts.load('40px CottageHand');const state=table.getCard(),[front,back]=await Promise.all([postcardFace(state,'front'),postcardFace(state,'back')]);if(id!==renderId)return;$('#card-front').src=front.toDataURL();$('#card-back').src=back.toDataURL();
  if(!animate||!state.message||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  writing.width=front.width;writing.height=front.height;writing.hidden=false;$('#flip-postcard').classList.add('writing');const count=Array.from(state.message).length,duration=Math.min(6000,Math.max(700,count*65)),start=performance.now();
  async function frame(){if(id!==renderId||!dialog.open)return;const progress=Math.min(1,(performance.now()-start)/duration),c=await postcardFace(state,'front',{visibleGlyphs:Math.ceil(count*progress),pen:progress<1});if(id!==renderId)return;writing.getContext('2d').drawImage(c,0,0);if(progress<1)setTimeout(frame,42);else{writing.hidden=true;$('#flip-postcard').classList.remove('writing');}}
  frame();
 }catch{$('#card-status').textContent='图案暂时无法读取，请重新选择';}}
 function setSide(value){side=value;if(side==='back')prepareBacks();$('#flip-postcard').dataset.face=side;$('#flip-postcard').setAttribute('aria-label',side==='front'?'翻到卡片背面':'翻到卡片正面');document.querySelectorAll('[data-card-face]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cardFace===side));document.querySelectorAll('[data-card-panel]').forEach(p=>p.hidden=p.dataset.cardPanel!==side);}
 function open(){options();$('#card-message').value=table.getCard().message;$('#card-status').textContent='';setSide('front');dialog.showModal();render(true);}
 dialog.addEventListener('close',()=>{renderId++;writing.hidden=true;$('#flip-postcard').classList.remove('writing');});
 $('#replay-writing').onclick=()=>{setSide('front');render(true);};
 $('#flip-postcard').onclick=()=>setSide(side==='front'?'back':'front');document.querySelectorAll('[data-card-face]').forEach(b=>b.onclick=()=>setSide(b.dataset.cardFace));
 $('#close-card-editor').onclick=()=>dialog.close();
 $('#download-card-face').onclick=async()=>{try{const face=side,url=URL.createObjectURL(await printCardFace(table.getCard(),face)),a=document.createElement('a');a.href=url;a.download=`christmas-card-${face}-A6.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}catch{$('#card-status').textContent='图片暂时无法保存';}};
 for(const [attr,key] of [['data-card-style','style'],['data-card-color','color']])document.querySelectorAll(`[${attr}]`).forEach(b=>b.onclick=()=>{table.setCard({[key]:b.getAttribute(attr)});options();render();});
 let typingTimer;$('#card-message').oninput=e=>{table.setCard({message:e.target.value});$('#card-count').textContent=`${e.target.value.length} / 240`;clearTimeout(typingTimer);render();typingTimer=setTimeout(()=>{if(dialog.open)render(true);},500);};
 $('#finish-card').onclick=async()=>{if(finishing)return;finishing=true;$('#finish-card').disabled=true;$('#card-status').textContent='正在整理正反面…';
  try{const card=await postcardPair(table.getCard());dialog.close();complete(card);}catch{$('#card-status').textContent='生成失败，请重试';}finally{finishing=false;$('#finish-card').disabled=false;}};
 return {open,state:()=>({open:dialog.open,side})};
}
