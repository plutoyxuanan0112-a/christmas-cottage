import {THREE,v,mesh,box,tube,material,contactShadow} from './engine';
import {styledBow,mergeStatic,fabricMaterial} from './decorations';
import {textile} from './color-system';
const sphere=new THREE.SphereGeometry(1,22,14);
const plush=(parent,pos,size,mat)=>{const m=mesh(sphere,mat,parent,pos);m.scale.set(...size);return m;};
export function catModel(theme={}){
 const t={fur:'#f2eadb',hat:'none',clothes:'none',bow:'none',clothesColor:'wine',bowColor:'cream',...theme};
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);
 const fur=material(t.fur,.95),pink=material('#dba8a2',.93),inner=material('#d0b4a5',.98),dark=material('#4b4038',.92);
 plush(body,[0,.24,0],[.19,.21,.30],fur);plush(body,[0,.30,.15],[.16,.17,.17],fur);
 const head=new THREE.Group();body.add(head);head.position.set(0,.37,.25);plush(head,[0,0,0],[.162,.145,.14],fur);
 for(const s of [-1,1]){const ear=mesh(new THREE.ConeGeometry(.078,.145,3,1),fur,head,[s*.102,.127,-.006]);ear.rotation.y=Math.PI/3;ear.rotation.z=s*-.18;const pinkEar=mesh(new THREE.ConeGeometry(.046,.103,3,1),inner,head,[s*.102,.134,.024]);pinkEar.rotation.y=Math.PI/3;pinkEar.rotation.z=s*-.18;plush(head,[s*.048,-.041,.113],[.052,.039,.028],fur);}
 plush(head,[0,-.023,.143],[.019,.013,.011],pink);
 const eyes=[];for(const s of [-1,1]){const eye=new THREE.Group();head.add(eye);eye.position.set(s*.064,.014,.117);plush(eye,[0,0,0],[.023,.028,.009],material('#9b9a68',.56));plush(eye,[0,0,.008],[.007,.021,.003],dark);plush(eye,[.006,.009,.011],[.004,.005,.002],material('#fff4dc',.4));eyes.push(eye);}
 const eyelids=new THREE.Group();head.add(eyelids);for(const s of [-1,1]){tube(eyelids,[v(s*.090,.014,.124),v(s*.063,.004,.137),v(s*.039,.012,.130)],.0028,dark,10);for(let i=0;i<3;i++)tube(head,[v(s*.055,-.037+i*.014,.135),v(s*.18,-.024+i*.019,.117),v(s*.23,-.027+i*.027,.088)],.001,material('#c9baaa',.97),8);}
 const legs=[];for(const z of [-.19,.19])for(const s of [-1,1]){const leg=new THREE.Group();body.add(leg);leg.position.set(s*.12,.18,z);plush(leg,[0,-.065,0],[.048,.10,.056],fur);plush(leg,[0,-.138,.025],[.056,.032,.077],fur);legs.push(leg);}
 const tail=new THREE.Group();body.add(tail);tail.position.set(.03,.22,-.245);tube(tail,[v(),v(.06,.06,-.12),v(.16,.08,-.23),v(.22,.17,-.24),v(.19,.23,-.22)],.033,fur,22);
 const outfit=new THREE.Group();body.add(outfit);
 if(t.clothes==='sweater'){plush(outfit,[0,.25,-.035],[.197,.194,.25],fabricMaterial(textile(t.clothesColor).color.getStyle()));const collar=mesh(new THREE.TorusGeometry(.128,.018,8,32),textile(t.clothesColor),outfit,[0,.32,.14]);collar.rotation.x=Math.PI/2.2;}
 if(t.clothes==='cape'){const cape=mesh(new THREE.SphereGeometry(1,24,14,0,Math.PI*2,0,Math.PI*.57),textile(t.clothesColor),outfit,[0,.32,-.045]);cape.scale.set(.226,.12,.29);cape.rotation.x=-.15;}
 if(t.bow!=='none')styledBow(outfit,[0,.24,.236],.035,t.bowColor,t.bow);
 if(t.hat==='santa'){const h=new THREE.Group();head.add(h);h.position.set(0,.11,0);const cap=mesh(new THREE.ConeGeometry(.145,.25,24),textile('wine'),h,[.017,.11,0]);cap.rotation.z=-.25;const brim=mesh(new THREE.TorusGeometry(.14,.023,8,32),fur,h);brim.rotation.x=Math.PI/2;plush(h,[.05,.236,0],[.033,.035,.033],fur);}
 if(t.hat==='knit'){plush(head,[0,.12,-.012],[.162,.107,.144],fabricMaterial('#d8c7a8'));plush(head,[0,.215,-.01],[.037,.035,.037],fur);}
 if(t.hat==='crown'){const c=new THREE.Group();head.add(c);c.position.set(0,.115,0);const gold=material('#c5a266',.3,.6);const rim=mesh(new THREE.TorusGeometry(.116,.010,6,32),gold,c);rim.rotation.x=Math.PI/2;for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const p=mesh(new THREE.ConeGeometry(.025,.068,3),gold,c,[Math.sin(a)*.115,.035,Math.cos(a)*.115]);p.rotation.y=a;}}
 for(const parent of [body,head,...legs,tail,eyelids]){const group=new THREE.Group();parent.add(group);for(const child of [...parent.children])if(child.isMesh)group.add(child);mergeStatic(group);}
 mergeStatic(outfit);return {root,body,head,legs,tail,eyes,eyelids};
}
export function createCat(scene,saved,onChange){
 let theme={fur:'#f2eadb',hat:'none',clothes:'none',bow:'none',clothesColor:'wine',bowColor:'cream',...saved.catTheme},model;
 const home=v(2.83,.61,.75),floor=v(2.35,.045,1.34),root=new THREE.Group();scene.add(root);root.position.copy(home).add(v(0,.10,0));root.rotation.y=-.60;
 const proxy=mesh(new THREE.BoxGeometry(.55,.65,.72),new THREE.MeshBasicMaterial({visible:false}),root,[0,.20,0]);proxy.castShadow=false;proxy.userData.explore='cat';
 const shadow=contactShadow(scene,.72,.62,[home.x,.615,home.z]);let state='sleep',elapsed=0,walkPhase=0,returning=false,walkStart=floor.clone(),walkEnd=v(2.82,.045,2.40);
 function rebuild(){if(model)root.remove(model.root);model=catModel(theme);root.add(model.root);}rebuild();
 function interact(){if(state==='sleep'){state='wake';elapsed=0;}else if(state==='idle'){state='walk';elapsed=0;returning=!returning;walkStart=root.position.clone();walkEnd=returning?floor.clone():v(2.82,.045,2.40);}else if(state==='walk'){state='idle';elapsed=0;}else model.tail.rotation.y=.8;}
 return {root,proxy,interact,theme:()=>({...theme}),setTheme:patch=>{Object.assign(theme,patch);rebuild();onChange();},serialize:()=>({catTheme:theme}),point:()=>root.localToWorld(v(0,.3,0)),state:()=>state,tick:(dt,t)=>{
 elapsed+=dt;const sleep=state==='sleep',wake=state==='wake'?Math.min(1,elapsed/.75):sleep?0:1;
 if(state==='sleep'||state==='wake')root.position.y=home.y+(1-wake)*.10;model.eyes.forEach(e=>e.visible=wake>.65);model.eyelids.visible=wake<=.65;model.head.rotation.x=(1-wake)*-.33;model.head.position.y=.37-(1-wake)*.085;model.body.rotation.z=(1-wake)*-.08;
 model.body.scale.y=.92-(1-wake)*.12+Math.sin(t*.0018)*.018;model.body.position.y=(1-wake)*-.11;model.legs.forEach(l=>l.rotation.x=(1-wake)*-.75);
 if(state==='wake'&&elapsed>.8){state='jump';elapsed=0;}
 if(state==='jump'){const u=Math.min(1,elapsed/.78),ease=u*u*(3-2*u);root.position.copy(home).lerp(floor,ease);root.position.y+=Math.sin(u*Math.PI)*.26;model.body.rotation.x=Math.sin(u*Math.PI)*.3;model.legs.forEach(l=>l.rotation.x=-Math.sin(u*Math.PI)*.45);if(u===1){state='walk';elapsed=0;model.body.rotation.x=0;}}
 if(state==='walk'){walkPhase+=dt*7;const u=Math.min(1,elapsed/6);root.position.copy(walkStart).lerp(walkEnd,u);root.rotation.y=Math.atan2(walkEnd.x-walkStart.x,walkEnd.z-walkStart.z);model.legs.forEach((l,i)=>l.rotation.x=Math.sin(walkPhase+(i===0||i===3?0:Math.PI))*.35);model.body.position.y=Math.sin(walkPhase*2)*.009;if(u===1){state='idle';elapsed=0;}}
 if(!sleep)model.tail.rotation.y=Math.sin(t*.0026)*.42;else model.tail.rotation.y=.9;
 shadow.position.set(root.position.x,state==='sleep'||state==='wake'?.615:.018,root.position.z);shadow.scale.setScalar(state==='jump'?.82:1);
 }};
}
