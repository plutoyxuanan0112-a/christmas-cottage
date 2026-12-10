import {postcardFace} from './postcard';

export function publicToolURL(){
  const configured=document.querySelector('meta[name="cottage-public-url"]')?.content||'';
  try{
    const u=new URL(configured||location.href);
    if(u.protocol!=='https:'||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(u.hostname))return '';
    u.hash='';u.search='';return u.href;
  }catch{return '';}
}

async function copy(text){
  try{await navigator.clipboard.writeText(text);return true;}catch{
    const input=document.createElement('textarea');
    input.value=text;
    input.style.cssText='position:fixed;left:0;top:0;opacity:.01';
    document.body.append(input);
    input.select();
    const ok=document.execCommand('copy');
    input.remove();
    return ok;
  }
}

export function createNoteShare(){
  return {open:async(canvas,kind,state={})=>{
    const sources=kind==='card'&&state.cardState
      ? await Promise.all([postcardFace(state.cardState,'front'),postcardFace(state.cardState,'back')])
      : [canvas];
    const prepared=await Promise.all(sources.map(c=>new Promise((resolve,reject)=>
      c.toBlob(b=>b?resolve(new File([b],`christmas-cottage-${Date.now()}.png`,{type:'image/png'})):reject(new Error('编码失败')),'image/png')
    )));
    const url=publicToolURL();
    const payload={files:prepared,title:'圣诞小屋',url};
    if(navigator.share){
      try{
        if(navigator.canShare?.({files:prepared})){
          await navigator.share(payload);
        }else{
          await navigator.share({title:'圣诞小屋',url});
        }
      }catch(e){
        if(e.name!=='AbortError'){
          if(url){
            const ok=await copy(url);
            alert(ok?'浏览器不支持直接分享文件，已把链接复制到剪贴板。':'浏览器不支持系统分享，请手动复制地址栏链接。');
          }else{
            alert('浏览器不支持系统分享，请手动复制地址栏链接。');
          }
        }
      }
    }else{
      if(url){
        const ok=await copy(url);
        alert(ok?'已把链接复制到剪贴板。':'请手动复制地址栏链接。');
      }else{
        alert('请手动复制地址栏链接。');
      }
    }
  }};
}
