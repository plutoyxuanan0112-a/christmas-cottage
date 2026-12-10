import SOURCE from './assets/Rain-Differences.mp3?inline';
export const TRACK='Rain – Differences';

export function createAmbience(){
 const audio=new Audio(SOURCE);audio.loop=true;audio.preload='none';audio.volume=.46;
 let enabled=false,gain,context,volume=.46,requested=false;
 function setDucked(ducked){
  volume=ducked?.16:.46;
  if(gain){gain.gain.setTargetAtTime(volume,context.currentTime,.14);}else{audio.volume=volume;}
 }
 async function apply(force){
  if(force){
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!context&&Audio){try{context=new Audio();gain=context.createGain();gain.gain.value=volume;context.createMediaElementSource(audio).connect(gain).connect(context.destination);audio.volume=1;}catch{if(!gain)context=null;}}
    await Promise.all([audio.play(),context&&context.state!=='running'?context.resume():Promise.resolve()]);
    enabled=true;
   }
   catch(error){requested=enabled=false;audio.pause();throw new Error(`无法播放 ${TRACK}`,{cause:error});}
  }else{audio.pause();enabled=false;}
  return enabled;
 }
 function toggle(force=!(requested&&!audio.paused)){
  requested=force;return apply(force);
 }
 function recover(){if(requested&&!document.hidden)apply(true).catch(()=>{});}
 document.addEventListener('visibilitychange',recover);
 window.addEventListener('pageshow',recover);
 audio.addEventListener('error',()=>{enabled=false;});
 return {toggle,setDucked,state:()=>({enabled,track:TRACK,playing:!audio.paused,currentTime:audio.currentTime,volume})};
}
