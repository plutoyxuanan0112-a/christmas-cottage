import {THREE,mesh,box,cylinder,material,tube,v,bow} from './engine';
import {mergeStatic} from './decorations';
export const characterStyles=[['ip-belle','贝儿'],['ip-cinnamon','玉桂狗'],['ip-kitty','凯蒂猫'],['ip-kuromi','库洛米'],['ip-melody','美乐蒂'],['ip-purin','布丁狗'],['ip-pochacco','帕恰狗'],['ip-keroppi','可洛比'],['ip-badtz','酷企鹅'],['ip-sam','山姆企鹅']];
export function characterModel(id='ip-belle'){
 const g=new THREE.Group(),white=material('#fff1da',.8),pink=material('#d68c9f',.72),dark=material('#302c39',.64),brown=material('#8e6147',.82),yellow=material('#ecd08a',.74),blue=material('#83b7c5',.72),green=material('#96b578',.76),red=material('#a54351',.74);
 const ball=(m,x,y,z,sx,sy,sz)=>{const o=mesh(new THREE.SphereGeometry(1,28,20),m,g,[x,y,z]);o.scale.set(sx,sy,sz);return o;};
 const ear=(m,x,y,sx,sy,rz=0)=>{const o=ball(m,x,y,0,sx,sy,.09);o.rotation.z=rz;};
 if(id==='ip-belle'){
  const skin=material('#f0c7a2',.77),hair=material('#693a28',.65),dress=material('#dca839',.48),edge=material('#f5d278',.55);
  const skirt=mesh(new THREE.CylinderGeometry(.080,.225,.39,48),dress,g,[0,.218,0]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(edge,Math.cos(a)*.143,.183,Math.sin(a)*.143,.08,.165,.067);}
  ball(dress,0,.433,0,.085,.12,.065);
  cylinder(g,.037,.044,.09,skin,[0,.541,0],24);
  ball(hair,0,.679,-.041,.168,.196,.139);
  for(const s of [-1,1]){ball(hair,s*.125,.539,-.057,.070,.177,.071);ball(skin,s*.149,.665,.007,.026,.041,.033);}
  ball(skin,0,.679,.028,.145,.160,.131);
  ball(hair,0,.860,-.058,.085,.075,.072);
  ball(hair,-.077,.806,.025,.100,.061,.101).rotation.z=.38;ball(hair,.090,.795,.019,.071,.081,.10).rotation.z=-.35;
  for(const s of [-1,1]){
   ball(white,s*.062,.697,.148,.031,.037,.012);ball(brown,s*.061,.696,.160,.019,.024,.007);ball(dark,s*.060,.696,.167,.009,.018,.004);ball(white,s*.054,.707,.173,.005,.007,.003);
   tube(g,[v(s*.031,.744,.145),v(s*.062,.754,.149),v(s*.092,.744,.139)],.005,hair,12);
   ball(edge,s*.150,.628,.028,.015,.022,.014);
   ball(skin,s*.118,.451,.006,.032,.095,.035).rotation.z=s*.40;
   ball(edge,s*.151,.367,.028,.028,.081,.031).rotation.z=s*.24;
   ball(edge,s*.057,.505,.045,.075,.027,.045).rotation.z=s*.22;
   tube(g,[v(0,.278,.201),v(s*.11,.240,.191),v(s*.202,.278,.092)],.015,edge,24);
  }
  ball(skin,0,.658,.166,.018,.026,.015);ball(pink,0,.614,.140,.032,.009,.009);ball(edge,0,.430,.073,.024,.031,.018);
  mergeStatic(g);g.name='贝儿 · 金色礼裙';g.userData.character=id;return g;
 }
 const tone=id==='ip-purin'?yellow:id==='ip-keroppi'?green:id==='ip-badtz'?dark:id==='ip-sam'?blue:white;
 const bodyTone=['ip-kuromi','ip-badtz'].includes(id)?dark:id==='ip-melody'?pink:tone;
 ball(bodyTone,0,.25,0,.19,.23,.15);
 ball(tone,0,.54,.01,.255,.205,.18);
 for(const s of [-1,1]){ball(bodyTone,s*.20,.29,0,.065,.13,.075).rotation.z=s*.4;ball(tone,s*.105,.067,.052,.087,.064,.10);}
 if(id==='ip-cinnamon'){ear(white,-.36,.51,.19,.087,.25);ear(white,.36,.51,.19,.087,-.25);tube(g,[v(-.05,.477,.186),v(-.024,.457,.194),v(0,.472,.195),v(.023,.457,.194),v(.05,.477,.186)],.006,blue);}
 if(id==='ip-kitty'){for(const s of [-1,1]){const e=mesh(new THREE.ConeGeometry(.096,.16,3),white,g,[s*.17,.72,0]);e.rotation.y=Math.PI/2;for(const dy of [-.026,.015,.054])tube(g,[v(s*.19,.50+dy,.145),v(s*.29,.50+dy*1.4,.15)],.004,dark,8);}bow(g,[.17,.70,.15],.065,red);}
 if(id==='ip-kuromi'||id==='ip-melody'){
  ball(id==='ip-kuromi'?dark:pink,0,.565,-.018,.27,.22,.18);ball(white,0,.525,.112,.21,.15,.11);
  for(const s of [-1,1]){
   if(id==='ip-kuromi'){const e=mesh(new THREE.ConeGeometry(.10,.30,3),dark,g,[s*.19,.82,0]);e.rotation.z=-s*.33;ball(pink,s*.237,.95,0,.035,.035,.035);}
   else ear(pink,s*.14,.81,.084,.25,-s*.15);
  }
  if(id==='ip-kuromi'){ball(pink,0,.682,.154,.046,.04,.022);box(g,.054,.03,.018,pink,[0,.648,.164],.01);for(const s of [-1,1])ball(dark,s*.018,.686,.173,.011,.013,.006);}
  else bow(g,[-.17,.71,.12],.06,white);
 }
 if(id==='ip-purin'){ear(yellow,-.26,.49,.09,.16,-.22);ear(yellow,.26,.49,.09,.16,.22);ball(brown,0,.737,-.013,.20,.055,.15);ball(brown,0,.791,-.01,.024,.03,.023);}
 if(id==='ip-pochacco'){ear(dark,-.235,.55,.075,.17,-.22);ear(dark,.235,.55,.075,.17,.22);ball(red,0,.25,.015,.188,.11,.153);}
 if(id==='ip-keroppi'){for(const s of [-1,1]){ball(white,s*.13,.685,.082,.116,.12,.10);ball(dark,s*.105,.692,.174,.033,.043,.015);}ball(red,0,.25,.013,.193,.12,.154);for(const x of [-.12,-.04,.04,.12])box(g,.031,.14,.013,white,[x,.25,.164],.006);}
 if(id==='ip-badtz'||id==='ip-sam'){
  ball(white,0,.24,.126,.13,.15,.037);
  for(const s of [-1,1]){ball(white,s*.087,.56,.167,.066,.073,.023);ball(dark,s*.079,.564,.19,.020,.033,.009);ball(yellow,s*.103,.05,.09,.096,.038,.11);}
  ball(yellow,0,.468,.188,.079,.041,.055);
  if(id==='ip-badtz')for(const x of [-.15,-.075,0,.075,.15]){const spike=mesh(new THREE.ConeGeometry(.075,.15,3),dark,g,[x,.76-Math.abs(x)*.2,0]);spike.rotation.z=-x*2;}
  else {cylinder(g,.14,.14,.02,white,[0,.743,0],32);cylinder(g,.097,.12,.08,white,[0,.78,0],32);bow(g,[0,.37,.165],.055,pink);}
 }else if(id!=='ip-keroppi'){
  for(const s of [-1,1])ball(id==='ip-cinnamon'?blue:dark,s*.089,.548,.193,.021,.029,.016);
  if(id!=='ip-cinnamon')ball(id==='ip-kitty'?yellow:brown,0,.492,.217,.027,.019,.018);
 }
 if(!['ip-badtz','ip-sam','ip-kitty'].includes(id))for(const s of [-1,1])ball(pink,s*.155,.485,.162,.036,.018,.016);
 mergeStatic(g);g.name=characterStyles.find(s=>s[0]===id)?.[1]||id;g.userData.character=id;return g;
}
