import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('dish','挑泡接盘',[1,-4.239,-1.643,1.524,5.89]),prop('bubbles','大小泡泡池',[0,-.094,-2.924,1.7,7.945,.584]),
  prop('basket','云上观景篮',[1,4.212,-2.081,2.358,8.368,.284]),prop('bag','风囊小踏板',[0,-3.956,1.864,1.191,5.472])];
const state={slot:0,caught:0,stepped:false,riding:false,vent:0,air:0,lock:false};
const ending='云糖棚顶，木马和分信台刚好围成一个圆。观景篮停在了高处，满园都是倒过来的小小倒影。';
const skins=['一圈亮边','两圈亮边，一道裂纹','两圈完整亮边'];
function dish(s){
  const strong=s.slot===2;
  return page(s.caught===1?'泡泡瘪在了盘里。':`盘上方有${skins[s.slot]}。`,'盘子底下的脚印绕着两圈水痕。只有外边一整圈都没缺口，才托得住脚。',s.stepped?[]:s.caught?[
    ['release','沉下接盘',{caught:0},'旧泡落回了水里，新的一串跟着飘上来。']]:[
    ['next','换一颗泡泡',{slot:wrap(s.slot,1,3)},'又一个小小的倒影滑过盘沿。'],
    ['scoop','兜住泡泡',{caught:strong?2:1},strong?'一颗沉甸甸的泡泡落到池心。':'边沿漏了气，泡泡还有半颗留在盘上。']]);
}
function bubbles(s){
  return page(s.stepped?'脚下厚厚的一圈亮边连着右边的风管。':'水里有两只瘪下去的气囊。','一边吃重，另一边就鼓起来。通观景篮的风管刻着一片朝左的白叶。',s.stepped?[
    s.air===2&&!s.lock&&['clip','扣住池边气阀',{lock:true},'空气留在了厚泡里，篮底不再打晃。']]:[
    attempt(['step','踩住泡心'],s.caught===2,[{stepped:true},'风管从池底浮了起来。','鞋底只拍到几滴水，泡泡还在接盘边上。'])]);
}
function basket(s){
  return page(['篮底还靠在台阶上。','篮子离地一层。','篮沿和棚顶齐平。'][s.air],'吊篮横档有上下两颗小铜铃。风一停，铃就不响了。',s.lock?[win('view','翻下观景扶手',ending)]:[
    s.stepped&&!s.riding&&['board','迈进观景篮',{riding:true},'脚下的风囊被压扁了，另一边翘了起来。']]);
}
function bag(s){
  return page(s.vent?'左管开了一条缝。':'右管正朝着水池。','踏板下，白叶从左管绕到篮底。池里的泡泡还可以再吃两口风。',!s.riding||s.lock?[]:[
    ['valve','换一根风管',{vent:1-s.vent},'风口换到了另一边。'],
    s.air<2&&attempt(['push','压空风囊'],s.vent===1,[{air:s.air+1},'观景篮升高一层。','小泡泡在水边挤成了一堆。']),
    s.air&&['vent','轻轻泄气',{air:s.air-1},'篮子慢慢回到下一层。']]);
}
export const level=workshop({id:34,title:'泡泡会飞走',place:'倒影气泡池',sites,ending,spawn:[[-1.55,3.127],[.792,3.493]]},state,{dish,bubbles,basket,bag});
export const route=trip([1,'dish','next','next','scoop'],[0,'bubbles','step'],[1,'basket','board'],[0,'bag','valve','push','push'],[0,'bubbles','clip'],[1,'basket','view']);
