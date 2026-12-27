import {icon} from '../../lanternBox/ui/ink.mjs';
import {byId,levels,number,roles} from '../core/session.mjs';
import {names} from '../core/gifts.mjs';
import {siteAt} from '../core/motion.mjs';
import {plates,portrait} from './images.mjs';
import {popup,show} from './paper.mjs';
import {isLetter} from '../levels/letters.mjs';
import {letterStamp} from './reply.mjs';
import {chapter,chapters,echo,nearRoutes,optional,paths,perChapter} from '../core/voyage.mjs';
import {roads} from '../core/post-roads.mjs';

const lines={
  1:'玻璃轻轻响了两下。门缝里钻进一封信，落款却是明天。',
  2:'断阶上垂着半截软梯，一碰下边那根横档，倒是最上面一根跟着翻身。',
  3:'雨早停了，排水槽边一大一小两串脚印却还在往床尾那扇天窗里滴水。',
  4:'书房里响了一声很闷的铃。怡怡刚凑近，九本书齐齐缩了回去。',
  5:'两只秤兜明明都空着，一颗星砂却骨碌碌滚到了左边。',
  6:'夹层里两枚活字比人还高，歪歪扭扭凑出一扇窗，窗缝里却飘来炉灰。',
  7:'日历长得垂进钟腹，风每翻一页，吊锤就跟着往齿轮口挪一点。',
  8:'铜板和月牙纸模叠在一起，挡热片下探出半扇画歪了的窗，蜡笔还涂出了格。',
  9:'镜盖一翻开，三扇一模一样的拱窗挤在一块玻璃里，像家忽然多了两间。',
  10:'离开时黑着的旅行港灯还是黑的，屏风上的两道影子倒像在替它守夜。',
  11:'地门刚在身后合上，脚边那颗比脑袋还大的露珠里，竟有两个人倒着朝自己走来。',
  12:'雨明明停了，檐下还挂着三道水帘。旧伞在空无一人的木轨上慢慢后退。',
  13:'月月刚把一只脚放上大叶，另一片远在池心的叶子就悄悄转过来，像在等谁上船。',
  14:'水从花苞脚下哗哗流过，靠水的那朵却蔫得最厉害，连倒影都垂到了池底。',
  15:'倒挂的雨衣把水滴得满地都是，鼓起的口袋里却藏着一小片没淋湿的蓝天。',
  16:'小猪睡得正香，被子却一寸寸往脚底滑，快把它卷走了。',
  17:'花梯尽头只搁着一只空托架，玻璃里的那盘苗倒像是刚刚浇过水。',
  18:'背风墙边的草直挺挺的，隔一块砖，草尖却尽往池塘里扎。',
  19:'温室外廊的滴水槽通水了，远处花门底下也有片荷叶，一滴一点头。',
  20:'从花房一路没洒的那颗水珠，到了塔下，忽然在嫩叶尖上颤了起来。',
  21:'海水刚退。木桩上两圈白盐，一圈干得发亮，另一圈还在往下滴。',
  22:'每一行小脚印都横着拐弯。拦网下，只有一只空壳在原地打转。',
  23:'纸船才放进槽里就倒着退了回来，船尾沾了一圈螺旋形的细沙。',
  24:'白沫追着月月的鞋跟钻进沟里。退回去时，原路已经找不着了。',
  25:'小桶挪了一寸，拱门眉心就多了一条细缝。里面有块蓝色浮牌。',
  26:'海鸟没落下来，翅膀的影子倒先坐在信箱盖上。一角旧图在底下扑扑作响。',
  27:'两股缆绳在桩上打了个结。最外面那一圈，紧得像是从木头里长出来的。',
  28:'船头的邮袋怕水，桨尖却早已打湿了。门边的浮叶没和水面一起停住。',
  29:'一只螺壳说完话，另一只才慢吞吞地开了口。鼓面上留着三道深浅不一的纹。',
  30:'灯船贴住了码头，甲板却比栈桥高出一掌。船底几颗圆石子咕噜噜地滚。',
  31:'两张旧门票的缺口对不上。叠到阳光底下，纸背透出两个挨得很近的名字。',
  32:'木马从面前经过第三回，还是够不到那级台阶。旁边的空座一直低着。',
  33:'路中间挂了一根比头发还细的线。风一吹，整条街都闻起来甜甜的。',
  34:'一颗泡泡碰到篮沿就消失了。另一颗没破，在地上投了两道彩边。',
  35:'一双白鞋印悬在软网上方。弹板动了一下，两道翼尖的影子忽然分开了。',
  36:'方信袋沿着皮带绕了一整圈，又回到手里。空袋经过时，头顶的钩子跟着动了。',
  37:'第一架纸飞机没飞多远。风把它挂在旗背上，折出一道崭新的斜痕。',
  38:'长臂停在半空，吊篮也等在旁边。月月把两条肩带都试了一遍。',
  39:'草莓花冠快碰到棚顶了。花车前面一对轮印，到弯口忽然变成一道。',
  40:'红舱每升高一格，蓝舱就往下走一点。轮顶那只小匣子藏在云的影子里。',
  41:'屋脊只宽到能放下一只脚，偏偏晾衣架多出来的那只脚还短了一截。',
  42:'衣服明明晒干了，袖口还在一鼓一鼓地呼吸。背面的布巷一点风都没有。',
  43:'晾衣绳上三只木夹挤成一团。长夹每往前滑一点，短夹就退回原处。',
  44:'老取景器里，一张白床单盖住了半座城。窗框外有人举着一片发亮的铁皮。',
  45:'一线红色绕过烟囱，只在瓦缝里露出一点点。谁一碰它，它就顺着屋坡跑。',
  46:'几片蓝布鳍晒得暖烘烘的。肚皮沉沉地坠下来，网绳先绷紧了一头。',
  47:'日光透过两层白布，两扇窗叠在了一起。奇怪的是，只有一扇留了门。',
  48:'檐下的篮子刚好够装一只箱子。拉绳擦过窗框时，在下面两层也留下了印子。',
  49:'影子在一块缺了角的瓦上断开。月月转过身，余下那一截正落在她袖口。',
  50:'耐雨箱里垫着软布，侧袋刚好够两只玩偶坐。瓦脊尽头的轨道拐了一个弯。'};

