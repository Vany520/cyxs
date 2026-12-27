import {prop,page,win,workshop,trip} from './relay.mjs';

const sites=[prop('wing','纸机翼尖',[0,-4.421,-2.85,1.23,6.161,.636]),prop('strip','双弧试飞台',[1,-.49,-1.62,1.737,8.679,.515]),
  prop('vane','三色侧风旗',[1,4.791,1.329,1.577,6.381]),prop('pin','尾端平衡夹',[0,3.58,-2.92,1.158,5.67])];
const state={fold:0,pin:0,wind:0,mark:0,flight:0};
const ending='纸飞机擦着旗索飞回起点，身后留下一条浅浅的弧。那条弧穿过大篷顶，刚好落在绳钩的另一头。';
const sides=['左','平','右'];
function wing(s){
  const fold=(name,n)=>[name,`折${sides[n+1]}翼尖`,{fold:n},`纸机脱手会先向${sides[n+1]}边偏一格。`];
  return page(s.fold?`${sides[s.fold+1]}翼抬起了一格。`:'两边翼尖都平着。',
    '试台最左边的旗子，离中线有两道折痕那么远。翼尖每抬高一边，只能偏过一道。',s.flight?[]:[fold('left',-1),fold('right',1)]);
}
function vane(s){
  return page(s.mark?'旗背的一道弧往右弯，最右边有两道短线。':`飘带${['朝左','垂下','朝右'][s.wind+1]}。`,
    '飘带往哪边卷，纸机就再往哪边偏一道。回程那面旗上的折线是反过来的。',s.flight?[]:[
    ['west','让旗尾向左',{wind:-1},'左边的飘带鼓了起来。'],['east','让旗尾向右',{wind:1},'右边的飘带鼓了起来。']]);
}
function pin(s){
  return page(s.pin===1?'夹子在机头。':s.pin===2?'尾翼沉了下来。':'两条翼缝后边，夹子只留下一道白印。',
    '去程旗的低处有夹痕。回程的旗尾拖在上边，机头必须比尾巴轻。',s.flight===3?[
      win('mark','描下两段弧线',ending)]:s.flight?[]:[
      ['nose','夹在机头',{pin:1},'机头往下垂了一点。'],['tail','夹在机尾',{pin:2},'机头朝上翘起。']]);
}
function strip(s){
  const expected=s.mark?2:-2,x=s.fold+s.wind,ok=x===expected&&s.pin===1+s.mark;
  const result=s.mark?'纸机从旗索上边回来了。':'纸机擦过旗尾下边，旗背翻出了另一条弧。';
  const lost=x!==expected?'纸机偏离了旗索，滑进旁边的兜网。':'纸机在旗索上碰了一下，高低差了一格。';
  return page(s.flight===1?'纸机落进网兜。':s.mark?'旗背朝着返航那一侧。':'三条线，正中只有一根细旗杆。',
    '翼和风各管一道折痕。旗根那一段走低处，旗背那一段要往高处飞。',s.flight===3?[]:s.flight?[
    ['recover','沿细绳收机',{flight:0},'飞机顺着细绳滑回起点，旗上的折痕没有变。']]:[
    ['fly','沿旗索放飞',{mark:ok?1:s.mark,flight:ok?s.mark?3:2:1},ok?result:lost]]);
}
export const level=workshop({id:37,title:'纸飞机试飞',place:'彩旗试飞场',sites,ending},state,{wing,vane,strip,pin});
export const route=trip([0,'wing','left'],[0,'pin','nose'],[1,'vane','west'],[1,'strip','fly','recover'],
  [0,'wing','right'],[0,'pin','tail'],[1,'vane','east'],[1,'strip','fly'],[0,'pin','mark']);
