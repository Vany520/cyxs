import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('dock','南岸离合轮',[0,3.77,1.59,1.23,5.85,.62]),prop('pad','大叶硬脉',[1,0,-2.67,1.16,7.58,.82]),
  prop('fork','西码头木叉',[1,-4.05,-2.1,1.34,5.5]),prop('outlet','东分水扣',[0,4.02,-1.78,1.05,4.95,.64])];
const state={board:false,top:0,bottom:0,forked:false,pin:false,catch:false,passenger:false,lash:false};
const compass=['南','西','北','东'];
const ending='两柄锁在轴上，池底露出半只分水轮。外廊的滴水槽通了水。';
function dock(s){
  const turn=(name,d)=>[d===1?'west':'east',`往${name}转一格`,{top:(s.top+d)%4,bottom:(s.bottom+4-d)%4},`上叶转向${compass[(s.top+d)%4]}，下叶转向${compass[(s.bottom+4-d)%4]}。`];
  const step=s.bottom===0?['step','踩上硬脉',{passenger:true},'细脉承住了鞋底，叶心凹下去一点。']:fail('step','踩上叶缘','浮萍散了，软叶背卷回水面。');
  return page(s.pin?`上叶靠西，下叶朝${compass[s.bottom]}。`:`大叶向${compass[s.top]}，底叶向${compass[s.bottom]}。`,'以风车作北。叶尖的硬脉能托人，软叶背挤着浮萍。',s.pin?[
    !s.catch&&['catch','翻起岸扣',{catch:true},'底叶的齿圈浮出水面。'],s.catch&&!s.passenger&&step]:[turn('西',1),turn('东',3)]);
}
function pad(s){
  const board=s.top===0?['ride','登上大叶',{board:true},'叶片一沉，池心的底叶轻轻一颤。']:fail('ride','登上大叶','硬脉没对着南岸，叶边软绵绵地卷了起来。');
  const engage=s.top===1?['reach','够西岸木叉',{forked:true},'叉根抵住了离合销。']:fail('reach','够岸边木叉','西码头还在胳膊够不到的地方。');
  return page(s.board?'叶尖随轴转，脚跟没沾水。':'大叶尖有两道鞋印。','每拨一格，上下两片叶就会朝相反方向各转四分之一圈。',s.board?[!s.forked&&engage]:[board]);
}
function fork(s){
  const shift=d=>[d===1?'forward':'reverse',d===1?'推木叉':'拉木叉',{bottom:(s.bottom+d)%4},`上层没动，下层朝${compass[(s.bottom+d)%4]}了。`];
  const release=s.forked&&s.top===1?['release','顶开离合销',{pin:true},'大叶扣在西岸，木叉咬住了下层齿圈。']:fail('release','顶开离合销','木叉还缺一个从叶尖压下来的支点。');
  return page(s.pin?'木叉另一头咬住了底叶。':'一只木叉连着西码头。','木叉可以分开两根叶柄。水草下藏着第二个齿圈。',s.pin?[
    s.catch&&!s.lash&&shift(1),s.catch&&!s.lash&&shift(3)]:[release]);
}
function outlet(s){
  const knot=s.bottom===3?['tie','拢住叶柄',{lash:true},'叶柄抵住了东口的黄铜锁片。']:fail('tie','拢住叶柄','木扣和叶柄还隔着一段水。');
  return page(s.lash?'两根叶柄都停住了。':'东面的分水口还空着。','凹槽的尖角刚好衔住叶柄。',s.passenger?[s.lash?win('sluice','扣住分水轮',ending):knot]:[]);
}
export const level=workshop({id:13,title:'叶子渡口',place:'莲池渡口',sites,ending},state,{dock,pad,fork,outlet});
export const route=[[1,'pad','ride'],[0,'dock','west'],[1,'pad','reach'],[1,'fork','release'],[0,'dock','catch'],[1,'fork','forward'],
  [0,'dock','step'],[1,'fork','reverse'],[0,'outlet','tie'],[0,'outlet','sluice']];
