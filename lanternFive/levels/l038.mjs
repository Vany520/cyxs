import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('arm','接力大转臂',[0,0,-3.163,2.312,10.419,.314]),prop('passenger','安全扣与吊篮',[1,-4.239,-1.742,1.525,6.616]),
  prop('hook','落台双钩',[1,4.294,-1.818,1.731,6.688]),prop('ropeway','回程索桥',[0,-3.824,1.724,1.346,5.885])];
const state={set:false,belt:false,offer:false,mode:'',across:false,line:0,catch:false,ratchet:0};
const ending='绳桥拉回来了。两人踩在同一块木板上，转臂和吊篮停在了身后。';
function arm(s){
  const ask=['offer','问月月想怎么过',{offer:true},'怡怡：“坐转臂过去，还是吊篮？听你的。”'];
  if(s.across)return page('接应台的绳头已经垂下来。','转臂下面的滑轮能把索桥拉回来。');
  const depart=s.mode==='arm'&&['launch','转臂送出',{across:true},'月月点了点头，沿着纸飞机留下的弧线落在钩台上。'];
  const lift=s.mode==='basket'&&['lift','平移吊篮',{across:true},'吊篮沿着钢索慢慢走，到同一座钩台停住。'];
  return page(s.offer?'怡怡：“我在轴边等你。”':'臂梢垂着一根保险绳。','钢索和弧线的尽头是同一块软垫。轴帽压下去，空臂才会停稳。',[
    !s.set&&['set','稳住转轴',{set:true},'转臂和空篮并排停下。'],s.set&&s.belt&&!s.offer&&ask,depart,lift]);
}
function passenger(s){
  const clue='吊篮走直线，转臂走弧线。两边的保险绳一样长，落点也一样。';
  if(!s.offer)return page('安全扣的两侧各有一个搭环。',clue,s.belt?[]:[['strap','扣好自己的安全绳',{belt:true},'两侧的搭环一起扣住了。']]);
  if(s.across)return page('月月：“我到啦。”',clue);
  const arm=s.mode==='arm',basket=s.mode==='basket',no=s.mode==='no';
  return page(no?'月月：“我不想被抛起来。”':basket?'月月：“我坐篮子。”':arm?'月月：“我准备好了。”':'怡怡在另一边等着你的答复。',clue,[
    !s.mode&&['agree','我愿意坐转臂',{mode:'arm'},'月月：“好，走弧线。等我扶稳。”'],
    !basket&&['basket',arm?'我改坐吊篮':'我坐吊篮',{mode:'basket'},'月月坐进吊篮，转臂上的红扣合上了。'],
    !no&&!basket&&['decline',arm?'先别抛我':'不想坐转臂',{mode:'no'},'怡怡：“好，那转臂就停在这儿。”'],
    basket&&['wait','我再等一会儿',{mode:'no'},'吊篮停下了，等月月重新坐好。']]);
}
function hook(s){
  return page(s.line?'一根绳头挂上了钩尖。':'两根绳，一根通篮底，一根从桥背绕过来。','一对磨亮的齿痕印在蓝绳上。红绳只够把空篮收回去。',!s.across||s.catch?[]:[
    ['red','挂红绳',{line:1},'空篮动了一下。'],['blue','挂蓝绳',{line:2},'桥头的木板动了一下。'],
    attempt(['catch','合双钩'],s.line===2,[{catch:true},'双钩咬住回程绳。','钩背还缺一小段绳。'])]);
}
function ropeway(s){
  return page(`桥头收回了${s.ratchet}格。`,'回程绳头有两段打蜡的细线，刚好够摊平两段桥。',!s.catch?[]:s.ratchet===2?[
    win('walk','踩住桥板过来',ending)]:[['pull','收回一段',{ratchet:s.ratchet+1},'木板向脚下铺了过来。']]);
}
export const level=workshop({id:38,title:'空中接力棒',place:'双轨大篷顶',sites,ending},state,{arm,passenger,hook,ropeway});
export const route=trip([0,'arm','set'],[1,'passenger','strap'],[0,'arm','offer'],[1,'passenger','agree'],[0,'arm','launch'],
  [1,'hook','blue','catch'],[0,'ropeway','pull','pull','walk']);
