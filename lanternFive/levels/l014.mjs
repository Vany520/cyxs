import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('canal','泉嘴和弯渠',[1,-4.27,-2.05,1.41,5.75]),prop('root','西根叶鞘',[1,-3.79,1.54,1.34,5.54]),
  prop('buds','并蒂花和卷叶',[0,0,-3.05,1.78,7,.52]),prop('basin','五格泉斗',[0,4.06,-2.28,1.33,5.55])];
const state={plug:false,channel:0,east:0,pool:0,curl:0,west:0,sheath:false,stood:false,direction:0};
const ending='两朵花从同一根枝头探出来，花瓣叠成了通往温室的阶梯。';
export const volume=s=>5-s.east-s.west-s.curl-s.pool;
function canal(s){
  return page(s.plug?'木塞和出水嘴严丝合缝。':'泉嘴下面挂着一颗水珠。','直渠的唇比嘴高一指，弯渠却低一指。木塞和侧孔一样粗。',[
    ['plug','堵住侧孔',{plug:true},'旁边不再滴水。'],['straight','拨通直渠',{channel:1},'泉口抵在高高的渠壁上。'],
    ['bend','拨通弯渠',{channel:2},'低处的弯渠接住了水嘴。']]);
}
function pour(s){
  const amount=volume(s);
  if(!s.plug)return ['pour','倾泉斗',{pool:s.pool+amount},'斗里浅了，池底冒出一串泡泡。'];
  if(s.channel!==2)return fail('pour','倾泉斗','斗里的水没少，渠口也是干的。');
  if(!s.east)return ['pour','倾泉斗',{east:3},'东根杯满到第三格，花瓣托起一片卷叶。泉斗里还剩两格。'];
  return ['pour','倾泉斗',{curl:s.curl+amount},'多出来的两格水沿杯口慢慢滚进了卷叶。'];
}
function basin(s){
  return page(`泉斗还剩${volume(s)}格，东杯${s.east}格，卷叶${s.curl}格。`,'泉斗共五格，东花根杯只有三格。回池轮会把洒下去的水重新送上来。',[
    volume(s)>0&&pour(s),s.pool>0&&['recover','摇回池轮',{pool:0},`${s.pool}格水回到了斗里。`]]);
}
function buds(s){
  const tip=s.direction===1&&s.sheath?['tip','倾下卷叶',{west:s.west+s.curl,curl:0},'两格余水滑进西杯，另一朵花抬起了头。']:
    ['tip','倾下卷叶',{pool:s.pool+s.curl,curl:0},s.direction===2?'水落到了池心。':'水从叶鞘外沿滑下池去。'];
  return page(s.east===3?'东花展开，卷起的叶尖高出西岸。':'两朵花挨得很近，都没精打采的。','东杯的缺口正对卷叶。叶尖可以翻向西岸，也可以翻向池心。',[
    s.east===3&&!s.stood&&['rise','踏上东瓣',{stood:true},'花瓣托住了脚，卷叶恰好在手边。'],
    s.stood&&['west','叶尖朝西',{direction:1},'卷叶探向了另一只根杯。'],s.stood&&['center','叶尖朝池',{direction:2},'叶尖垂在水面上。'],s.direction&&s.curl&&tip]);
}
function root(s){
  return page(s.sheath?`西根的杯子里有${s.west}格水。`:'叶鞘底下有个硬硬的杯沿。','从后面能摸到两道刻度，叶鞘正挡着杯口。',[
    !s.sheath&&['unveil','拨开叶鞘',{sheath:true},'杯里是干的，一共两格。'],s.west===2&&win('bloom','踩稳西瓣',ending)]);
}
export const level=workshop({id:14,title:'并蒂花开',place:'莲池花梯',sites,ending},state,{canal,root,buds,basin});
export const route=[[1,'canal','plug'],[1,'canal','bend'],[0,'basin','pour'],[0,'basin','pour'],[0,'buds','rise'],[1,'root','unveil'],[0,'buds','west'],
  [0,'buds','tip'],[1,'root','bloom']];
