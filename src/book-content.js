import reveillon from './assets/book/noel-reveillon.jpg';
import sapin from './assets/book/noel-sapin.jpg';
import bredele from './assets/book/noel-bredele.jpg';
import buche from './assets/book/noel-buche.jpg';
import santons from './assets/book/noel-santons.jpg';
import marche from './assets/book/noel-marche.jpg';
import serifURL from './assets/CormorantGaramond-Regular.ttf';
import italicURL from './assets/CormorantGaramond-Italic.ttf';
import scriptURL from './assets/Parisienne-Regular.ttf';

export const bookEntries=[
 {title:'La nuit du réveillon',caption:'Une place pour chacun',image:reveillon,paragraphs:[
  'Le soir du 24 décembre, la table devient le cœur de la maison. On déplie le linge, on rapproche les chaises, on apporte les plats que la famille aime retrouver. En France, ce long repas de fête porte un nom : le réveillon.',
  'Le menu change d’une région à l’autre, parfois d’une maison à la suivante. Ce qui demeure, c’est le temps offert à ceux qui sont là : une assiette encore chaude, une histoire reprise, une conversation qui se prolonge dans la nuit.'
 ]},
 {title:'Les trésors du sapin',caption:'De branche en branche',image:sapin,paragraphs:[
  'Décorer le sapin, c’est ouvrir une petite boîte de souvenirs. Une boule de verre rejoint un cœur de bois ; un ruban retrouve sa branche. En Alsace, les décorations artisanales prolongent ce geste familier, tandis que les verriers de Meisenthal perpétuent l’art des boules soufflées.',
  'On accroche les pièces fragiles avec soin, puis on recule pour regarder. L’arbre n’a pas besoin d’être parfait. Ses ornements réunissent des années différentes, et la lumière leur donne, pour quelques soirs, une même douceur.'
 ]},
 {title:'Le parfum des bredele',caption:'Les douceurs de l’Alsace',image:bredele,paragraphs:[
  'À l’approche de Noël, les cuisines alsaciennes se remplissent du parfum des bredele. Ces petits biscuits se préparent en famille : on étale la pâte, on découpe des étoiles, on surveille la couleur des bords. Chaque maison garde ses recettes et ses préférences.',
  'Une fois refroidis, les biscuits rejoignent une boîte en métal. On la rouvrira pour les visiteurs ; on en glissera quelques-uns dans un sachet à offrir. Noël commence aussi de cette manière, avec de la farine sur les mains et quelque chose de bon à partager.'
 ]},
 {title:'La bûche de Noël',caption:'Du foyer à la table',image:buche,paragraphs:[
  'Avant de devenir un dessert, la bûche appartenait au foyer. Une grande pièce de bois brûlait pendant la veillée ; autour du feu, on chantait et l’on racontait des histoires. Le gâteau de Noël en conserve aujourd’hui la silhouette.',
  'Sur la table, le chocolat dessine une écorce, le sucre rappelle le givre, de petits champignons de meringue peuplent ce paysage miniature. On coupe la première tranche et la spirale apparaît. Le feu a changé de forme, mais la bûche accompagne encore le plaisir d’être réunis.'
 ]},
 {title:'Un village de santons',caption:'La Provence en miniature',image:santons,paragraphs:[
  'En Provence, la crèche accueille tout un village. Aux personnages de la Nativité se mêlent le berger, le boulanger, la marchande et le ravi. Ces santons de terre cuite sont modelés, moulés, séchés, cuits, puis peints à la main.',
  'On les installe parmi la mousse et les petites maisons, en cherchant la place de chacun. Un personnage acheté à la foire rejoint ceux des années passées. Ainsi, de Noël en Noël, le paysage s’agrandit : il raconte autant la fête que les métiers et les gestes de la Provence.'
 ]},
 {title:'Sous les lumières',caption:'Un soir au marché de Noël',image:marche,paragraphs:[
  'À Strasbourg, les chalets du marché de Noël animent les places, et le grand sapin veille sur la place Kléber. Dans les rues illuminées, on s’arrête devant les décorations artisanales ; un parfum de cannelle et de biscuits chauds accompagne la promenade.',
  'On choisit un petit cadeau, on se réchauffe les mains, on lève les yeux vers les façades. Le marché se découvre sans hâte. Entre les étals et les lumières, la ville offre un lieu où préparer la fête ensemble, bien avant de rentrer à la maison.'
 ]}
];

export async function loadBookFonts(){
 const faces=[
  new FontFace('Cottage Garamond',`url(${serifURL})`),
  new FontFace('Cottage Garamond',`url(${italicURL})`,{style:'italic',weight:'500'}),
  new FontFace('Cottage Parisienne',`url(${scriptURL})`)
 ];
 await Promise.all(faces.map(async face=>document.fonts.add(await face.load())));
}
function linesFor(x,text,width){
 const words=text.split(/\s+/),lines=[];let line='';
 for(const word of words){const next=line?line+' '+word:word;if(line&&x.measureText(next).width>width){lines.push(line);line=word;}else line=next;}
 if(line)lines.push(line);return lines;
}
export function bookPageCanvas(index,left,images){
 const c=document.createElement('canvas');c.width=800;c.height=1060;const x=c.getContext('2d'),entry=bookEntries[index];
 x.fillStyle='#f2e7d0';x.fillRect(0,0,800,1060);
 for(let i=0;i<4000;i++){x.fillStyle=i%2?'#bca68108':'#fff8e614';x.fillRect((i*193)%800,(i*277)%1060,2,2);}
 const grad=x.createLinearGradient(left?800:0,0,left?720:80,0);grad.addColorStop(0,'#66432423');grad.addColorStop(1,'#66432400');x.fillStyle=grad;x.fillRect(0,0,800,1060);
 x.strokeStyle='#b99b6466';x.lineWidth=1;x.strokeRect(37,37,726,986);
 if(left){
  const img=images[index],cw=660,ch=830,scale=Math.max(cw/img.width,ch/img.height),sw=cw/scale,sh=ch/scale;
  x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,70,64,cw,ch);
  x.textAlign='center';x.fillStyle='#715a41';x.font='500 italic 35px "Cottage Garamond"';x.fillText(entry.caption,400,960);
 }else{
  x.fillStyle='#9c7950';x.font='21px "Cottage Garamond"';x.textAlign='center';x.fillText('CHRONIQUES DE NOËL',400,115);
  let titleSize=65;x.font=`${titleSize}px "Cottage Parisienne"`;while(x.measureText(entry.title).width>642){titleSize--;x.font=`${titleSize}px "Cottage Parisienne"`;}
  x.fillStyle='#65432e';x.fillText(entry.title,400,213);
  x.strokeStyle='#aa8a5766';x.beginPath();x.moveTo(324,250);x.lineTo(476,250);x.stroke();
  x.fillStyle='#514332';x.textAlign='left';
  let size=39,paragraphs,leading,total;
  do{x.font=`${size}px "Cottage Garamond"`;paragraphs=entry.paragraphs.map(text=>linesFor(x,text,616));leading=size*1.22;total=paragraphs.reduce((n,p)=>n+p.length*leading,0)+26;if(total<=654||size<=33)break;size--;}while(true);
  let y=322;for(const lines of paragraphs){for(const line of lines){x.fillText(line,92,y);y+=leading;}y+=26;}
  c.dataset.textBottom=String(y-leading-26);c.dataset.fontSize=String(size);
 }
 return c;
}
