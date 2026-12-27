import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('stool','轮凳和挡槽',[0,-4.1,-2,1.28,5.7]),prop('ladder','梁上的挑绳叉',[0,0,-3,2.05,6.96]),
  prop('rings','炉边的大小圈',[1,4.07,-2.25,1.45,5.85]),prop('brake','轨尾刹片',[1,3.85,1.65,1.12,4.65])];
const ending='横档逐根翻平，书房的高窗第一次和炉火在同一条线上。';
const state={brake:false,stool:0,loose:false,tug:false,fork:false,home:false,tied:false,drop:false,smooth:false,big:false};
function brake(s){
  return page(s.brake?'铁片咬在轮槽里。':'两道深印从这里一直延伸到梁下。','踏板一端有弧槽，槽宽和凳轮一样。',[
    !s.brake&&['stopper','踩下刹片',{brake:true},'挡片顶起，凳脚有了个靠山。'],
    s.brake&&!s.stool&&['freeWheel','松开刹片',{brake:false},'车轮又能滑过挡槽了。']]);
}
function stool(s){
  const push=s.brake?['push','沿轨推凳',{stool:1},'凳轮凑进了弧槽，踏台就在头顶。']:fail('push','沿轨推凳','凳子越过凹槽，又沿着斜轨滑了回来。');
  return page(['轮凳被斜坡牵着走。','凳面稳住了。','从这里够得着挑绳叉。'][s.stool],'旧轮印尽头正对梁边，两根边绳在那儿交叉。',[
    !s.stool&&push,s.stool===1&&['climb','踩上踏台',{stool:2},'踏台的支脚弹开，肩膀挨到了木梁。'],
    s.stool===1&&['back','拉回轮凳',{stool:0},'凳子退了一截。']]);
}
function ladder(s){
  const head=s.stool===2?['unhook','松开梯头',{loose:true},'两只铁圈从梁上滑到炉边。']:fail('unhook','够梯头','指尖只碰到了最底下一根横档。');
  const fork=s.tug?['pickFront','挑开前环',{fork:true},'前环松了，粗绳可以绕过梁柱。']:fail('pickFront','挑开前环','两条绳搅在一块，挑绳叉插不进去。');
  const tie=s.home?['tie','挂回前环',{tied:true},'两根绳平行垂下，横档不再拧着。']:['tie','挂回前环',{fork:false},'横档又扭成一股，原来的交叉还在。'];
  const moves=!s.loose?[head]:s.tied?[!s.drop&&['lower','放下软梯',{drop:true},'梯脚落地，扎手的木刺全朝上。']]:
    s.fork?[tie]:[fork,fail('pickBack','挑开后环','细绳被粗绳压在下面，越挑越紧。')];
  return page(s.tied?'横档都朝同一边了。':s.tug?'粗绳跟着大圈跳了一下。':'上梁的绳结紧得像一股麻花。','前后各一只导环，靠外的粗绳接着炉边的大铁圈。',moves);
}
function rings(s){
  const right=s.smooth?['big','大圈套粗钩',{big:true},'大圈扣稳，绳头贴着炉侧。']:fail('big','大圈套粗钩','抬手时横档上的木刺勾住了袖子。');
  const small=s.big?win('small','小圈扣细钩',ending):fail('small','小圈扣细钩','大圈还晃着，梯脚翘起来了。');
  const feet=[!s.big&&['flip','翻转横档',{smooth:!s.smooth},s.smooth?'木刺露了出来。':'摸上去光滑了。'],
    !s.big&&right,small,!s.big&&fail('wrong','小圈试粗钩','小圈只套到了钩尖。')];
  const ropes=[!s.tug&&['tug','牵大铁圈',{tug:true},'梁前的粗绳绷紧了。'],
    s.fork&&['hearth','大圈绕向炉边',{home:true},'大圈和粗钩落到同一侧。'],s.fork&&['wall','大圈绕向墙边',{home:false},'两条边绳在头顶压出十字。']];
  return page(s.drop?'梯脚在一粗一细两只墙钩前摆动。':s.loose?'两个铁圈，高低差了一掌。':'铁圈都吊在梁顶。','粗钩靠炉，粗绳连大圈。横档有一面布满木刺。',s.drop?feet:s.loose?ropes:[]);
}
export const level=workshop({id:2,title:'换我托住你',place:'炉边高廊',sites,ending},state,{brake,stool,ladder,rings});
export const route=[[1,'brake','stopper'],[0,'stool','push'],[0,'stool','climb'],[0,'ladder','unhook'],[1,'rings','tug'],
  [0,'ladder','pickFront'],[1,'rings','hearth'],[0,'ladder','tie'],[0,'ladder','lower'],[1,'rings','flip'],[1,'rings','big'],[1,'rings','small']];
