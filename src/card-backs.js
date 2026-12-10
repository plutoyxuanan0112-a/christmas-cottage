export const cardBacks=[
 ['back-1-1','拼贴星光'],['back-1-2','条纹蝴蝶结'],['back-1-3','蓝色雪夜'],['back-1-4','复古市集'],
 ['back-1-5','圣诞拼贴'],['back-1-6','绿底棋盘'],['back-1-7','圣诞寄语'],['back-1-8','橙色圣诞树'],
 ['back-2-1','红色圣诞夜'],['back-2-2','蓝色松树'],['back-2-3','姜饼拐杖'],['back-2-4','悬挂彩球'],
 ['back-2-5','红色祝福'],['back-2-6','线描圣诞树'],['back-2-7','圣诞故事'],['back-2-8','礼物之夜'],['back-2-9','冬日蓝树']
];
const W=1080,H=1440,cream='#f5e8ca',red='#af3436',green='#274e3d',gold='#d2a458',ink='#2d2831',pink='#e59e9b';
export function drawCardBack(x,id){
 const n=Math.max(0,cardBacks.findIndex(a=>a[0]===id));let seed=3571+n*477;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h);};
 const line=(pts,c,w=4)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.lineWidth=w;x.strokeStyle=c;x.lineCap='round';x.lineJoin='round';x.stroke();};
 const poly=(pts,c)=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fillStyle=c;x.fill();};
 const curve=(path,c,w=0)=>{const p=new Path2D(path);if(w){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(p);}else{x.fillStyle=c;x.fill(p);}};
 const dot=(a,b,r,c)=>{x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fillStyle=c;x.fill();};
 const oval=(a,b,rx,ry,c,rot=0)=>{x.beginPath();x.ellipse(a,b,rx,ry,rot,0,Math.PI*2);x.fillStyle=c;x.fill();};
 const text=(str,a,b,size,c,font='Georgia',align='center')=>{x.fillStyle=c;x.textAlign=align;x.font=`${size}px ${font}`;x.fillText(str,a,b);};
 const star=(a,b,r,c,q=5,ratio=.39,ang=-Math.PI/2)=>poly(Array.from({length:q*2},(_,i)=>[a+Math.cos(i*Math.PI/q+ang)*r*(i%2?ratio:1),b+Math.sin(i*Math.PI/q+ang)*r*(i%2?ratio:1)]),c);
 const outline=(c=cream,pad=42)=>{x.strokeStyle=c;x.lineWidth=3;x.strokeRect(pad,pad,W-2*pad,H-2*pad);};
 const speckle=(c,ct=125)=>{for(let i=0;i<ct;i++)dot(rng()*W,rng()*H,1.1+rng()*4,c);};
 const heading=(a,b,c,size=130,font='Georgia')=>{text(a,540,b,size,c,font);};
 const tree=(a,b,w,h,c,alt=c)=>{rect(a-13,b+h*.77,26,h*.23,green);for(let j=0;j<4;j++){const y=b+j*h*.195,s=w*(.24+j*.086);poly([[a,y],[a+s,y+h*.27],[a+s*.45,y+h*.245],[a,y+h*.29],[a-s*.47,y+h*.24],[a-s,y+h*.27]],j%2?c:alt);}};
 const bow=(a,b,s,c)=>{x.save();x.translate(a,b);x.scale(s,s);curve('M0 0C-45-55-95-68-92-35S-40 20 0 0C42 19 91-10 92-35S50-62 0 0M0 0Q-40 33-52 74M0 0Q43 27 55 73',c,8);dot(0,0,9,c);x.restore();};
 const bauble=(a,b,r,c)=>{line([[a,b-r-50],[a,b-r]],gold,3);rect(a-r*.22,b-r-9,r*.44,19,gold);dot(a,b,r,c);oval(a-r*.25,b-r*.25,r*.16,r*.31,'#fff4dc80',.5);curve(`M${a-r*.85} ${b+3}q${r*.85} ${r*.69} ${r*1.7} 0`,cream,3);};
 const sprig=(a,b,s,ang,c)=>{x.save();x.translate(a,b);x.rotate(ang);x.scale(s,s);line([[0,0],[3,-132]],c,3);for(let i=0;i<6;i++)for(const d of [-1,1])oval(d*(25-i*2),-22-i*17,11,28,dotColor(c,i),d*.82);dot(5,-124,8,red);dot(18,-112,7,red);x.restore();};
 const dotColor=(c,i)=>i%3===0&&c===green?'#62816a':c;
 const gift=(a,b,w,h,c,r=cream)=>{rect(a,b,w,h,c);rect(a+w*.43,b,w*.13,h,r);rect(a,b+h*.29,w,h*.105,r);bow(a+w*.5,b,w/225,r);};
 const snow=(a,b,r,c)=>{for(let i=0;i<6;i++){const t=i*Math.PI/3;line([[a,b],[a+Math.cos(t)*r,b+Math.sin(t)*r]],c,3);}};
 const ginger=(a,b,s,c)=>{x.save();x.translate(a,b);x.scale(s,s);dot(0,-29,16,c);line([[-30,1],[0,-1],[30,1]],c,15);line([[-15,41],[0,11],[15,41]],c,16);dot(0,-2,3,cream);dot(0,8,3,cream);x.restore();};
 const borderSprigs=()=>{for(let i=0;i<14;i++){const a=i%2?110:975,b=145+Math.floor(i/2)*194;sprig(a,b,.70,i%2?.45:-.45,i%3?green:red);}};
 const foot=(c=cream,s='DÉCEMBRE  ·  LA PETITE MAISON')=>text(s,540,1338,22,c);
 x.fillStyle=cream;x.fillRect(0,0,W,H);
 switch(n){
 case 0:
  rect(0,0,W,H,'#e6ddc5');speckle('#80635635',570);
  for(const [a,b,r,rot] of [[160,370,210,.14],[420,190,136,.38],[290,807,306,-.15],[844,974,233,.31],[664,657,122,.30]]){
   x.save();x.translate(a,b);x.rotate(rot);star(0,0,r,green,5,.41);x.globalCompositeOperation='source-atop';
   const p=new Path2D();for(let j=0;j<10;j++){const t=j*Math.PI/5,rr=r*(j%2?.41:1),xx=Math.cos(t-Math.PI/2)*rr,yy=Math.sin(t-Math.PI/2)*rr;j?p.lineTo(xx,yy):p.moveTo(xx,yy);}p.closePath();x.clip();for(let i=0;i<24;i++)rect(rng()*r*2-r,rng()*r*2-r,30+rng()*140,35+rng()*120,[red,gold,cream,'#5c7480'][i%4]);x.restore();
  }heading('Holiday',380,ink,117,'italic Georgia');text('Market',820,507,104,ink,'italic Georgia');text('ÉTOILES, SAPINS ET PETITS CADEAUX',94,1215,25,ink,'Georgia','left');foot(ink);break;
 case 1:
  for(let i=0;i<20;i++)rect(i*54,0,54,H,i%2?'#94aaa9':'#ead9b7');
  curve('M167 250Q188 190 258 208Q328 218 388 171Q450 137 540 169Q627 141 689 178Q742 216 820 206Q910 201 923 274Q930 336 880 403Q846 449 888 517Q935 582 893 656Q864 704 895 773Q927 821 890 892Q851 948 900 1017Q941 1082 885 1175Q858 1220 788 1216Q735 1203 680 1251Q618 1290 543 1260Q473 1293 410 1250Q356 1201 292 1219Q225 1232 177 1173Q128 1092 178 1010Q216 943 177 877Q146 826 182 762Q219 699 183 637Q147 580 180 519Q216 453 178 399Q143 351 167 250Z',cream);
  curve('M167 250Q188 190 258 208Q328 218 388 171Q450 137 540 169Q627 141 689 178Q742 216 820 206Q910 201 923 274Q930 336 880 403Q846 449 888 517Q935 582 893 656Q864 704 895 773Q927 821 890 892Q851 948 900 1017Q941 1082 885 1175Q858 1220 788 1216Q735 1203 680 1251Q618 1290 543 1260Q473 1293 410 1250Q356 1201 292 1219Q225 1232 177 1173Q128 1092 178 1010Q216 943 177 877Q146 826 182 762Q219 699 183 637Q147 580 180 519Q216 453 178 399Q143 351 167 250Z',red,13);
  bow(540,200,1.48,red);heading('Happy',504,'#476572',103,'italic Georgia');heading('Holidays',632,'#476572',108,'italic Georgia');heading('& a Merry',770,'#476572',75,'italic Georgia');heading('New Year',880,'#476572',94,'italic Georgia');[[278,520,.7,.2],[796,488,.72,-.2],[286,1085,.85,.5],[792,1086,.88,-.5]].forEach(p=>sprig(...p,red));tree(540,962,232,183,green,'#809185');break;
 case 2:
  rect(0,0,W,H,'#303c83');for(let i=0;i<9;i++){const u=25+i*121;line([[u,0],[u,1440]],'#5260a3',4);for(let j=0;j<8;j++){const b=36+j*180;x.strokeStyle='#6975b557';x.strokeRect(u+14,b,92,148);}}
  curve('M321 1250V812a219 219 0 0 1 438 0v438Z','#7584bd');curve('M351 1218V812a189 189 0 0 1 378 0v406Z',gold);curve('M370 1218V817a170 170 0 0 1 340 0v401Z','#f4cf88');line([[540,652],[540,1217]],'#9a764f',10);line([[372,888],[707,888]],'#9a764f',10);tree(535,802,280,393,green,'#68806b');
  heading('Merry',389,cream,118);heading('Christmas',508,cream,112);speckle('#fff6d5ae',120);foot();break;
 case 3:
  borderSprigs();for(let i=0;i<27;i++){const a=rng()*W,b=rng()*H;if(a<238||a>852||b<230||b>1180)star(a,b,9+rng()*20,i%2?gold:'#839e8b',5);}bow(540,459,.94,red);heading('CHRISTMAS',665,red,117,'italic Georgia');heading('MARKET',805,green,132);heading('AN EVENING OF LITTLE WONDERS',937,red,30);tree(540,1057,189,189,green,'#89a282');foot(green);break;
 case 4:
  for(let i=0;i<24;i++){const a=rng()*W,b=rng()*H;if(Math.abs(a-540)>260||b<260||b>1020){if(i%4===0)gift(a,b,111,91,i%2?red:green,gold);else if(i%4===1)ginger(a,b,1.36,'#89553d');else star(a,b,25+i%3*12,i%2?gold:green);}}
  curve('M70 364C296 57 966 91 891 429S166 532 145 811S962 1105 1014 820',red,43);tree(552,368,792,697,'#183e48','#305756');for(let i=0;i<21;i++){const b=493+rng()*431,a=552+(rng()-.5)*(b-490)*1.16;dot(a,b,12+rng()*10,[red,gold,pink][i%3]);}star(551,353,68,gold);heading('Joyeux Noël',1253,green,97,'italic Georgia');foot(green);break;
 case 5:
  rect(0,0,W,H,'#234536');outline(cream,37);heading('CHRISTMAS',262,cream,100);heading('MARKET',405,cream,141);heading('THE LITTLE WINTER FAIR',518,cream,28);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++)rect(60+c*160,613+r*146,160,146,['#c4a15b',red,cream,'#72917d'][(r+c)%4]);poly([[540,664],[859,1198],[224,1198]],green);for(const [a,b] of [[302,630],[789,1082],[128,1261],[930,496]])dot(a,b,49,cream);star(540,658,59,cream);foot();break;
 case 6:
  for(let y=0;y<H;y+=32){rect(0,y,36,18,y%64?red:green);rect(W-36,y,36,18,y%64?green:red);}outline(green,52);heading('CHRISTMAS RULES',201,red,75);
  const lines=['DECK THE HALLS','HAVE VISIONS OF SUGARPLUMS','TRIM THE TREE','BELIEVE','NO PEEKING'];for(let i=0;i<lines.length;i++){const b=400+i*193;heading(lines[i],b,i%2?red:green,i===1?42:72);for(let j=0;j<4;j++){const a=215+j*215;if(i%2===0)sprig(a,b+131,.40,(j-1.5)*.46,green);else ginger(a,b+65,.65,'#9c643e');}}
  foot(green);break;
 case 7:
  rect(0,0,W,H,'#c66332');for(let i=0;i<37;i++){const a=rng()*W,b=rng()*H;x.save();x.translate(a,b);x.rotate(rng()*1.5-.75);text('NOËL✦'[i%5],0,0,50+rng()*84,i%2?'#e5b15b':'#f4d5a4');x.restore();}
  poly([[540,178],[990,1163],[96,1163]],cream);star(540,205,70,'#e5bd66');heading('THE',665,red,104);heading('CHRISTMAS',820,green,118);heading('TREE',1000,red,170);for(const [a,b] of [[421,549],[663,580],[299,1048],[784,1051]])dot(a,b,24,gold);foot();break;
 case 8:
  rect(0,0,W,H,'#a33331');speckle('#541c3955',940);tree(540,266,936,961,'#1a332b','#263d30');star(540,292,79,cream,5,.37,.1);
  for(let i=0;i<18;i++){const b=400+i*40,a=540+Math.sin(i*2.1)*(b-370)*.50;oval(a,b,9,19,gold,i*.3);}heading('CHRISTMAS',690,'#e6c78b',133,'bold Georgia');heading('NIGHT',835,'#e6c78b',185,'bold Georgia');foot();break;
 case 9:
  rect(0,0,W,H,'#224b84');outline('#a5b9d9',43);heading('NOËL',246,cream,164);tree(540,348,720,670,cream,'#e1e8eb');
  for(let i=0;i<7;i++)ginger(540+(i-3)*99,1005+Math.cos(i*.7)*40,.93,'#c66a4c');heading('UN PETIT HIVER BLEU',1190,cream,41);foot();break;
 case 10:
  rect(0,0,W,H,'#8a2927');curve('M-82 1282L668 382Q873 153 969 418L1136 777','#f4d8a7',250);
  for(let i=0;i<8;i++){x.save();x.translate(52+i*101,1110-i*114);x.rotate(.72);ginger(0,0,1.47,red);x.restore();}for(const [a,b] of [[820,307],[939,373],[997,469]])ginger(a,b,1.29,red);
  text('A LITTLE',61,224,70,cream,'Georgia','left');text('CHRISTMAS',61,310,72,cream,'Georgia','left');text('TREAT',61,406,96,cream,'italic Georgia','left');foot();break;
 case 11:
  rect(0,0,W,H,'#6e97a7');rect(0,1148,W,292,cream);for(let i=0;i<5;i++){const a=100+i*102,b=526+i*100;line([[0,b-200],[a,b],[a+164,b+72]],i%2?'#315966':'#d9dbbd',12);}
  tree(886,138,720,1100,green,'#456c59');curve('M-70 186L326 125Q422 73 511 151L722 304Q762 368 724 395Q683 417 640 374L515 308Q479 316 506 351L572 420Q607 464 570 490Q537 515 480 462L310 333L110 392Z','#e5a58f');
  rect(0,101,226,306,red);for(let i=0;i<5;i++)rect(i*47,102,11,305,'#dd8061');bauble(544,666,100,pink);bauble(810,884,59,'#b75e46');speckle('#faf0da85',70);heading('A little wish',1307,'#754c4c',91,'italic Georgia');break;
 case 12:
  rect(0,0,W,H,'#912e32');for(let i=0;i<110;i++)line([[i*10+rng()*4,0],[i*10-35+rng()*8,1440]],i%2?'#883135':'#a94742',3);
  for(const [a,b,r] of [[537,607,329],[219,425,44],[878,498,55],[733,1042,45]])star(a,b,r,a===537?'#6d805b':cream,4,.09,.26);heading('MERRY',675,cream,148,'bold Georgia');heading('CHRISTMAS',813,cream,111,'bold Georgia');foot();break;
 case 13:
  rect(0,0,W,H,'#fbf3e1');rect(0,1020,W,420,'#526fa7');
  curve('M547 350Q492 515 398 610Q344 652 416 674Q351 767 283 811Q213 872 296 897Q223 970 183 1025Q129 1103 263 1116Q540 1190 850 1102Q937 1079 871 1010Q806 943 786 897Q875 864 788 791Q695 719 677 664Q756 639 689 575Q598 491 547 350Z','#f6ebcf');
  curve('M547 350Q492 515 398 610Q344 652 416 674Q351 767 283 811Q213 872 296 897Q223 970 183 1025Q129 1103 263 1116Q540 1190 850 1102Q937 1079 871 1010Q806 943 786 897Q875 864 788 791Q695 719 677 664Q756 639 689 575Q598 491 547 350Z','#3b6653',12);
  for(let i=0;i<12;i++){const b=535+i*46;dot(547+Math.sin(i*2.2)*(b-476)*.48,b,22,[red,'#466da2',green,gold][i%4]);}star(753,413,151,gold,8,.18,.21);heading('Christmas time',183,ink,101,'italic Georgia');foot();break;
 case 14:
  rect(0,0,W,H,'#9d382e');speckle('#eab47799',227);outline(gold,43);
  curve('M540 132Q685 144 751 250Q880 282 876 422Q965 574 843 697Q860 848 734 904Q740 1003 540 1122Q343 1012 347 909Q226 850 236 698Q114 584 211 423Q198 283 331 248Q401 143 540 132Z',gold);
  curve('M540 178Q670 180 725 278Q833 296 832 438Q915 588 797 686Q817 809 697 872Q700 972 540 1071Q379 972 382 871Q264 813 283 684Q167 570 252 433Q245 303 358 277Q410 181 540 178Z',cream);
  heading('A BOOK',386,ink,108);heading('ABOUT',505,ink,107);heading('CHRISTMAS',647,ink,91);tree(540,752,562,472,'#1f3a33','#50715e');[[267,1124],[811,1100]].forEach(([a,b],i)=>gift(a,b,135,115,i?pink:gold,red));foot();break;
 case 15:
  rect(0,0,W,H,'#243a75');speckle('#eee2b9',98);heading('L’ATELIER DES',184,cream,76,'bold Georgia');heading('CADEAUX',292,cream,105,'bold Georgia');
  poly([[163,760],[467,514],[878,774],[568,1021]],'#e3b350');poly([[238,765],[473,577],[798,787],[557,958]],'#172039');poly([[163,760],[568,1021],[568,1314],[163,1053]],'#e09488');poly([[568,1021],[878,774],[878,1101],[568,1314]],'#c34d44');bauble(495,793,104,pink);bow(731,934,1.25,cream);for(const [a,b] of [[879,410],[161,525],[265,421]])star(a,b,45,cream,7,.16);foot();break;
 case 16:
  rect(0,0,W,H,'#242a3b');outline(cream,35);poly([[36,818],[248,729],[456,806],[744,701],[1044,640],[1044,1404],[36,1404]],cream);
  tree(547,460,953,755,'#55628c','#7683a1');for(let i=0;i<12;i++){const b=552+i*50,a=548+Math.sin(i*2.1)*(b-472)*.52;oval(a,b,14,25,i%2?red:gold,.12);}
  for(const [a,b,r] of [[126,178,46],[888,148,31],[370,393,29],[712,303,25],[934,521,43]]){dot(a,b,r,cream);star(a+6,b,r*.62,red);}
  heading('Joyeux Noël',1242,red,120,'italic Georgia');foot(green);break;
 }
 x.save();x.globalAlpha=.22;for(let i=0;i<6400;i++){const a=rng()*W,b=rng()*H;rect(a,b,.8+rng()*2,.8+rng()*2,i%2?'#fff4cc':'#381c2333');}x.restore();
}
