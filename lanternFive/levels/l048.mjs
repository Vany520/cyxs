import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('windlass','高窗绞盘',[1,-4.296,-1.837,1.301,5.617]),prop('shaft','三层货井',[1,0,-2.845,2.041,8.411,.342]),
  prop('case','空耐雨箱',[0,4.24,-1.939,1.365,5.829]),prop('hook','高低副钩',[0,-3.885,1.927,1.587,5.956])];
const state={floor:2,strap:0,loaded:false,hook:0,lock:false,latched:false};
const ending='小窗前多了一只空空的耐雨箱。盖里的凹槽、底下的四只小轮，都是照着旅行港灯做的。';
const levels=['底槽','中窗','檐口'];
function windlass(s){
  const blocked=s.loaded&&!s.lock;
  return page(`收衣篮停在${levels[s.floor]}。`,'高窗能看见三道铆钉，最底下两颗并排。装进重箱，得多一根从下往上拉的副索。',s.latched||blocked?[]:[
    s.floor>0&&['down','放低一层',{floor:s.floor-1},'一枚白钉从篮沿上经过。'],
    s.floor<2&&['up','收起一层',{floor:s.floor+1},'滑轮咬住了上面一格。']]);
}
function crate(s){
  const strap=(key,bit,name)=>[key,`${s.strap&bit?'解开':'扣上'}${name}箱带`,{strap:s.strap^bit},'一头的搭扣轻轻碰了碰箱盖。'];
  return page(s.floor?'篮底还在窗外。':'篮沿挨着箱底了。','箱子的两个轮角分别带着一条带子，留一条都压不住箱盖。',s.floor||s.loaded?[]:[
    strap('left',1,'左'),strap('right',2,'右'),
    attempt(['load','推入篮底'],s.strap===3,[{loaded:true},'小轮进了篮底，绳头一下子绷紧了。','没有束紧的箱带垂到了轮子下面。'])]);
}
function hook(s){
  return page(s.hook?'副索绷成了一个角。':'两只副钩一高一低。','高钩那头的绳子把篮沿往外拉，低钩那头的绳子绕过了底轮。',s.loaded&&!s.lock?[
    ['high','绕高钩',{hook:1},'篮底有些歪。'],['low','绕低钩',{hook:2},'下面的绳子正好托住了箱脚。'],
    attempt(['lock','扣紧副索'],s.hook===2,[{lock:true},'篮沿平了，窗上绞盘重新转动起来。','钩尖绕不过底轮。'])]:[]);
}
function shaft(s){
  return page('檐口有一截横着的短轨。','篮底轮子贴住最高一对铜钉，横闩才推得进去。',!s.loaded?[]:s.latched?[
    win('roll','把箱子接到檐口',ending)]:[
    attempt(['bolt','推入横闩'],s.floor===2,[{latched:true},'横闩从两根轨中间穿了过去。','篮底还隔着一层窗。'])]);
}
export const level=workshop({id:48,title:'窗外收衣篮',place:'檐下货井',sites,ending},state,{windlass,shaft,case:crate,hook});
export const route=trip([1,'windlass','down','down'],[0,'case','left','right','load'],[0,'hook','low','lock'],
  [1,'windlass','up','up'],[1,'shaft','bolt','roll']);
