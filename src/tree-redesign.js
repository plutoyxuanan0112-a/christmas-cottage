import {characterStyles} from './character-models';
export const treeRedesign=[
 ['top','树顶饰',[
  ['TOP01','香槟折面星','facet','d4ad70','DT05'],['TOP02','细锋北极星','compass','bc915b','DT03'],['TOP03','麦穗日冕','sun','c1a16a','2-9'],
  ['TOP04','冰晶描边','crystal','d2dfe1','C19'],['TOP05','珍珠天使','angel','f0e1c6','DT04'],['TOP06','飞鸟花环','bird','c8a264','DT01'],
  ['TOP07','串珠金环','halo','c3a579','DT02'],['TOP08','奶油缎带星','bowstar','ded0ad','2-11'],['TOP09','古金长塔','spire','bb895e','2-4'],['TOP10','木雕飞翼','angel','a16b42','DT07']]],
 ['baubles','球饰与垂饰',[
  ['ORB01','石榴红旋纹球','twist','8f2b43','A09'],['ORB02','松绿色瓜棱球','flute','386950','V09'],['ORB03','琥珀泪滴','teardrop','c19255','V06'],
  ['ORB04','冬夜蓝星球','starball','33486a','G03'],['ORB05','奶油绗缝球','quilt','e0c6a0','A11'],['ORB06','赤陶雪晶球','snow','a04f49','A12'],
  ['ORB07','紫铜菱面球','diamond','955c62','G04'],['ORB08','珍珠银小雪塔','spire','c0c4be','V03'],['ORB09','青绿灯笼球','lantern','4f8176','A13'],['ORB10','冬青珐琅球','enamel','a62c39','C26']]],
 ['festive','节日造型',[
  ['FIG01','冬青铜铃','bell','ba965a','DB03'],['FIG02','覆雪姜饼屋','house','a66c44','C03'],['FIG03','红围巾驯鹿','deer','ad7b51','M02'],
  ['FIG04','奶油糖霜星','cookie','ac7147','C08'],['FIG05','软糖拐杖','candy','ab3043','C35'],['FIG06','针织圣诞袜','stocking','9c354c','C23'],
  ['FIG07','姜饼小熊','bear','ac7253','C24'],['FIG08','覆雪小冷杉','fir','366651','DH04'],['FIG09','邮差雪人','snowman','efe5d4','A02'],['FIG10','红衣胡桃夹子','soldier','a93d44','C15']]],
 ['nature','自然花材',[
  ['BOT01','糖霜松果','cone','866248','C31'],['BOT02','奶白槲寄生','mistletoe','6d8757','C14'],['BOT03','冬青红果','holly','365844','C09'],
  ['BOT04','覆霜冷杉','sprig','7a9b8a','C07'],['BOT05','金叶橡果','acorn','9a6944','C18'],['BOT06','山间红果枝','berries','a13840','C02'],
  ['BOT07','赭金橙片','orange','c67936','A10'],['BOT08','肉桂松枝扎','cinnamon','79553e','C06'],['BOT09','暖白棉枝','cotton','dcd0ac','cotton'],['BOT10','黄铜蕨叶','fern','ad9255','C11']]],
 ['ribbons','丝带与结',[
  ['RIB01','酒红垂尾缎带','long','882b46','C01'],['RIB02','莓紫双层绒结','double','65425c','C27'],['RIB03','松绿对称结','classic','35594d','V02'],
  ['RIB04','香槟缎扇结','fan','d6b981','V08'],['RIB05','亚麻束口结','linen','b99d72','C25'],['RIB06','奶白珠心结','pearl','e9d7bd','C34'],
  ['RIB07','枣红细条结','slim','8e4a4e','C20'],['RIB08','冬青长卷带','cascade','427052','C28'],['RIB09','绯红立领花结','rosette','aa3547','C33'],['RIB10','红绿双尾结','loop','99443c','C36']]],
 ['cute','Q版萌物',characterStyles.map(([form,label],i)=>[`CUTE${String(i+1).padStart(2,'0')}`,label,form,'f4e6ca',form])]
];
export const topMap={DT01:'TOP06',DT02:'TOP07',DT03:'TOP02',DT04:'TOP05',DT05:'TOP01',DT06:'TOP05',DT07:'TOP10',DT08:'TOP03',C19:'TOP04',V05:'TOP01',star:'TOP01',snowflake:'TOP04',bow:'TOP08',finial:'TOP09',angel:'TOP05',sunburst:'TOP03',rosette:'TOP07',comet:'TOP02'};
export const ornamentMap={red:'ORB01',gold:'ORB03',pearl:'ORB05',A09:'ORB01',A11:'ORB05',A12:'ORB06',A13:'ORB09',G01:'ORB02',G03:'ORB04',G04:'ORB07',V03:'ORB08',V06:'ORB03',V09:'ORB02',A01:'FIG01',A02:'FIG09',A03:'FIG08',M01:'FIG06',M02:'FIG03',M03:'FIG05',M05:'FIG10',M07:'FIG02',M09:'FIG04',M10:'FIG06',C02:'BOT06',C07:'BOT04',C09:'BOT03',C14:'BOT02',C18:'BOT05',C31:'BOT01',C11:'BOT10',C26:'ORB10',C06:'BOT08',A10:'BOT07'};
