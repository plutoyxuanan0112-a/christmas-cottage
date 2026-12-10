import {THREE,v} from './engine';
import {ArrayBufferTarget,Muxer} from 'mp4-muxer';
import {makeHolidayAudio,renderHolidayAudio} from './holiday-audio';
export function renderCapture(scene,renderer,currentCamera,shotCamera,width,height,hidden=[],liveScene=scene){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const size=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio(),visibility=hidden.filter(Boolean).map(o=>[o,o.visible]),pointSizes=new Map();
 if(shotCamera.isOrthographicCamera)scene.traverse(o=>{if(o.isPoints&&o.material.isPointsMaterial&&!pointSizes.has(o.material)){pointSizes.set(o.material,o.material.size);o.material.size*=height/(shotCamera.top-shotCamera.bottom);}});
 try{visibility.forEach(([o])=>o.visible=false);renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.shadowMap.needsUpdate=true;renderer.render(scene,shotCamera);canvas.getContext('2d').drawImage(renderer.domElement,0,0,width,height);}
 finally{pointSizes.forEach((value,mat)=>mat.size=value);visibility.forEach(([o,visible])=>o.visible=visible);renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);renderer.shadowMap.needsUpdate=true;renderer.render(liveScene,currentCamera);}
 return canvas;
}
export function treeCamera(tree,gifts,aspect){
 const x=tree.root.position.x;
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,.05,40);
 cam.position.set(x,2.55,8.6);cam.lookAt(v(x,1.57,tree.root.position.z));cam.updateMatrixWorld(true);
 const bounds=new THREE.Box3(),matrix=new THREE.Matrix4(),box=new THREE.Box3(),padding=aspect<.65?.14:.20;
 for(const root of [tree.root,gifts.root]){
  root.updateWorldMatrix(true,true);
  root.traverseVisible(o=>{
   if(!(o.isMesh||o.isPoints)||!o.material.visible||o.material.transparent&&o.material.opacity<=0||o.isInstancedMesh&&!o.count)return;
   const data=o.isInstancedMesh?o:o.geometry;
   data.computeBoundingBox();
   if(!data.boundingBox||data.boundingBox.isEmpty())return;
   matrix.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
   bounds.union(box.copy(data.boundingBox).applyMatrix4(matrix));
  });
 }
 const size=bounds.getSize(v()),center=bounds.getCenter(v());
 const halfWidth=Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))+padding/2;
 const width=Math.max(halfWidth*2,(size.y+padding)*aspect),height=width/aspect;
 cam.left=-width/2;cam.right=width/2;cam.bottom=center.y-height/2;cam.top=center.y+height/2;cam.updateProjectionMatrix();return cam;
}

const width=720,height=1280,fps=24,duration=5000;
const videoConfig={codec:'avc1.42001f',width,height,framerate:fps,bitrate:3600000,avc:{format:'avc'},latencyMode:'realtime'};
const audioConfig={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:1,bitrate:96000};
const videoTypes=['video/mp4;codecs="avc1.42001f,mp4a.40.2"','video/mp4;codecs="avc1,mp4a"','video/mp4','video/webm;codecs="vp8,opus"','video/webm'];
const videoType=mp4Only=>videoTypes.find(type=>(!mp4Only||type.startsWith('video/mp4'))&&globalThis.MediaRecorder?.isTypeSupported?.(type));
const codecs=()=>window.VideoEncoder&&window.AudioEncoder&&window.VideoFrame&&window.AudioData&&window.OfflineAudioContext;
export const canRecordTree=(mp4Only=false)=>!!(codecs()||HTMLCanvasElement.prototype.captureStream&&(window.AudioContext||window.webkitAudioContext)&&videoType(mp4Only));
function checkAbort(signal){if(signal.aborted||document.hidden)throw new DOMException('Recording cancelled','AbortError');}
function nextFrame(signal){
 return new Promise((resolve,reject)=>{
  const abort=()=>{cancelAnimationFrame(frame);reject(new DOMException('Recording cancelled','AbortError'));};
  const frame=requestAnimationFrame(now=>{signal.removeEventListener('abort',abort);resolve(now);});
  signal.addEventListener('abort',abort,{once:true});
 });
}
function treeShot({scene,renderer,currentCamera,tree,gifts,hidden},canvas){
 const {width,height}=canvas,cam=treeCamera(tree,gifts,width/height),context=canvas.getContext('2d',{alpha:false});
 const size=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio(),exposure=renderer.toneMappingExposure,currentSize=new THREE.Vector2();
 const visibility=hidden.map(o=>[o,o.visible]),pointSizes=new Map(),start=performance.now();
 visibility.forEach(([o])=>o.visible=false);
 scene.traverse(o=>{if(o.isPoints&&o.material.isPointsMaterial&&!pointSizes.has(o.material)){pointSizes.set(o.material,o.material.size);o.material.size*=height/(cam.top-cam.bottom);}});
 tree.playShowcase(false,start,true);
 return {
  draw(elapsed){
   const t=Math.min(1,elapsed/duration);cam.zoom=.93+.07*t*t*(3-2*t);cam.updateProjectionMatrix();
   if(renderer.getPixelRatio()!==1)renderer.setPixelRatio(1);
   renderer.getSize(currentSize);if(currentSize.x!==width||currentSize.y!==height)renderer.setSize(width,height,false);
   renderer.toneMappingExposure=exposure*(.45+.55*Math.min(1,Math.max(0,(elapsed-350)/1250)));
   tree.tick(start+elapsed);renderer.render(scene,cam);context.drawImage(renderer.domElement,0,0,width,height);
  },
  close(){
   tree.endShowcase();tree.tick(performance.now());
   pointSizes.forEach((value,mat)=>mat.size=value);visibility.forEach(([o,visible])=>o.visible=visible);
   renderer.toneMappingExposure=exposure;renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false);
   renderer.shadowMap.needsUpdate=true;renderer.render(scene,currentCamera);
  }
 };
}
export async function previewTree(options,canvas,signal){
 let music,shot;
 try{
  try{music=await makeHolidayAudio(true);}catch{}
  checkAbort(signal);shot=treeShot(options,canvas);shot.draw(0);music?.play();
  const start=performance.now();
  for(let elapsed=0;elapsed<duration;){
   const now=await nextFrame(signal);checkAbort(signal);elapsed=now-start;shot.draw(Math.min(duration,Math.max(0,elapsed)));
  }
 }finally{shot?.close();music?.stop();}
}

