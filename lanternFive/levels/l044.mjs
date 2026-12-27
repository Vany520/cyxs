import {prop,page,win,workshop,trip,wrap,attempt} from './relay.mjs';

const sites=[prop('sheet','挡光白布',[0,-4.261,-1.761,1.581,6.346]),prop('shutter','木箱相机',[1,.047,-3.041,1.81,6.857]),
  prop('mirror','反光板',[1,4.66,-2.329,1.649,6.499]),prop('frame','窗景取景框',[0,-1.242,1.692,1.53,5.993])];
const state={cloth:0,slide:false,angle:0,focus:false,left:0,right:0,printed:false,people:false};
const ending='白布搭成一小片阴凉。照片的一角，今天下午吹过来的风，正把一片小小的云送进窗框。';
function sheet(s){
  return page('床单横在小木箱前，两只布耳卷成了圈。','一边的布耳绕着高钉，另一边还有一个当遮棚用的扣眼。',s.printed?[
    win('shade','把白布搭成棚',ending)]:s.cloth===2?[]:s.cloth?[
    ['hook','挂好布耳',{cloth:2},'风从布底下钻过，窗口亮了一大块。']]:[['lift','提起白布',{cloth:1},'露出半个框，风还吹得动它。']]);
}
function decide(s,name){
  const text=['空白的相纸还没有曝光。','我愿意留在合影里。','我只留窗景。'][s[name]];
  return page(text,'两边都愿意入镜时才会留下剪影。只留下窗景，也是很好的照片。',s.printed?[]:[
    ['portrait','我愿意入镜',{[name]:1},'我在相纸侧边按了一颗小星。'],
    ['view','我只留窗景',{[name]:2},'我把相纸上的小星翻到了背面。']]);
}
function frame(s){
  if(s.focus)return decide(s,'left');
  return page(s.slide?'窗框和屋顶对齐了。':'屋顶只在边角露出一点。','相纸背面画着一条屋脊线。它穿过窗口正中。',s.cloth===2&&!s.slide?[
    ['slide','移到窗边',{slide:true},'一整条屋脊落在了取景框里。']]:[]);
}
function mirror(s){
  if(s.focus)return decide(s,'right');
  return page(['反光板照着天。','白光落在床单上。','背光里露出两道轮廓。'][s.angle],
    '板子下面有三颗钉。最后一颗的边缘留着一个完整的影子。',[
    ['angle','转动反光板',{angle:wrap(s.angle,1,3)},'窗上的光斑滑过一颗钉。']]);
}
function shutter(s){
  const people=s.left===1&&s.right===1;
  return page(s.printed?s.people?'两道游戏剪影靠在窗边。':'相纸上只有窗景。':s.focus?'快门边有两枚独立的选片扣。':'镜头前的光还晃着。',
    '取景框摆正、背光也照得见时，镜头里才是清楚的。',s.printed?[]:s.focus?[
    s.left&&s.right&&['print',people?'印游戏剪影':'印下窗景',{printed:true,people},people?'两道剪影一起出现在纸上。':'空空的窗框里，装了一整片蓝天。']]:[
    attempt(['focus','转清镜头'],s.slide&&s.angle===2,[{focus:true},'小窗和反光板旁各弹出一枚选片扣。','檐角和背光还没一起进框。'])]);
}
export const level=workshop({id:44,title:'屋顶照相馆',place:'白布摄影棚',sites,ending,spawn:[[-3.67,2.99],[1.77,2.57]]},state,{sheet,frame,mirror,shutter});
export const route=trip([0,'sheet','lift','hook'],[0,'frame','slide'],[1,'mirror','angle','angle'],[1,'shutter','focus'],
  [0,'frame','portrait'],[1,'mirror','portrait'],[1,'shutter','print'],[0,'sheet','shade']);
