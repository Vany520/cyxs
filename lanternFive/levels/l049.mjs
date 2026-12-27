import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('plate','镂空影板',[1,-4.319,-1.827,1.763,6.471]),prop('tiles','五片瓦影',[0,0,-2.957,1.006,8.112,.827]),
  prop('latch','檐角锁扣',[1,4.291,-1.744,1.364,5.799]),prop('glass','银背反光片',[0,.85,1.21,1.264,5.595])];
const state={upright:false,angle:0,glass:false,tile:0,fitted:false,hook:false,line:false};
const ending='一线光穿过那颗锁扣，划出窄窄的屋脊。线的尽头是个弯，另一头的瓦上已经有了两道车轮印。';
const reach=[1,3,4,2];
export const shadow=s=>s.upright&&s.glass?reach[s.angle]+Number(s.fitted):0;
function plate(s){
  const rotate=(key,by,label)=>[key,label,{angle:wrap(s.angle,by,4)},'影板挪过了一道齿痕。'];
  return page(s.upright?`板脚转到了第${s.angle+1}格。`:'镂空板正面全是细小的方孔。',
    '背面的银片能把亮线送上瓦。影板四边长短不同，最长的一边还缺一块瓦。',s.hook?[]:s.upright?[
    rotate('right',1,'顺转板角'),rotate('left',-1,'倒转板角')]:[['lift','把板竖起',{upright:true},'阳光从板子上的小孔穿了过来。']]);
}
function glass(s){
  return page(s.glass?'亮线落在屋顶上。':'反光片的背面发白。','打磨过的银面要朝着影板。锁扣开了以后，反光片背后的小钉能压住这道影子。',[
    !s.glass&&['reflect','翻出银面',{glass:true},'瓦片中间多了一点亮光。'],
    s.hook&&!s.line&&['pin','压下定影钉',{line:true},'屋脊角上的阴影不再抖动了。']]);
}
function tiles(s){
  const n=shadow(s);
  return page(n?`日影过了${n}片瓦。`:'一排瓦的边角全都藏在阴影里。','第三片瓦的影子少了右上角。圆片会漏光，方片上有个恰好朝右的尖角。',s.fitted?[]:[
    ['round','拾圆瓦',{tile:1},'圆边比缺口短。'],['square','拾缺角方瓦',{tile:2},'方瓦背面的棱刚好是一条直线。'],
    attempt(['mend','嵌入瓦缝'],s.tile===2&&n===3,[{fitted:true},'缺口被补齐，影线多走了一片瓦。',n===3?'一角亮光从缝里漏下来。':'影子的末端还没停在第三片瓦。'])]);
}
function latch(s){
  return page(s.hook?'檐扣开了，银片在风里轻轻打战。':'屋檐下的铜扣有个方眼。','方眼在第五片瓦上。只有日影刚好落满五片，檐扣的影子才看不见。',s.line?[
    win('turn','拧开檐扣',ending)]:s.hook?[]:[attempt(['touch','把方眼合向影线'],shadow(s)===5,[{hook:true},'铜扣整只藏在了影子里。','铜扣的边缘还亮着。'])]);
}
export const level=workshop({id:49,title:'跟着日影走',place:'五瓦日晷',sites,ending,spawn:[[-2.21,1.79],[2.89,3.39]]},state,{plate,tiles,glass,latch});
export const route=trip([1,'plate','lift','right'],[0,'glass','reflect'],[0,'tiles','square','mend'],[1,'plate','right'],
  [1,'latch','touch'],[0,'glass','pin'],[1,'latch','turn']);
