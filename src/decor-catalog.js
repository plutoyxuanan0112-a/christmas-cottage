import {studies} from './studio-designs';
import {treeRedesign} from './tree-redesign';
export const toppers=treeRedesign[0][2];

export const lightStyles=[['micro','米粒微光'],['globe','复古圆泡'],['star','棱面星灯'],['snowflake','棉球灯']];

export const bases=[['basket','藤编围领'],['knit','麻花针织树裙'],['velvet','刺绣绒面树裙'],['scallop','弧形褶边树裙'],['patchwork','格纹拼布树裙'],['fur','绗缝树裙'],['metal','锤纹金属围领'],['wood','条木围领']];

export const ornamentGroups=treeRedesign.slice(1);
export const ribbonStyles=studies[4][2].map(([ref,name,id])=>[id,name]);

export const giftShapes=[['cube','方形翻盖盒'],['wide','扁长书形盒'],['tall','高窄立盒'],['long','长筒盒'],['hex','六角盒'],['round','圆帽盒'],['pyramid','三角屋形盒'],['heart','抽屉礼盒']];
export const giftPatterns=[['forest','松林'],['snow','雪花'],['stripe','斜条纹'],['dots','圆点'],['plain','素纸'],['plaid','格纹'],['stars','星星'],['chevron','折线纹']];

export const legacyToppers=['star','snowflake','bow','sunburst','finial','angel','rosette','comet'];
