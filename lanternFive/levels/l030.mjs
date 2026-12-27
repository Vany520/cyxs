import {prop,page,win,workshop,trip,lit,attempt} from './relay.mjs';

const sites=[prop('ballast','三块压舱石',[1,-4.33,-1.84,1.33,5.8]),prop('barge','装灯的船',[0,0,-3,1.61,7.62,.46]),
  prop('rails','岸上双轨',[0,4.17,-1.63,1.24,5.51]),prop('pier','票亭栈桥',[1,3.89,1.9,1.2,5.71])];
const state={weight:0,rail:0,cargo:0,lash:false,bridge:false};
const stones=[2,3,4];
export const draft=s=>Number(!s.cargo)*3+stones.reduce((n,x,i)=>n+(lit(s.weight,1<<i)?x:0),0);
const ending='旅行港灯稳稳落到岸上，亮着的仍是外圈。票亭里飘出来一丝甜味，山上的灯一排接一排亮了。';
function ballast(s){
  const now=draft(s),toggle=(v,i)=>{
    const n=1<<i,remove=lit(s.weight,n);
    return ['rock'+v,`${remove?'移出':'压入'}${v}格石`,{weight:s.weight^n},`船身${remove?'升高':'沉下'}了${v}格。`];
  };
  return page(`吃水${now}格，${s.cargo?'灯已离船':'灯占三格'}。`,'木牌上的两道水痕，一道有轨道的十字铆钉，一道有栈桥的横木纹。',s.bridge?[]:stones.map(toggle));
}
function barge(s){
  return page(`灯架跟船身一起浮动，吃水${draft(s)}格。`,'船舷的轨口对着第七格，岸上横档有两段。灯箱脚下的木托宽过一根轨。',[
    !s.lash&&['release','松护灯绳',{lash:true},'港灯还好好地扣在木托里。'],
    s.lash&&!s.cargo&&attempt(['push','推上中架'],draft(s)===7&&s.rail===2,[{cargo:1},'灯落在中架，船身忽然浮高了三格。',draft(s)!==7?'船舷的轨口错开了。':'木托下还缺一截轨。']),
    s.bridge&&win('call','递出双人票',ending)]);
}
function rails(s){
  return page(s.cargo?'木托的轮子抵在岸侧挡块边。':'两段轨道可以从岸上伸出去。','内段有深槽，外段有舌头，木托的轮缘正好卡进合起来的槽。',[
    s.rail<2&&['extend','伸出一段',{rail:s.rail+1},s.rail?'外轨咬住了内轨。':'内轨伸到半路。'],
    s.cargo===1&&['park','移上岸台',{cargo:2},'外圈灯照亮了票亭门缝。'],
    s.cargo===2&&['fold','翻轨作踏板',{cargo:3},'轨背的横木朝上，栈桥还差最后一点。']]);
}
function pier(s){
  return page('栈桥木纹在第六格齐平。','没有灯的船浮得更高。第六格刻着一只回头望的小船。',s.cargo===3&&!s.bridge?[
    attempt(['land','搭好栈桥'],draft(s)===6,[{bridge:true},'船头贴着栈桥，两个人的票从窗缝滑了下来。','船帮和横木还差几格。'])]:[]);
}
export const level=workshop({id:30,title:'灯船进坞',place:'暮色船坞',sites,ending},state,{ballast,barge,rails,pier});
export const route=trip([1,'ballast','rock4'],[0,'barge','release'],[0,'rails','extend','extend'],[0,'barge','push'],[0,'rails','park','fold'],[1,'ballast','rock2'],[1,'pier','land'],[0,'barge','call']);
