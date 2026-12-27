import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('hook','日历起头钩',[0,-4.2,-1.74,1.4,5.26]),prop('clock','钟盘折线',[0,0,-3.09,2.12,7.3]),
  prop('reel','三结卷轴',[1,4.11,-2.18,1.36,5.45]),prop('weight','断漆短尺',[1,3.72,1.42,1.3,5.1])];
const ending='吊锤离齿尖差一指。星镜的盖子越过屋脊，收进了一整排窗子。';
const state={low:false,marks:false,span:0,rim:false,fold:false,over:false,measure:false};
function hook(s){
  return page(s.low?'纸角绷出两道等长白印。':'纸带角上有一只铜眼。','纸带尽头比上边的钩矮一指。钩下有一片簧舌。',s.low?[]:[
    fail('high','挂高钩','纸角擦到钩尖，弹了回来。'),['low','挂矮钩',{low:true},'纸角被扣住了，露出两段褪色的纸。']]);
}
function reel(s){
  const size=['纸还在轴上。','纸头悬在半空。','纸面刚刚铺平。','纸带垂到了轮齿里。'];
  const spill=['out','放一结',{span:s.span+1},s.over?'吊锤降下一格。':size[s.span+1]];
  const draw=['in','收一结',{span:s.span-1},s.over?'绳尾抬高了一格。':size[s.span-1]];
  const held=s.rim&&!s.over;
  return page(held?'有人在盘沿，卷轴暂时卡住了。':`卷轴放出${s.span}结。`,s.low?'每段白印和相邻绳结的间距一样长。':'三枚绳结距离相同，尺背粘着墨粉。',[
    !s.marks&&['measure','拓下绳结',{marks:true},'短尺上留下等距的墨点。'],!held&&s.low&&s.span<3&&spill,!held&&s.span>0&&draw]);
}
function clock(s){
  const walk=s.span===2?['rim','踏到盘沿',{rim:true},'鞋底踩实了，盘背有条旧折线。']:fail('rim','试踏纸桥',s.span<2?'鞋尖下空空的。':'纸带下沉，裙边蹭到了轮齿。');
  return page(s.fold?'折线拐过钟盘顶端。':'齿尖和侧钩挨得很近。',s.rim?'折线的拐点正对十二点，上钩咬着一段折绳。':'钟盘边沿有一圈不随纸带移动的踏板。',[
    !s.rim&&walk,s.rim&&!s.fold&&['trace','描盘背折线',{fold:true},'纸上现出一道折角，尖角落在盘顶。'],
    s.fold&&!s.over&&fail('side','绕过侧钩','齿尖顶住了纸脊，纸带折了回来。'),
    s.fold&&!s.over&&['over','绕过上钩',{over:true},'夹簧一松，折绳荡到侧门。']]);
}
function weight(s){
  const lift=s.span===1?win('letGo','放锤',ending):fail('letGo','放锤',s.span?'绳尾低了，锤底顶着齿尖。':'抬得太高，锤柄碰不到镜盖。');
  return page(s.over?'铜线从锤底一直延伸到短尺。':'吊锤快蹭到齿轮了。','短尺有个断漆槽，和绳尾的擦痕一样宽。',[
    s.over&&s.marks&&['compare','搭尺比痕',{measure:true},['擦痕高了一结。','铜线刚好横过断漆槽。','绳尾低了一结。','绳尾低了两结。'][s.span]],
    s.measure&&lift]);
}
export const level=workshop({id:7,title:'书页绕钟行',place:'风标钟腹',sites,ending},state,{hook,clock,reel,weight});
export const route=[[1,'reel','measure'],[0,'hook','low'],[1,'reel','out'],[1,'reel','out'],[0,'clock','rim'],[0,'clock','trace'],
  [0,'clock','over'],[1,'weight','compare'],[1,'reel','in'],[1,'weight','letGo']];
