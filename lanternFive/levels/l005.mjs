import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('bags','星砂秤兜',[null,-4.12,-2.21,1.47,5.95]),prop('shaft','双轨秤井',[0,0,-3,2.09,7.1]),
  prop('scale','刻度与压杆',[1,4.17,-1.68,1.48,5.5])];
const state={copper:false,one:0,two:0,four:0,side:1,trial:false,latched:false,lift:0,rail:0};
const ending='铜板扣进月牙槽，一团暖雾从深井里挤了出来。';
export const loads=s=>[1,2].map(side=>Number(side===1)+Number(s.one===side)+2*Number(s.two===side)+4*Number(s.four===side));
const sackNames=['托盘','左兜','右兜'];
function sack(s,key,dots){
  const to=s[key]===s.side?0:s.side;
  return [key,`${to?'放入':'取出'}${dots}点袋`,{[key]:to},`${dots}点袋回落到${sackNames[to]}，秤针轻轻一颤。`];
}
function bags(s){
  const [a,b]=loads(s);
  const toggle=['swapPan',`转向${s.side===1?'右':'左'}兜`,{side:3-s.side},'托盘绕过秤心，贴到了另一边。'];
  return page(`左${a}格，右${b}格。托盘正对${sackNames[s.side]}。`,s.copper?'铜扣缝死在左兜，占了一格重量。':'左兜布套鼓了一小块，空着也有点沉。',s.latched?[]:[
    !s.copper&&['cloth','掀开布套',{copper:true},'布里有一粒铜扣，正好重一格。'],toggle,sack(s,'one','一'),sack(s,'two','二'),sack(s,'four','四')]);
}
function lock(s){
  const [a,b]=loads(s),why=a!==b?'两根针一高一低，压杆歪了。':a!==4?'两头平了，针尖却够不到第四格的旧痕。':!s.copper?'布套还卷在铜扣上，挡住了压杆。':'空篮还没试过井壁，轨道闩没有松。';
  return a===4&&b===4&&s.copper&&s.trial?['lock','压住秤杆',{latched:true,lift:1},'两针贴住旧痕，热板落进篮底。']:fail('lock','压住秤杆',why);
}
function scale(s){
  const [a,b]=loads(s);
  const up=s.lift===1&&!s.rail?fail('hoist','升一段','篮沿抵住炉边的探砖。'):s.lift===2&&s.rail?fail('hoist','升一段','上方没有出口，井口在靠炉的一边。'):
    ['hoist','升一段',{lift:s.lift+1},s.lift===1?'砖头滑到篮底下了。':'篮口和炉边印台一样高。'];
  return page(`指针一边${a}格，另一边${b}格。`,'两排刻度都有一道第四格的旧痕，顶层的口开在炉侧。',s.latched?[
    s.lift<3&&up,s.lift>1&&['lower','降回横槽',{lift:s.lift-1,rail:s.lift===3?0:1},'棘轮退到上一个支点。']]:[
    ['test','摇空篮',{trial:true},'空篮在半途撞砖停了一下，又落回井底。'],lock(s)]);
}
function shaft(s){
  return page(s.lift===3?'热板正冒着气。':s.rail?'篮子在外轨。':'吊篮挨着炉边立轨。','炉侧有一块砖探出墙，砖的上、下各开一道横槽。',[
    s.latched&&s.lift<3&&['cross','沿横槽推篮',{rail:1-s.rail},s.rail?'篮子回到炉侧。':'吊篮离开了炉边的轨。'],s.lift===3&&win('dock','扣板入台',ending)]);
}
export const level=workshop({id:5,title:'星屑分两袋',place:'下沉储间',sites,ending},state,{bags,shaft,scale});
export const route=[[0,'bags','cloth'],[0,'bags','one'],[0,'bags','two'],[0,'bags','swapPan'],[0,'bags','four'],[1,'scale','test'],
  [1,'scale','lock'],[0,'shaft','cross'],[1,'scale','hoist'],[0,'shaft','cross'],[1,'scale','hoist'],[0,'shaft','dock']];
