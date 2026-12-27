import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('switch','分信岔舌',[0,-4.42,-2.38,1.234,5.857,.563]),prop('belt','四站环带',[0,0,-.14,1.572,8.249,.719]),
  prop('pouch','拱窗邮袋',[1,3.59,-2.923,1.28,5.814]),prop('returnway','花车库回流轨',[1,-4.49,1.621,1.281,5.916])];
const state={fork:0,pos:0,square:false,empty:false,inserted:false,back:false,hook:false};
const ending='空袋顶开了堵件。绳钩滑向了大篷顶，环带底下的花车库也开了一条缝。';
const stops=['入口','方窗','拱窗','回流口'];
function junction(s){
  return page(s.fork?'方角舌片探进了环带。':'弧形舌片朝着拱窗。','方袋的两角碰到圆窗总会折回来。方窗底下的舌片正好抵住袋底。',s.inserted?[]:[
    ['switch',s.fork?'换弧舌':'换方舌',{fork:1-s.fork},'环带旁的小舌片翻到了另一面。']]);
}
function belt(s){
  if(s.hook)return page('绳钩的尾巴卡在倒数第二块木板上。','长钩挨着花车库门的一根细绳。',[win('drop','让钩尾脱轨',ending)]);
  const next=wrap(s.pos,s.back?-1:1,4),ready=s.pos===1&&s.fork===1;
  const text=`${s.inserted?'空袋':s.square?'拱窗袋':'方袋'}停在${stops[s.pos]}。`;
  return page(text,'回流口紧挨入口，倒转一站就能从后面顶开堵件。环带每走一站都会停。',[
    ['step','走一站',{pos:next},`环带停在${stops[next]}。`],
    !s.square&&attempt(['split','拨开方袋'],ready,[{square:true,pos:0},'方袋落下，后面的拱窗袋到了入口。','袋角蹭了一下岔舌，仍在带上。']),
    s.inserted&&attempt(['bump','顶开堵件'],s.back&&s.pos===3,[{hook:true},'堵件向外弹开了，绳钩还拖着一小截。','袋口没能贴上堵件的背面。'])]);
}
function pouch(s){
  return page('拱窗下面有一只挂袋的空钩。','邮袋背后的弧形搭扣只能从拱窗脱下。压平后，袋底能抵住回流尾轨。',s.square&&!s.inserted?[
    !s.empty&&attempt(['take','卸下拱窗袋'],s.pos===2&&!s.fork,[{empty:true},'袋里的小信落进抽屉，只剩了空袋。','袋扣没有朝着弧形舌片。']),
    s.empty&&['replace','空袋翻面回带',{inserted:true,pos:0},'袋底朝前，贴住了入口的挡片。']]:[]);
}
function returnway(s){
  return page(s.back?'背轨反向咬住了环带。':'带背的短齿空转着。','堵件的正面是平的。背面有个能套住空袋的倒钩。',s.inserted&&!s.hook?[
    ['back',s.back?'改回顺向':'咬住回程齿',{back:!s.back},'环带的走向反过来了。']]:[]);
}
export const level=workshop({id:36,title:'分信台大冒险',place:'花车库上层',sites,ending,spawn:[[-2.15,2.91],[2.26,2.32]]},state,{switch:junction,belt,pouch,returnway});
export const route=trip([0,'switch','switch'],[0,'belt','step','split'],[0,'switch','switch'],[0,'belt','step','step'],
  [1,'pouch','take','replace'],[1,'returnway','back'],[0,'belt','step','bump','drop']);
