import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('rail','空齿滑轨',[0,0,-3.081,1.689,8.082]),prop('long','长夹外线',[0,-4.242,-1.74,1.43,5.88]),
  prop('short','短夹内槽',[1,4.303,-1.734,1.46,5.99]),prop('cord','玩偶绳端',[1,3.874,1.846,1.247,5.32])];
const state={loose:false,line:'LL_SS',held:false,locked:false};
const ending='两对衣夹交换了位置，玩偶绳不再跑偏。绳子那头，一截蓝色布鳍在床单外拍了两下。';
export const symbols=line=>[...line].map(c=>({S:'短',L:'长',_:'空'})[c]).join(' · ');
function rail(s){
  return page(symbols(s.line),'空槽留在中间，外线尽头挂两只长夹，内槽尽头挂两只短夹。滑轨上的旧脚印有时隔了一齿。',s.locked?[
    win('lock','合上外轨',ending)]:s.loose?[]:[['open','松开缺齿挡片',{loose:true},'空出来的那一格在两对衣夹中间。']]);
}
function shift(s,seat,[distance,id,label]){
  const line=[...s.line],gap=line.indexOf('_'),start=gap+distance*(seat?1:-1),type=seat?'S':'L';
  if(line[start]!==type)return;
  if(Math.abs(distance)===2&&line[(start+gap)/2]===type)return;
  line[gap]=type;line[start]='_';
  const next=line.join('');
  return [id,label,{line:next},`滑轨上：${symbols(next)}。`];
}
function clip(s,seat){
  const name=seat?'短夹向左':'长夹向右';
  const choices=[[1,'step','挪进空齿'],[2,'jump','越过一夹'],[-1,'back','退一齿'],[-2,'reverse','跨回原槽']];
  return page(symbols(s.line),`${name}。空齿挨着就能挪，隔着另一种夹子也能越过去。同样长的夹脚会绊在一起。`,
    !s.loose||s.held?[]:choices.map(move=>shift(s,seat,move)));
}
function cord(s){
  return page('蓝线系在右边的外轨，白线系在左边的内槽。','蓝线下压着两个长夹印，白线上只剩两点浅浅的短印。',!s.loose||s.locked?[]:s.held?[
    ['bite','让夹口咬住绳结',{locked:true},'长夹和短夹一齐合拢，绳头从缝里弹出来。']]:[
    attempt(['pull','试拉玩偶绳'],s.line==='SS_LL',[{held:true},'白线和蓝线正好吃住两对夹脚。','绳子一动就跑偏，夹印没有全对上。'])]);
}
export const level=workshop({id:43,title:'衣夹排排站',place:'缺齿线场',sites,ending},state,{rail,long:clip,short:clip,cord});
export const route=trip([0,'rail','open'],[0,'long','step'],[1,'short','jump','step'],[0,'long','jump','jump'],
  [1,'short','step','jump'],[0,'long','step'],[1,'cord','pull','bite'],[0,'rail','lock']);
