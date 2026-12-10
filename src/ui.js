import {colors} from './decorations';
import {rugs,globeScenes} from './studio-designs';
import {cardColors,cardStyles} from './postcard';
import {toppers,lightStyles,bases,ornamentGroups,giftShapes,giftPatterns,ribbonStyles} from './decor-catalog';
import {sofaStyles,tableStyles} from './furniture';
import {frameStyles} from './globe-frame';
import {floorLampStyles,ceilingStyles} from './room-fixtures';
import {floorStyles,curtainStyles} from './room-finishes';
import {TRACK as AMBIENCE_TRACK} from './ambience';

const button=(attr,value,label,body)=>`<button ${attr}="${value}" aria-label="${label}">${body}</button>`;
const previews=(attr,list)=>`<div class="choices">${list.map(([key,label])=>button(attr,key,label,`<img data-preview="${attr}:${key}" alt=""><span>${label}</span>`)).join('')}</div>`;
const icon=(id,name,label,extra='')=>`<button id="${id}" class="round-button ${extra}" aria-label="${label}" title="${label}"><i data-lucide="${name}"></i><span>${label}</span></button>`;
const palette=(key,list=colors,custom=true)=>`<div class="color-options"><span class="color-heading">颜色</span><div class="choices swatches">${list.map(([value,label])=>`<button data-palette="${key}" data-value="${value}" aria-label="${label}">${label}</button>`).join('')}</div>${custom?`<div class="custom-color"><input type="color" data-picker="${key}" value="#741e32" aria-label="自定义颜色"><input data-hex="${key}" value="#741E32" maxlength="7" pattern="#[0-9a-fA-F]{6}" aria-label="自定义十六进制色号" spellcheck="false"></div>`:''}</div>`;
const tabs=(attr,list)=>`<nav class="tool-tabs" aria-label="分类">${list.map(([key,label])=>button(attr,key,label,label)).join('')}</nav>`;
const panel=(attr,key,body,hidden=true)=>`<div ${attr}="${key}" class="tool-panel" ${hidden?'hidden':''}>${body}</div>`;

