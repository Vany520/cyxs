import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('bar','晾衣横杆',[0,0,-2.971,1.791,7.936]),prop('feet','长短架脚',[1,-4.658,-2.271,1.269,5.802,.533]),
  prop('ridge','瓦脊靠背',[1,4.75,-2.711,1.558,5.887]),prop('lines','双绳线架',[0,1.63,.824,1.323,5.667])];
const state={up:false,slot:0,leg:false,fixed:false,free:false,low:false,high:false,knot:false};
const ending='吱呀一声，两条绳越过不同的屋顶。低的从袖筒里穿过去，高的停在一整排彩色衣夹前。';
function bar(s){
  return page(s.free?'架脚已经能自己站住了。':'横杆压着两只深浅不同的空槽。','长短架脚抵在同一条白线上，横杆才会平。低绳要先穿过横杆下面。',[
    !s.up&&['lift','抬横杆',{up:true},'两只空槽从杆下露了出来。'],
    s.fixed&&!s.free&&['let','慢慢放手',{free:true},'横杆稳稳地停在了白线上。'],
    s.knot&&win('fan','展开双线',ending)]);
}
function feet(s){
  return page(s.slot?'短脚已经插进了一只槽。':'短架脚比长的少一截蓝漆。','浅槽的底部还留着一块蓝漆。旁边深槽的槽壁上有两段刮痕。',!s.up||s.fixed?[]:s.slot?[
    ['pull','拔出短脚',{slot:0,leg:false},'架脚抽出来，横杆还在怡怡手里。']]:[
    ['deep','插入深槽',{slot:2},'短脚几乎全陷在里面。'],['shallow','插入浅槽',{slot:1},'蓝漆贴住了槽底，短脚的顶端挨着横杆。']]);
}
function ridge(s){
  return page('瓦脊侧面有一段窄窄的蓝线。','靠墙的那根长脚，套环上有两道磨痕。长脚架住后，第三只脚能压紧瓦缝。',s.fixed||!s.slot?[]:s.leg?[
    ['peg','按下第三脚',{fixed:true},'三只架脚同时吃住了力。']]:[
    attempt(['lean','长脚抵脊'],s.slot===1,[{leg:true},'长脚伸到底，两头一样高了。','短脚陷得太深，长脚够不到另一只槽。'])]);
}
function lines(s){
  return page('一只绳圈压着另一只。','靠下那圈穿杆，靠上那圈绕脊。两条绳头要在小孔处碰一下。',!s.free||s.knot?[]:[
    !s.low&&['low','放低绳',{low:true},'低绳钻进了晾衣巷。'],
    !s.high&&attempt(['high','放高绳'],s.low,[{high:true},'高绳越过屋顶，落在了滑轨上。','下面的绳结还绊着上面一圈。']),
    s.high&&['tie','系住绳头',{knot:true},'绳扣合上了，横杆还折着一半。']]);
}
export const level=workshop({id:41,title:'晾衣架开张',place:'双绳架台',sites,ending,spawn:[[-1.97,2.16],[.217,3.48]]},state,{bar,feet,ridge,lines});
export const route=trip([0,'bar','lift'],[1,'feet','shallow'],[1,'ridge','lean','peg'],[0,'bar','let'],[0,'lines','low','high','tie'],[0,'bar','fan']);
