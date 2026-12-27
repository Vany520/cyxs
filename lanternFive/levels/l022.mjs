import {prop,page,win,workshop,attempt,trip,wrap} from './relay.mjs';

const sites=[prop('shell','横滚的空壳',[0,-4.07,-1.62,1.13,5.39]),prop('rock','钳印岔槽',[1,0,-3.19,1.21,7.42,.64]),
  prop('net','礁洞搁网',[1,4.13,-1.69,1.58,6.44]),prop('wedge','潮石垫脚',[0,-3.84,1.83,1,5.17])];
const state={facing:0,gate:0,roll:0,loop:false,raised:false,stone:0,prop:false};
const ending='小螃蟹抱住了空壳，横着退上礁石。网底下的石洞一路通到风瓶码头。';
function shell(s){
  const lane=s.facing===2&&s.gate===1?2:1;
  return page(['壳口朝着自己。','壳口对着潮沟。','厚边抵住外礁。'][s.facing],
    '壳口缺了一角，重的一边总会顺着斜槽向外滚。',s.loop?[]:s.roll?[
      ['fetch','捡回空壳',{roll:0},'圆壳又回到了手心。']]:[
      ['spin','转动壳口',{facing:wrap(s.facing,1,3)},'壳子歪向了厚的一边。'],
      ['roll','滚出空壳',{roll:lane},lane===2?'两只小钳追着空壳跑到外礁。':'壳子卡在回水沟，螃蟹绕了一圈又回来了。']]);
}
function rock(s){
  return page(s.gate?'外礁一侧露出一条浅沟。':'两道横着走的爪印在沟口转了弯。','外槽朝下，直槽的尽头却是个弯回来朝自己的钩。',s.loop?[]:[
    !s.roll&&['gate',s.gate?'拨回直槽':'开外礁槽',{gate:1-s.gate},'木闸转向另一条沟。'],
    attempt(['slip','跨过钳印'],s.roll===2,[{loop:true},'从石洞后面钻过去，摸到了网绳。','一双钳子正慢吞吞地挡在鞋尖前面。'])]);
}
function net(s){
  return page(s.raised?'网吊起来了，下面一只角还在抖。':'网兜里好几颗小石子在发响。','下面有一处扁平的手掌印，旁边窄窄的槽能别住网脚。',[
    s.loop&&!s.raised&&['lift','掀起边网',{raised:true},'网底露出一道长缝。'],s.prop&&win('let','把网靠在石上',ending)]);
}
function wedge(s){
  return page('两块石头一圆一扁，扁的那块沾着细麻丝。','圆石上全是滚出来的磨痕，扁石一面干燥平整。',s.prop?[]:[
    ['round','拿圆石',{stone:1},'圆石在掌心转了一圈。'],['slab','拿扁石',{stone:2},'扁石的边嵌着一小段旧网。'],
    s.raised&&attempt(['pad','垫住网脚'],s.stone===2,[{prop:true},'扁石卡进了网槽。','网沿一压，垫脚就滑了出来。'])]);
}
export const level=workshop({id:22,title:'螃蟹借道',place:'低滩礁洞',sites,ending},state,{shell,rock,net,wedge});
export const route=trip([0,'shell','spin','spin'],[1,'rock','gate'],[0,'shell','roll'],[1,'rock','slip'],[1,'net','lift'],[0,'wedge','slab','pad'],[1,'net','let']);
