import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('vane','风舵和双挡板',[0,-4.21,-2.02,1.47,5.71]),prop('sails','四叶风轮',[1,0,-3.15,2.19,7.54]),
  prop('bank','堤外的草茎夹',[0,4.16,-1.93,1.24,5.21,.61])];
const state={fitted:false,tail:0,wheel:0,flips:0,marked:0,sample:false};
const ending='近堤和远堤的草都站直了。两扇挡板贴平，原来这里够两个人并排走。';
export const slot=s=>1<<s.wheel;
export const hole=2,solids=15^hole;
export const windToRoad=s=>!!((solids^s.flips)&slot(s));
const glyph=['圆点','月牙','花瓣','星星'];
function lock(s){
  if(s.tail!==1)return fail('latch','锁舵过堤','近处的草全趴到了池里。');
  if(s.flips!==solids)return fail('latch','锁舵过堤',s.flips&hole?'草屑从叶片的通孔扑向了远堤。':'每过一片弧叶，远处就有一小丛草弯下去。');
  return s.marked===15?win('latch','锁舵过堤',ending):fail('latch','锁舵过堤','草茎夹还有空位，止转销穿不过去。');
}
function vane(s){
  const turn=(i,label)=>['tail'+i,`板尾朝${label}`,{tail:i},i===1?'横风贴着石墙走，近处的草站了起来。':'风扫过近堤，草尖都扎进了池水。'];
  return page(s.fitted?'舵柄在手里轻轻发颤。':'风舵座空着。','朝塔看，石墙在左，水池在右。近处的风从墙缝横扫过来。',s.fitted?[
    turn(1,'墙根'),turn(2,'堤面'),turn(3,'池面'),lock(s)]:[['fit','插入风舵',{fitted:true},'两扇挡板都跟着抬了头。']]);
}
function sails(s){
  const glyphName=glyph[s.wheel],open=slot(s)===hole;
  const line=open?'月牙叶有个通孔，凹面一侧的孔道通底沟。':'实心弧叶的凸面顺着背风坡伸进了底沟。';
  const face=s.flips&slot(s)?'凸':'凹';
  return page(`${glyphName}叶停在脚边，${face}面迎风。${s.marked&slot(s)?'一根草茎夹在叶边。':''}`,line,s.tail!==1?[
    fail('testWind','塞一片草','还没走到轮下，横风就把草吹跑了。')]:[
    ['turn','手摇一叶',{wheel:(s.wheel+1)%4,sample:false},'下一枚刻纹停在轮脚。'],
    ['testWind','塞一片草',{sample:true},windToRoad(s)?'草屑卷向了远堤。':'一片碎草落进了底沟。'],
    ['flip','反扣弧叶',{flips:s.flips^slot(s),sample:false},`${glyphName}叶翻过一面，${face==='凹'?'凸':'凹'}面朝风。`]]);
}
function bank(s){
  const text=s.sample?(windToRoad(s)?'碎草落在路上。':'沟里有一片草。'):'四个草夹各有一道刻纹。';
  const clamp=['mark','夹一根草茎',{marked:s.marked|slot(s)},`${glyph[s.wheel]}纹旁留下一根草茎，轮脚也能看见。`];
  return page(`${text}轮下是${glyph[s.wheel]}纹。`,'石墙脚下有一条底沟。四根草夹共用同一枚止转销。',[
    s.sample&&!(s.marked&slot(s))&&clamp]);
}
export const level=workshop({id:18,title:'风车堤岸',place:'背风堤',sites,ending},state,{vane,sails,bank});
export const route=[[0,'vane','fit'],[0,'vane','tail1'],[1,'sails','testWind'],[0,'bank','mark'],[1,'sails','flip'],[1,'sails','turn'],
  [1,'sails','testWind'],[0,'bank','mark'],[1,'sails','turn'],[1,'sails','testWind'],[0,'bank','mark'],[1,'sails','flip'],[1,'sails','turn'],
  [1,'sails','testWind'],[0,'bank','mark'],[1,'sails','flip'],[0,'vane','latch']];
