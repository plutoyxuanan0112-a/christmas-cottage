function schedule(context,output,time){
 function bell(note,time,length,volume){
  const tone=440*2**((note-69)/12);
  for(const [ratio,level] of [[1,1],[2,.20],[3.01,.08]]){
   const oscillator=context.createOscillator(),gain=context.createGain();
   oscillator.frequency.value=tone*ratio;gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(volume*level,time+.012);gain.gain.exponentialRampToValueAtTime(.0001,time+length);
   oscillator.connect(gain);gain.connect(output);oscillator.start(time);oscillator.stop(time+length+.025);
  }
 }
  const beat=.29;
  for(const [i,n] of [[0,76],[1,76],[2,76],[4,76],[5,76],[6,76],[8,76],[9,79],[10,72],[11,74],[12,76]]){
   bell(n,time+i*beat,i===12?1.05:.54,.145);
  }
  for(const [i,n] of [[0,48],[2,55],[4,48],[6,55],[8,48],[10,55],[12,48]])bell(n,time+i*beat,.72,.078);
}
export async function makeHolidayAudio(audible=false){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw new Error('Audio encoder unavailable');
 const context=new Audio(),output=audible?context.destination:context.createMediaStreamDestination();
 const stop=()=>{output.stream?.getTracks().forEach(track=>track.stop());return context.close().catch(()=>{});};
 try{
  await context.resume();
  if(context.state!=='running')throw new Error('Audio session unavailable');
 }catch(error){await stop();throw error;}
 return {track:output.stream?.getAudioTracks()[0],stop,play:()=>schedule(context,output,context.currentTime+.13)};
}
export function renderHolidayAudio(seconds){
 const context=new OfflineAudioContext(1,Math.round(48000*seconds),48000);
 schedule(context,context.destination,.13);
 return context.startRendering();
}
