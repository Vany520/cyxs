import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('drip','摆嘴与双囊',[1,-4.13,-2.18,1.43,5.6]),prop('reed','短叶和三根桩',[0,0,-2.9,1.3,7.24,.75]),
  prop('axle','第二桩绞轴',[0,4.17,-2.03,1.32,5.23]),prop('railHook','侧栏活扣',[1,-3.84,1.51,1.15,5.1,.6])];
const state={step:0,root:false,tip:false,back:false,weight:false,taut:false,tied:false};
const ending='长叶卷起，花梗沿浮索翻上水面。花门和温室之间多了一座漂叶桥。';
function drain(s){
  if(s.step===2)return fail('drain','松开排水口','长叶正托着脚，水囊口被压住了。');
  if(s.tied&&!s.weight)return win('drain','松开排水口',ending);
  if(s.weight)return fail('drain','松开排水口','短叶还压着活扣，水囊口抬不起来。');
  return ['drain','松开排水口',{root:false,tip:false},'长叶缩回了廊下。站得住的桩没动。'];
}
function drip(s){
  const tip=s.root?['tip','向尖囊灌水',{tip:true},'第二节摊平，碰到了第二根桩。']:fail('tip','向尖囊灌水','尖端在原地翘了两下，根节还裹着它。');
  return page(s.tip?'长叶伸出两节。':s.root?'长叶铺到第一桩。':'两只水囊都瘪着。','根节包着尖节。每只水囊撑起的叶子刚好跨一段桩距。',[
    !s.root&&['root','向根囊灌水',{root:true},'根节慢慢摊开，刚好搭上第一根桩。'],!s.tip&&tip,s.root&&drain(s)]);
}
function reed(s){
  const cross=s.root?['cross','换到长叶',{step:2},'一离开短叶，卡槽立刻冒出了水面。']:fail('cross','试探长叶','第一根桩旁还是水。');
  const push=s.step===2?['push','推回短叶',{back:true},'短叶离开卡槽，漂回了外廊。']:fail('push','推回短叶','脚下的重量把叶柄压进了卡槽。');
  const jump=s.back&&s.tip?['stand','踏上第二桩',{step:3},'独立的木桩稳稳托住了鞋底。']:fail('stand','探向第二桩',s.back?'还差一节叶尖。':'短叶绊住了长叶根。');
  return page(s.step?'水下有一排绕着索的花梗。':'三根木桩向花门排开。','第一桩有条窄槽，第二桩上有个绞轴。第三桩紧挨花门。',[
    !s.step&&['ride','滑到第一桩',{step:1},'载人的短叶刚好沉进了卡槽。'],s.step===1&&cross,s.step&&!s.back&&push,s.step===2&&jump]);
}
function axle(s){
  const crank=s.weight?['crank','摇紧绞轴',{taut:true},'浮索绷直，另一端刚好够到栏杆。']:fail('crank','摇紧绞轴','活扣那一头漂走了。');
  return page(s.taut?'索下的花梗正在舒展。':'浮索从轴下穿往第三桩。','木轴只收得住两端都有拉力的绳。',[s.step===3&&!s.taut&&crank]);
}
function railHook(s){
  return page(s.weight?'活扣正好在手边。':'活扣在栏杆外面漂着。','踩上短叶时，叶柄能够着活扣。浮索固定后，就能退回廊上。',[
    s.back&&!s.weight&&!s.tied&&['board','踩住短叶',{weight:true},'脚下低了一截，手指碰到了活扣。'],
    s.taut&&!s.tied&&['tie','扣在栏杆上',{tied:true},'侧栏拉住了整根索。'],
    s.weight&&['back','回到外廊',{weight:false,taut:s.tied},'短叶浮起，排水口露了出来。']]);
}
export const level=workshop({id:19,title:'借一片荷叶',place:'温室外廊',sites,ending},state,{drip,reed,axle,railHook});
export const route=[[0,'reed','ride'],[1,'drip','root'],[0,'reed','cross'],[0,'reed','push'],[1,'drip','tip'],[0,'reed','stand'],
  [1,'railHook','board'],[0,'axle','crank'],[1,'railHook','tie'],[1,'railHook','back'],[1,'drip','drain']];
