import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('crown','歪草莓冠',[1,-4.187,-1.837,1.767,6.383]),prop('float','巡游花车',[0,.136,-2.976,1.934,8.678,.371]),
  prop('wheels','花瓣轮轴',[0,4.262,-1.794,1.367,5.78]),prop('tailgate','接人的尾板',[1,3.824,1.983,1.357,5.916])];
const state={height:0,wheel:0,fit:false,pos:0,tail:false,riding:false};
const ending='花车压住轮轴，队伍排成一列。经过矮棚的时候，月月摘下了草莓冠上最后一片彩纸。';
function crown(s){
  return page(['冠边压住了车轴。','草莓叶在车顶。','叶尖比车篷矮了一点。'][s.height],
    '拐角外面那道红横杠正好和冠叶齐高。竖起冠能换轮，低头才能过棚。',s.pos>1?[]:[
    s.height!==1&&['raise','竖起叶冠',{height:1},'冠下的轮轴终于松了。'],
    s.fit&&s.height===1&&['fold','向后折冠',{height:2},'叶冠顺着草莓背面伏了下来。']]);
}
function wheels(s){
  return page('空轴转一下会露出两颗花蕊。','车轴顶端有两个偏心的小孔，旧轮只剩一颗钉。',s.fit?[]:[
    ['one','拿单钉轮',{wheel:1},'单钉轮比车轴稍窄。'],['pair','拿双钉轮',{wheel:2},'双钉轮后边还有一对花瓣。'],
    attempt(['fit','扣上车轮'],s.wheel===2&&s.height===1,[{fit:true},'一对花瓣扣进轴孔，车身站直了。',s.height!==1?'叶冠还压着车轴。':'轮子转着转着就歪了。'])]);
}
function parade(s){
  const under=s.pos===1&&s.height===1;
  const push=attempt(['push','向前推一站'],!under,[{pos:s.pos+1},s.pos?'花车过了棚，车尾挨着接人台。':'轮子停在转弯的白线上。','冠叶轻轻擦到了低棚，花车停在转角。']);
  return page(['车头对着转弯的白线。','车头正要钻过矮棚。','尾板靠住了接人台。'][s.pos],
    '接人台后面有一条下沉的轨道。连人带车的重量，正好能压住它。',!s.fit?[]:s.riding?[
    win('park','推上轮轴',ending)]:[s.pos<2&&push,s.pos&&!s.tail&&['back','退一站',{pos:s.pos-1},'车轮沿原来的白线退了回去。']]);
}
function tailgate(s){
  return page('尾板后面有个矮座。','车尾靠上方格，尾板的铰链才够得到台沿。',s.pos!==2||s.riding?[]:s.tail?[
    ['ride','爬上花车',{riding:true},'花车向月月这一边沉了半寸。']]:[['lower','放下尾板',{tail:true},'尾板搭在了接人台。']]);
}
export const level=workshop({id:39,title:'草莓巡游',place:'低棚巡游街',sites,ending},state,{crown,wheels,float:parade,tailgate});
export const route=trip([1,'crown','raise'],[0,'wheels','pair','fit'],[0,'float','push'],[1,'crown','fold'],
  [0,'float','push'],[1,'tailgate','lower','ride'],[0,'float','park']);
