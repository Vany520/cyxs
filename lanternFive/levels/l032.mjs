import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('drive','外圈手轮',[1,-4.32,-1.718,1.181,5.27]),prop('carousel','青瓷转马',[0,.09,-3.034,2.091,9.311,.362]),
  prop('clutch','内圈离合轴',[0,4.212,-1.841,1.353,5.91]),prop('platform','分信台马镫',[1,-3.818,1.853,1.403,6.129])];
const state={outer:0,inner:0,rider:false,gear:0,docked:false,stirrup:false,passenger:false};
const ending='马蹄在分信台边停住。怡怡还扶着齿轮，月月从那匹青瓷马上翻下来，摸到一根一直跑的皮带。';
const stations=['白阶','云棚','齿口','青阶'];
function drive(s){
  const turn=(step,label)=>[step>0?'next':'prev',label,{outer:wrap(s.outer,step,4),inner:wrap(s.inner,s.gear*step,4)},
    s.gear<0?'青瓷马往前，内圈往回。':s.gear?'两圈的铃铛一起响。':'只有空马绕着柱子走。'];
  return page(`外圈在${stations[s.outer]}，内圈在${stations[s.inner]}。`,'齿口在白阶正对面。外圈经过三处彩棚，只有白阶下有半块银踏板。',
    s.docked?[]:[turn(1,'顺转一站'),turn(-1,'倒转一站')]);
}
function carousel(s){
  return page(s.rider?'内轴咯噔一声，露出两道接缝。':'马背上有个空鞍。','空鞍停在缺齿处时，脚下能踩到内圈的长轴。',s.rider?[
    s.passenger&&win('brake','扣住马台',ending)]:[
    attempt(['mount','跨上空马'],s.outer===2,[{rider:true},'脚下的空马沉了半寸，内圈的离合松开了。','没有齿口托着，鞍子又转开了。'])]);
}
function clutch(s){
  const ready=s.gear===-1&&s.outer===0&&s.inner===2;
  return page(`白阶朝前，齿口朝后。内环在${stations[s.inner]}。`,'双齿轮的磨痕一向左、一向右。内圈的缺齿与外圈的白阶相对时，两半银踏板会合。',
    !s.rider||s.docked?[]:[['reverse','咬住反齿',{gear:-1},'两圈的马头转向相反的方向。'],
      ['follow','搭上顺齿',{gear:1},'两圈马头朝着同一边。'],s.gear&&['free','松离合挂空挡',{gear:0},'内圈停住，外圈能单独挪一站。'],
      attempt(['dock','扣上银踏板'],ready,[{docked:true},'台阶搭到了分信台的上层。','两半银踏板还在不同的轨道上。'])]);
}
function platform(s){
  return page(s.stirrup?'小马镫垂在了靴子旁边。':'上层台阶还缺一块。','银阶正下方垂着小马镫，木匣上的蓝邮戳挨着马鞍。',!s.docked||s.passenger?[]:s.stirrup?[
    ['ride','坐到上层',{passenger:true},'月月随小马升到了分信台。']]:[['reach','垂下马镫',{stirrup:true},'鞋尖碰到了马镫。']]);
}
export const level=workshop({id:32,title:'转起来的木马',place:'双环马台',sites,ending},state,{drive,carousel,clutch,platform});
export const route=trip([1,'drive','next','next'],[0,'carousel','mount'],[0,'clutch','reverse'],[1,'drive','next','next'],[0,'clutch','dock'],[1,'platform','reach','ride'],[0,'carousel','brake']);