const lightColors=[['warm','烛光暖白','#ffe1af'],['yellow','蜂蜜金','#ffcf6b'],['blue','冬夜蓝','#bfdbe4'],['pink','柔粉','#ecc3ca'],['purple','雾紫','#d9c9e8'],['mixed','复古彩灯','conic-gradient(#ffe0ab,#c5dfe4,#ebc6d2,#d8c9e6,#ffe0ab)']];
export function renderUI(app){
 app.innerHTML=`<div id="scene" aria-label="圣诞小屋三维场景"></div>
<div class="ambient-controls">${icon('audio-toggle','volume-2',AMBIENCE_TRACK)}${icon('open-library','images','我的作品')}</div>
${icon('back','arrow-left','返回')}
<div id="scene-actions" aria-label="场景快捷操作">
 ${icon('focus-lights','lightbulb','天花板吊灯')}${icon('snow-toggle','snowflake','窗外落雪')}${icon('view-home','rotate-ccw','回到入口视角')}
 <div class="tree-only">${icon('undo-tree','undo-2','撤销')}${icon('clear-tree','eraser','清空挂饰')}${icon('finish-tree','check','制作完成')}</div>
</div>
<div id="room-movement" aria-label="室内移动"><button data-move="forward" aria-label="向前移动"><i data-lucide="chevron-up"></i></button><button data-move="left" aria-label="向左移动"><i data-lucide="chevron-left"></i></button><button data-move="back" aria-label="向后移动"><i data-lucide="chevron-down"></i></button><button data-move="right" aria-label="向右移动"><i data-lucide="chevron-right"></i></button></div>
<aside id="dock" hidden>
<section id="tools" hidden aria-label="圣诞树装饰工具">${tabs('data-tree-tab',[['top','树顶饰'],['lights','灯饰'],['ornaments','挂饰'],['base','树裙'],['gifts','礼物盒']])}
 ${panel('data-tree-panel','top',previews('data-topper',toppers))}
 ${panel('data-tree-panel','lights',`<div class="option-group"><span class="category-caption">灯具造型</span>${previews('data-light-style',lightStyles)}</div><div class="option-group"><span class="category-caption">亮灯方式</span><div class="choices modes">${[['steady','sun','常亮'],['breathe','activity','呼吸'],['twinkle','sparkles','交错闪烁'],['chase','arrow-up','逐级追光'],['off','power','关闭']].map(([k,i,n])=>button('data-mode',k,n,`<i data-lucide="${i}"></i><span>${n}</span>`)).join('')}</div></div>${palette('lights',lightColors,false)}`)}
 ${panel('data-tree-panel','ornaments',tabs('data-ornament-category',ornamentGroups.map(([id,name])=>[id,name]))
  +ornamentGroups.map(([id,,items])=>panel('data-ornament-group',id,previews('data-ornament',items),id!=='baubles')).join(''),false)}
 ${panel('data-tree-panel','base',previews('data-base',bases))}
 ${panel('data-tree-panel','gifts',`<div class="gift-preview"><img id="gift-draft" alt="当前礼物设计"></div><div class="gift-toolbar">${tabs('data-gift-tab',[['shape','盒型'],['paper','包装纸'],['ribbon','丝带']])}<button id="new-gift" class="sub-action" hidden>新礼物</button><button id="place-gift" class="sub-action">放到树下</button></div>${panel('data-gift-panel','shape',previews('data-gift-shape',giftShapes),false)}${panel('data-gift-panel','paper',previews('data-gift-pattern',giftPatterns)+palette('gift-paper'))}${panel('data-gift-panel','ribbon',previews('data-gift-bow',ribbonStyles)+palette('gift-ribbon'))}`)}
</section>
<section id="table-tools" class="object-tools" hidden aria-label="桌子款式"><div class="object-heading">桌子</div><div class="tool-panel">${previews('data-table-style',tableStyles)}</div></section>
<section id="globe-tools" hidden>${tabs('data-globe-tab',[['style','雪球款式'],['scene','球内景物'],['frame','相框'],['photo','照片']])}${panel('data-globe-panel','style',previews('data-globe-style',[['classic','酒红经典'],['ivory','奶油金边'],['forest','松绿木框'],['frost','霜雪银边'],['rose','玫瑰金边']]),false)}${panel('data-globe-panel','scene',previews('data-globe-landscape',globeScenes))}${panel('data-globe-panel','frame',previews('data-globe-frame',frameStyles))}<div data-globe-panel="photo" class="tool-panel" hidden><label class="round-button upload-label" aria-label="上传球内照片"><i data-lucide="image"></i><span>上传照片</span><input id="photo-upload" type="file" accept="image/*" aria-label="上传球内照片"></label><p class="photo-crop-hint">照片将居中裁成 3:4，相框大小保持不变。</p><button id="remove-globe-photo" class="sub-action" hidden>移除照片 · 恢复景物</button></div><button id="finish-globe" class="finish-button">完成雪球 <i data-lucide="check"></i></button></section>
<section id="rug-tools" hidden><div class="category-caption">地毯</div>${previews('data-rug-style',rugs)}<button data-rug-style="none" class="sub-action">不铺地毯</button></section>
<section id="wreath-tools" hidden><div class="category-caption">花环</div>${previews('data-wreath',[['classic','经典松枝'],['berries','冬青红果'],['gold','香槟金'],['frost','霜雪'],['ribbon','长尾丝带']])}</section>
<section id="sofa-tools" class="object-tools" hidden aria-label="沙发款式"><div class="object-heading">沙发</div><div class="tool-panel">${previews('data-sofa-style',sofaStyles)}</div></section>
<section id="lighting-tools" class="object-tools" hidden aria-label="落地灯样式"><div class="object-heading">落地灯样式</div><div class="lamp-controls">${floorLampStyles.map(([id,label])=>`<button data-room-lamp="${id}" aria-pressed="false" aria-label="${label}"><img data-preview="data-room-lamp:${id}" alt=""><span>${label}</span></button>`).join('')}</div></section>
<section id="ceiling-tools" class="object-tools" hidden aria-label="吊灯款式"><div class="object-heading">吊灯款式</div>${previews('data-ceiling-style',ceilingStyles)}</section>
<section id="floor-tools" class="object-tools" hidden aria-label="地板款式"><div class="object-heading">地板款式</div>${previews('data-floor-style',floorStyles)}</section>
<section id="curtain-tools" class="object-tools" hidden aria-label="窗帘款式"><div class="object-heading">窗帘款式 <button type="button" id="curtain-toggle" class="curtain-toggle">拉开窗帘</button></div><div class="choices">${curtainStyles.map(([id,label])=>button('data-curtain-style',id,label,`<span class="fabric-swatch" data-fabric="${id}" aria-hidden="true"></span><span>${label}</span>`)).join('')}</div></section>
<section id="tv-tools" hidden aria-label="电视播放"><div class="tv-controls"><button id="tv-play" type="button">暂停</button><button id="tv-sound" type="button" aria-pressed="false">打开电视声音</button><button id="tv-exit" type="button">继续逛房间</button><button id="tv-power" type="button">关闭电视</button><span id="tv-status" aria-live="polite"></span></div></section>
</aside>
<dialog id="card-editor" aria-labelledby="card-heading">
 <div class="postcard-workspace">
  <header class="postcard-header"><button id="close-card-editor">← 返回小屋</button><span>LA PETITE MAISON · NOËL</span></header>
  <div class="postcard-layout">
   <section class="postcard-stage"><div class="postcard-title"><span>UNE CARTE POUR TOI</span><h1 id="card-heading">寄一张圣诞。</h1></div>
    <button id="flip-postcard" aria-label="翻到卡片背面"><span class="card-rotator"><img id="card-front" class="postcard-face" alt="卡片正面"><img id="card-back" class="postcard-face" alt="卡片背面"></span></button>
    <p class="flip-hint">点击卡片翻面</p>
    <nav class="card-face-tabs" aria-label="卡片正反面"><button data-card-face="front" aria-pressed="true">正面</button><button data-card-face="back" aria-pressed="false">背面</button></nav>
   </section>
   <aside class="postcard-controls">
    <section data-card-panel="front"><small>01 / RECTO · A6</small><h2>选择风格</h2><fieldset><legend>版式</legend><div class="card-options">${cardStyles.map(([id,name])=>button('data-card-style',id,name,name)).join('')}</div></fieldset><fieldset><legend>颜色</legend><div class="card-options">${cardColors.map(([id,name])=>button('data-card-color',id,name,name)).join('')}</div></fieldset><label class="card-message-label" for="card-message">写给远方的祝福</label><textarea id="card-message" maxlength="240" rows="4" placeholder="愿这个冬天，有你喜欢的人和事。"></textarea><div class="card-word-count"><button id="replay-writing">重播手写</button><span id="card-count">0 / 240</span></div></section>
    <section data-card-panel="back" hidden><small>02 / VERSO</small><h2>选一幅圣诞</h2><div id="card-art-options"></div></section>
    <footer class="postcard-footer"><span id="card-status" role="status"></span><button id="download-card-face">保存当前面 · A6</button><button id="finish-card">制作完成 ↗</button></footer>
   </aside>
  </div>
 </div>
</dialog>
<input id="replace-scene-photo" type="file" accept="image/*" hidden>
<button id="replace-frame-photo" class="photo-action" hidden>替换这张相框照片</button>
<dialog id="completion"><div class="completion-copy"><small id="completion-kicker">设计完成</small><h2 id="completion-title">我的圣诞树</h2><p id="completion-note">灯光已经亮起，转动看看你的设计。</p></div><img id="completion-preview" alt=""><div class="card-actions"><button id="save-wallpaper"><i data-lucide="download"></i><span id="save-label">保存壁纸</span></button><button id="share-card"><i data-lucide="share"></i>分享</button><button id="continue-editing">继续制作</button></div></dialog>
<dialog id="design-library"><header><button id="close-library" class="text-back"><i data-lucide="arrow-left"></i>返回小屋</button><div><small>MY CHRISTMAS ARCHIVE</small><h2>我的圣诞作品</h2></div></header><div class="archive-toolbar"><span>保存在此浏览器 · 导出备份可换设备恢复</span><button id="export-backup">导出备份</button><label>导入备份<input id="import-backup" type="file" accept=".json,application/json" hidden></label></div><p id="archive-status" role="status"></p><div id="design-list"></div></dialog>
<dialog id="saved-preview" aria-labelledby="saved-preview-title"><header><button id="close-saved-preview" class="text-back">‹ 返回作品库</button><h2 id="saved-preview-title"></h2><button id="share-saved">分享这件作品 ↗</button></header><nav aria-label="卡片预览面" hidden><button data-saved-face="pair">双面</button><button data-saved-face="front">正面</button><button data-saved-face="back">背面</button></nav><img alt=""></dialog>

<div id="feedback" role="status" hidden></div><div id="loading" aria-label="加载小屋"><span>✧</span></div><div id="error" hidden><p>小屋暂时无法打开</p><button onclick="location.reload()">重新打开</button></div>`;
}
