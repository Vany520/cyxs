import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('box','港灯耐雨箱',[0,-4.349,-1.843,1.479,6.562]),prop('bend','转角托架',[1,0,-3.028,1.38,8.474,.569]),
  prop('ramp','屋脊折坡',[0,4.368,-1.862,1.457,6.331]),prop('eaves','檐下楼梯',[1,-3.906,1.841,1.518,5.978])];
const state={lined:false,lamp:false,core:false,sealed:false,pos:0,brake:false,turn:0,held:false,ramp:0,ladder:false};
const ending='两只玩偶在侧袋里挨着。箱窗里，港灯只亮着外圈。檐梯落到底，楼下传来断断续续的琴声。月月把还没寄出的信又往怀里拢了拢。';
function box(s){
  if(s.sealed)return page(s.pos?'轮印在转角停住。':'琥珀色外圈透过了箱窗。',
    '箱轮之间的凹槽能咬住日影板留下的那条线。转角的木托足够把箱子放下。',s.brake?[]:s.pos?[
      ['back','退回装箱台',{pos:0},'箱子沿旧轮印退了回来。']]:[['push','沿影线推到弯口',{pos:1},'前轮碰到了托架。箱底还没完全贴上去。']]);
  return page(s.lamp?'灯座已经贴住软布。':'蓝色耐雨箱留着一方圆窗。','圆窗下面有四个防震角。布里侧留着灯座压出来的圆印，两边还有鼓鼓的软口袋。',[
    !s.lined&&['line','铺好软布',{lined:true},'布角塞进了箱底，侧袋里的玩偶也坐稳了。'],
    !s.lamp&&attempt(['insert','放入港灯'],s.lined,[{lamp:true},'琥珀色灯圈落在圆窗正中。','箱底太硬，灯座一放就滑。']),
    s.lamp&&['seal','扣紧防雨盖',{sealed:true},'盖上的水珠顺着边沿滚了下去。']]);
}
function bend(s){
  const label=['来时的直轨','通天窗的岔轨','檐口的弯轨'][s.turn];
  if(s.held)return page('箱底压在转角的两只托脚上。','折坡的底脚嵌进黄铜槽，连成一道弯轨。',s.ramp===2&&s.pos===1?[
    ['send','送下折坡',{pos:2},'箱子平稳地滑到了屋檐下。箱底压出半截软梯。']]:[]);
  return page(`托架朝着${label}。`,'前轮下有一道停车槽。外侧的短轨通天窗，带黄铜背的弯轨通屋檐。',s.pos!==1?[]:!s.brake?[
    ['park','踩住轮挡',{brake:true},'箱轮卡进凹槽，两只手暂时可以歇一歇。']]:[
    ['turn','转一个槽口',{turn:wrap(s.turn,1,3)},'木托和灯箱一起转了一格。'],
    attempt(['hold','接过箱重'],s.turn===2,[{held:true},'月月：“我托住了，你那边可以抽坡板了。”','托脚还在旧轨外边，先把箱子放回轮挡上。'])]);
}
function ramp(s){
  return page('两张薄木板在斜影下合成了一块。','折起时，底脚压在箱子原来的轨道上。转角托稳，底脚才会松。',!s.held||s.ramp===2?[]:s.ramp?[
    ['seat','把坡脚落进铜槽',{ramp:2},'折坡贴合了弯轨，檐下的托盘也抬起来了。']]:[
    ['unfold','抽出折坡',{ramp:1},'上半截挂住了屋脊。']]);
}
function eaves(s){
  return page(s.ladder?'一把木梯垂到看不见的地方。':'檐口下面有一只空托盘。','箱重能压开梯扣。木梯下方有一束窄光，从一间很高的屋子里漏出来。',s.ladder?[
    win('descend','并肩走下檐梯',ending)]:s.pos===2?[['lower','把箱子放上托盘',{pos:3,ladder:true},'箱子落稳了。咔嗒，檐梯在脚边展开。']]:[]);
}
export const level=workshop({id:50,title:'灯箱过屋脊',place:'转角檐梯',sites,ending},state,{box,bend,ramp,eaves});
export const route=trip([0,'box','line','insert','seal','push'],[1,'bend','park','turn','turn','hold'],[0,'ramp','unfold','seat'],
  [1,'bend','send'],[1,'eaves','lower','descend']);
