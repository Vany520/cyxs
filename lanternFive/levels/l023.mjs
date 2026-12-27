import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('bottle','开口的风瓶',[1,-3.28,-3.21,1.54,5.8]),prop('skiff','纸船试航槽',[0,.09,-.19,1.24,7.23,.61]),
  prop('stopper','瓶身两孔',[0,3.57,-2.99,1.39,5.7]),prop('canvas','码头缆帆',[1,4.57,1.14,1.86,6.68])];
const state={open:false,air:0,boat:0,tail:false,cork:0,tied:false,full:false};
const ending='纸船在石阶边兜了个圈，缆帆朝里鼓起来，帆影正落在一股松松的内索上。';
function bottle(s){
  const clip=s.cork===2;
  return page(s.open?`风袋鼓起了${s.air}折。`:'细小的沙子贴在瓶颈里。','纸船的桅杆只经得起一折风。大帆上的绳结正好隔两折。',s.full?[]:[
    !s.open&&['open','拔瓶口',{open:true},'风袋扁扁地搭在了桶沿。'],
    s.open&&s.air<3&&['pump','压一折风',{air:s.air+1},clip?'两边的风都进了袋子。':'风里还夹着一声细细的嘶响。'],
    s.air>0&&['vent','放掉一折',{air:s.air-1},'鼓起的风袋矮了一截。'],
    !s.boat&&s.air>0&&['send','送纸船',{air:0,boat:s.air===1?1:2},s.air===1?'纸船停在了礁台边。':'船擦过礁台撞进了回水湾。']]);
}
function skiff(s){
  return page(['一只纸船贴着槽口。','船尾的折痕里藏着墨迹。','船卡在拐弯的水草里。'][s.boat],
    s.tail?'旋纹的尖尖朝下，旁边画了一颗小圆点。':'船尾折得比船头多一层，纸里透出一点蓝。',[
    s.boat===2&&['return','勾回纸船',{boat:0},'纸船又回到了瓶边。'],
    s.boat===1&&!s.tail&&['spread','展开船尾',{tail:true},'一条向下收尖的旋纹露出来了。'],
    s.full&&win('land','收试航船',ending)]);
}
function stopper(s){
  return page(s.cork?'软塞已经卡在孔里。':'一边漏出的风很细，另一边很粗。','下孔的旋纹向下收尖，上孔的尖端却朝天。',!s.tail||s.full?[]:s.cork?[
    ['pull','拔塞',{cork:0},'风又从两个小孔溜了出去。']]:[
    ['top','塞上孔',{cork:1},'下孔的纸穗还在急急地抖。'],['base','塞下孔',{cork:2},'瓶底的嘶声消失了。']]);
}
function canvas(s){
  return page(s.tied?'帆脚两枚绳结齐了。':'帆脚滑到了木桩外。','松帆会兜住水；过满的帆会把船推离岸边。',!s.tail||s.full?[]:[
    !s.tied&&['tie','收紧帆脚',{tied:true},'帆角贴住内缆。'],
    s.tied&&attempt(['inflate','放风入帆'],s.cork===2&&s.air===2,[{full:true,air:0},'风袋瘪下去，帆兜成了月牙。',
      s.cork!==2?'帆下方还在漏风。':s.air>2?'绳桩晃得厉害，风又挤进了袋子。':'帆腰还贴着水面。'])]);
}
export const level=workshop({id:23,title:'瓶子里的风',place:'风瓶码头',sites,ending,spawn:[[-2.18,2.54],[1.27,3.29]]},state,{bottle,skiff,stopper,canvas});
for(const d of [-1,1])level.blocks.push([d*5.677,-3.42,.644,1.774]);
export const route=trip([1,'bottle','open','pump','send'],[0,'skiff','spread'],[0,'stopper','base'],[1,'canvas','tie'],[1,'bottle','pump','pump'],[1,'canvas','inflate'],[0,'skiff','land']);
