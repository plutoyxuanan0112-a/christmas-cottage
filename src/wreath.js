import {THREE,v,mesh,tube,material,random,gold} from './engine';
import {styledBow,mergeStatic} from './decorations';
export function wreathModel(style='classic'){
 const root=new THREE.Group(),leaf=material(style==='frost'?'#8a9f8c':'#294632',.94),dark=material('#1d3728',.98);
 mesh(new THREE.TorusGeometry(.36,.059,10,64),dark,root);
 const needleGeo=new THREE.ConeGeometry(.024,.125,4);for(let i=0;i<150;i++){const a=i/150*Math.PI*2,r=.35+Math.sin(i*7.5)*.048;const p=mesh(needleGeo,i%3===0?dark:leaf,root,[Math.sin(a)*r,Math.cos(a)*r,.045+Math.cos(i*4)*.028]);p.rotation.set(.4*Math.sin(i),.3,-a+.65);if(style==='frost'&&i%3===0){const frost=mesh(new THREE.ConeGeometry(.026,.035,4),material('#dfdfc9',.98),root,[Math.sin(a)*r,Math.cos(a)*r+.04,.075]);frost.rotation.z=-a+.6;}}
 for(let i=0;i<(style==='berries'?22:10);i++){const a=i/(style==='berries'?22:10)*Math.PI*2;const mat=style==='berries'?material('#83283b',.43):gold;mesh(new THREE.SphereGeometry(style==='berries'?.019:.025,12,8),mat,root,[Math.sin(a)*.36,Math.cos(a)*.36,.105]);if(style==='berries')for(let q=0;q<2;q++)mesh(new THREE.SphereGeometry(.016,10,7),mat,root,[Math.sin(a)*.36+.023*q,Math.cos(a)*.36-.027,.10]);}
 const frost=material('#e0dfd0',.94);
 for(let i=0;i<58;i++){const a=i*2.39996,r=.31+(i%6)*.024;const n=mesh(new THREE.ConeGeometry(.015,.070+(i%3)*.012,5),frost,root,[Math.sin(a)*r,Math.cos(a)*r,.083+Math.sin(i)*.023]);n.rotation.z=-a+.35;}
 styledBow(root,[0,.22,.14],style==='ribbon'?.19:.155,style==='gold'?'gold':style==='frost'?'cream':'wine','long');
 if(style==='gold'){const pts=[];for(let i=0;i<80;i++){const a=i/79*Math.PI*2;pts.push(v(Math.sin(a)*(.36+Math.sin(i*.62)*.065),Math.cos(a)*(.36+Math.sin(i*.62)*.065),.10));}tube(root,pts,.006,gold,80);}
 mergeStatic(root);return root;
}
export function createWreath(scene,saved,onChange){let style=['classic','berries','gold','frost','ribbon'].includes(saved.wreathStyle)?saved.wreathStyle:'classic',model;const root=new THREE.Group();root.position.set(1.16,2.86,-2.025);root.scale.setScalar(1.36);scene.add(root);let angle=0,velocity=0;
 const proxy=mesh(new THREE.CylinderGeometry(.49,.49,.18,32),new THREE.MeshBasicMaterial({visible:false}),root);proxy.rotation.x=Math.PI/2;proxy.castShadow=false;proxy.userData.explore='wreath';
 function rebuild(){if(model)root.remove(model);model=wreathModel(style);root.add(model);}rebuild();
 return {root,proxy,point:()=>root.position.clone(),style:()=>style,setStyle:s=>{style=s;rebuild();velocity+=.7;onChange();},interact:()=>velocity+=1.0,serialize:()=>({wreathStyle:style}),tick:(dt,t)=>{const steps=Math.max(1,Math.ceil(dt/.025)),h=dt/steps;for(let i=0;i<steps;i++){velocity+=(-20*angle-2.6*velocity)*h;angle+=velocity*h;}model.rotation.z=angle;model.rotation.y=angle*.15;}};
}
