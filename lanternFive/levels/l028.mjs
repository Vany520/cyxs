import {prop,page,win,workshop,trip} from './relay.mjs';

const sites=[prop('port','左舷桨架',[0,-4.16,-1.08,1.31,6.18]),prop('channel','六门航道',[0,0,-3,1.19,8.61,.81]),
  prop('starboard','右舷桨架',[1,4.16,-1.08,1.31,6.18]),prop('mailbag','船头邮袋',[1,3.98,2.33,1.29,5.4])];
export const gates=[1,-1,0,1,0,-1],drift=[0,0,1,1,-1,-1];
const side=['左','中','右'],state={dry:false,free:false,gate:0,oar:0,miss:0,home:false};
const ending='岸边六盏浮灯连成了一行。信封干干的，两人的鞋尖却湿透了。';
function channel(s){
  const line=s.gate===6?'水道尽头的灯亮了。':`第${s.gate+1}道灯在${side[gates[s.gate]+1]}边，漂叶${['向左','停住','向右'][drift[s.gate]+1]}。`;
  return page(line,'两桨一样深，船只跟漂叶走；左桨深一格，船头向右挪一格，右桨反过来。',[
    s.dry&&!s.free&&['push','离岸',{free:true},'船从浮牌边滑向第一道门。'],s.home&&win('moor','系在末桩',ending)]);
}
function mailbag(s){
  return page(s.dry?'袋口的蜡边压得很平。':'邮袋底的蜡布还卷着。','扣好袋口才不怕浪。靠岸桩上有六圈黄铜。',[
    !s.dry&&['cover','包好蜡布',{dry:true},'信封缩进了蜡布内侧。'],s.gate===6&&!s.home&&['reach','递出缆头',{home:true},'岸上的木钩接住了缆。']]);
}
function pull(s,seat,n){
  const action=n===1?'skim':'dig',label=n===1?'浅划一格':'深划两格';
  if(!s.oar)return [action,label,{oar:n,miss:0},`桨叶入水${n}格，船在浮灯前停住了。`];
  const x=drift[s.gate]+(seat?s.oar-n:n-s.oar),d=x-gates[s.gate];
  const text=d?`船偏${d<0?'左':'右'}，擦到浮垫，退回这道门。`:`第${s.gate+1}盏灯亮了，先划的手换到了另一舷。`;
  return [action,label,{oar:0,gate:s.gate+Number(!d),miss:Math.sign(d)},text];
}
function paddle(s,seat){
  const i=s.gate,first=i%2===seat;
  if(!s.free||i===6)return page('两支桨靠着船沿。','左右桨各有两道浸水线。');
  const wind=['左漂一格','水面静止','右漂一格'][drift[i]+1];
  const grip=s.oar?`${first?'这边':'对面'}桨已入水${s.oar}格。`:`${i%2?'右':'左'}桨在水面。`;
  const cancel=['undo','提桨',{oar:0},'桨尖离水，船头没动。'];
  return page(`${i+1} 号门偏${side[gates[i]+1]}，${wind}。${grip}`,'同深只随水漂。左桨更深船向右，右桨更深船向左。',
    first&&s.oar?[cancel]:first||s.oar?[pull(s,seat,1),pull(s,seat,2)]:[]);
}
export const level=workshop({id:28,title:'水上邮差',place:'六门水道',sites,ending},state,{port:paddle,channel,starboard:paddle,mailbag});
export const route=trip([1,'mailbag','cover'],[0,'channel','push'],[0,'port','dig'],[1,'starboard','skim','dig'],[0,'port','skim','skim'],
  [1,'starboard','dig','skim'],[0,'port','skim','dig'],[1,'starboard','skim','dig'],[0,'port','dig'],[1,'mailbag','reach'],[0,'channel','moor']);