function print(w,level,tag=''){
  const {id,title,place}=level,here=id===w.current;
  const stamp=w.gifts[id]?`<span class="stamp">${icon('check')}留影</span>`:'';
  const badge=tag||(here?'此刻':optional.includes(id)?'小径':'');
  const suffix=badge?`<small>${badge}</small>`:'';
  const photo=plates[id]?`<img src="${plates[id]}" alt="${place}">`:'';
  return `<button class="print" data-act="visit" data-id="${id}" aria-current="${here}">
    <span class="picture">${photo}${stamp}</span>
    <span class="trailing"><small>${number(id)}</small>${suffix}</span>
    <b>${title}</b><span class="address">${place}</span></button>`;
}
export function postmark(w){
  const route=roads(w),near=nearRoutes(w),text=echo(w,w.current);
  const caption=id=>near.includes(id)?'近路':id===1&&w.gifts[1]?'回家':'';
  const pictures=route.map(id=>print(w,byId(id),caption(id))).join('');
  const note=text?`<p class="postscript">${text}</p>`:'';
  const journal=`<button class="choice" data-act="journal">${icon('book-open')}拾光手账</button>`;
  show(`沿途来信 · ${byId(w.current).place}`,note+`<div class="roads">${pictures}</div>`+journal,'roads');
  popup().scrollTop=0;
}
export function album(w,section=chapter(w.current)){
  const tabs=[...chapters,'沿信出发'].map((name,i)=>`<button data-act="chapter" data-id="${i}" aria-pressed="${section===i}">${name}</button>`);
  const pathsOnly=section===chapters.length,route=paths(w);
  const list=pathsOnly?route.map(byId):levels.filter(l=>chapter(l.id)===section);
  const prints=list.map(l=>print(w,l)).join('');
  const count=Object.keys(w.gifts).length;
  const finish=`<p class="quiet">五十张留影，都夹在这封信里了。</p><button class="choice" data-act="journal">${icon('book-open')}拾光手账</button>`;
  const body=`<nav class="chapters" aria-label="相册分章">${tabs.join('')}</nav>${prints?`<div class="prints">${prints}</div>`:finish}`;
  show(`场景相册 · ${count} / ${levels.length}`,body,'album');
  popup().scrollTop=0;
}
export function onwards(w){
  const next=paths(w),ahead=next.filter(id=>!optional.includes(id));
  const routes=[...new Set([...ahead.slice(0,2),...nearRoutes(w),...next])].slice(0,3);
  if(!routes.length&&w.current!==1)routes.push(1);
  const links=routes.map(id=>`<button data-act="depart" data-id="${id}">${byId(id).place}${icon('chevron-right')}</button>`);
  return links.length?`<nav class="departures" aria-label="沿信出发">${links.join('')}</nav>`:'';
}

function clipping(n){
  if(isLetter(n))return letterStamp(n.id);
  const {name}=siteAt(byId(n.id),n.key);
  return `<section class="jot"><div class="row who">${portrait(n.seat)}<b>${roles[n.seat]} · ${name}</b></div>
    <p>${n.text}</p></section>`;
}
function trinkets(w,id){
  const items=Object.values(w.gifts).filter(g=>chapter(g.id)===chapter(id));
  if(!items.length)return '';
  return `<div class="keepsakes">${items.map(g=>`<button data-act="gift" data-id="${g.id}">${icon('gem')}${names[g.id]}</button>`).join('')}</div>`;
}
function index(w,id){
  const current=chapter(id),pageIds=levels.filter(l=>chapter(l.id)===current);
  const starts=chapters.map((name,i)=>`<button data-act="page" data-id="${i*perChapter+1}" aria-pressed="${current===i}">${name}</button>`);
  const pages=pageIds.map(l=>`<button data-act="page" data-id="${l.id}" aria-current="${l.id===id}" class="${w.gifts[l.id]?'inked':''}">${number(l.id)}</button>`);
  return `<nav class="chapters leaves" aria-label="手账分章">${starts.join('')}</nav>
    <nav class="indices" aria-label="手账页码">${pages.join('')}</nav>`;
}
function bell(w,id){
  const g=w.gifts[4];
  if(!g)return '';
  const pinned=g.page===id;
  return `<button class="bookmark${pinned?' pinned':''}" data-act="pin" data-id="${id}">${icon('book-open')}${pinned?'书铃':'夹在此页'}</button>`;
}
export function journal(w,id){
  const notes=w.notes.filter(n=>n.id===id).reverse();
  const line=echo(w,id),memory=line?`<p class="echo">${line}</p>`:'';
  const level=byId(id),entry=notes.length?notes.map(clipping).join(''):'<p class="quiet untouched">这页还没有留下笔迹。</p>';
  const body=`<button id="toMemories" data-act="memories">${icon('message-circle-heart')}同行回忆${icon('chevron-right')}</button>${index(w,id)}
    <div class="spread"><section class="verso"><img class="plate" alt="${level.place}" src="${plates[id]}">
    <div class="trailing"><h3>${level.title}</h3>${bell(w,id)}</div>
    <p>${lines[id]}</p>${memory}${trinkets(w,id)}</section><section class="recto">${entry}</section></div>`;
  show(`${chapters[chapter(id)]} · 拾光手账`,body,'journal');
}