async function encodeTree(options,canvas,signal,video,audio){
 const target=new ArrayBufferTarget(),mux=new Muxer({target,video:{codec:'avc',width,height},audio:{codec:'aac',sampleRate:48000,numberOfChannels:1},fastStart:'in-memory'});
 let failure,shot,ve,ae;
 const guard=()=>{checkAbort(signal);if(failure)throw failure;};
 const onError=err=>failure=err;
 try{
  const pcm=(await renderHolidayAudio(duration/1000)).getChannelData(0);guard();
  ve=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta);}catch(e){onError(e);}},error:onError});
  ae=new AudioEncoder({output:(chunk,meta)=>{try{mux.addAudioChunk(chunk,meta);}catch(e){onError(e);}},error:onError});
  ve.configure(video);ae.configure(audio);
  for(let i=0;i<pcm.length;i+=1024){
   const data=new AudioData({format:'f32-planar',sampleRate:48000,numberOfChannels:1,numberOfFrames:Math.min(1024,pcm.length-i),timestamp:Math.round(i*1e6/48000),data:pcm.subarray(i,i+1024)});
   try{ae.encode(data);}finally{data.close();}
  }
  shot=treeShot(options,canvas);
  for(let i=0;i<fps*duration/1000;i++){
   guard();
   shot.draw(i*1000/fps);
   const timestamp=Math.round(i*1e6/fps),frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp});
   try{ve.encode(frame,{keyFrame:i%fps===0});}finally{frame.close();}
   if(i%2===1)await nextFrame(signal);
   while(ve.encodeQueueSize>4){guard();await nextFrame(signal);}
  }
  await Promise.all([ve.flush(),ae.flush()]);guard();mux.finalize();
  return new Blob([target.buffer],{type:'video/mp4'});
 }finally{if(ve&&ve.state!=='closed')ve.close();if(ae&&ae.state!=='closed')ae.close();shot?.close();}
}
export async function recordTree(options){
 const {signal,mp4Only=false}=options,type=videoType(mp4Only);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 let pendingMusic,blob;
 if(type){
  pendingMusic=makeHolidayAudio().catch(()=>null);
 }
 try{
  if(codecs()){
   try{
    const [video,audio]=await Promise.all([VideoEncoder.isConfigSupported(videoConfig),AudioEncoder.isConfigSupported(audioConfig)]);
    if(video.supported&&audio.supported)blob=await encodeTree(options,canvas,signal,video.config,audio.config);
   }catch(error){checkAbort(signal);if(!type)throw error;}
  }
  if(!blob)blob=await recordStream(options,canvas,type,await pendingMusic);
  checkAbort(signal);
  if(!blob.size)throw new Error('Empty video');
  return new File([blob],`我的圣诞树.${blob.type==='video/mp4'?'mp4':'webm'}`,{type:blob.type});
 }finally{pendingMusic?.then(music=>music?.stop());}
}
async function recordStream(options,canvas,type,music){
 const {signal}=options;
 if(!type)throw new Error('Video encoder unavailable');
 if(!music)throw new Error('Audio encoder unavailable');
 const buffers=[];
 const stream=canvas.captureStream(fps);
 let recorder,frame,abort,deadline,fail,shot;
 try{
  checkAbort(signal);
  shot=treeShot(options,canvas);shot.draw(0);
  stream.addTrack(music.track);
  recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3600000,audioBitsPerSecond:96000});
  const finished=new Promise((resolve,reject)=>{
   recorder.ondataavailable=e=>{if(e.data.size)buffers.push(e.data);};
   recorder.onerror=e=>reject(e.error||new Error('Video recording failed'));
   recorder.onstop=()=>resolve(new Blob(buffers,{type:(buffers[0]?.type||type).split(';')[0]}));
   fail=error=>{reject(error);if(recorder.state!=='inactive')recorder.stop();};
   abort=()=>fail(new DOMException('Recording cancelled','AbortError'));
   signal.addEventListener('abort',abort,{once:true});
   deadline=setTimeout(()=>fail(new Error('Video recording timed out')),20000);
  });
  const start=performance.now();
  const render=now=>{
   if(recorder.state!=='recording')return;
   try{checkAbort(signal);const elapsed=now-start;if(elapsed>=duration)recorder.stop();else{shot.draw(elapsed);frame=requestAnimationFrame(render);}}
   catch(error){fail(error);}
  };
  try{recorder.start();}catch(error){fail(error);return await finished;}
  music.play();shot.draw(0);frame=requestAnimationFrame(render);
  return await finished;
 }finally{
  clearTimeout(deadline);cancelAnimationFrame(frame);if(abort)signal.removeEventListener('abort',abort);
  if(recorder&&recorder.state!=='inactive')recorder.stop();stream.getTracks().forEach(t=>t.stop());
  shot?.close();
 }
}
