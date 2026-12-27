import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('gauge','两圈盐渍',[1,-4.75,-2.72,1.84,6.88]),prop('shoal','滩上三桩',[0,-.69,-1.43,1.08,7.28,.73]),
  prop('pontoon','卷起的软桥',[1,4.27,-2.71,1.31,5.74]),prop('cleat','岸边绳鼻',[0,4.84,.95,1.06,4.88])];
const state={ring:0,washed:false,buoys:0,hook:false,coil:0,lock:false};
const ending='软桥拉平了。低盐圈下面露出一条银白色的沙脊，通往三片不同的海滩。';
function gauge(s){
  return page(s.washed?'高圈的盐粒化开，底下的木头却是干的。':'木桩上两道白圈都在发亮。',
    '上圈的盐结成了硬壳，下面一圈还挂着会往下淌的水。',s.hook?[]:[
    !s.washed&&['brush','拂去盐粒',{washed:true},'下圈的湿痕绕到木桩背面，恰好贴着一排白色小钉。'],
    ['high','挂在高圈',{ring:2},'红带子挨着旧日的浪尖，三根桩顶都泡进了倒影。'],
    ['low','挂在低圈',{ring:1},'白钉从西边一直露到东边，中间少了一根。']]);
}
function shoal(s){
  const stake=(name,label,n)=>attempt([name,label],s.ring===1&&s.washed,[{buoys:s.buoys^n},
    s.buoys&n?'解开的浮球漂回手边。':'浮球下的白钉被细绳套住了。',s.ring===1?'白钉还让一片粗盐盖着。':'浮球滑进水里，绳头搭不上湿痕。']);
  return page(s.buoys===3?'两只浮球之间横着一条干净的水纹。':'中间那根桩的影子比两端都深。',
    '浮球只拴得上还沾水的白钉。中桩上的钉子早就掉了。',s.hook?[]:[stake('west','西桩系解',1),
    ['middle','试中桩',{},'整根绳子放到底，还是摸不到白钉。'],stake('east','东桩系解',2)]);
}
function pontoon(s){
  const unwind=s.coil<3&&['turn','转出一段',{coil:s.coil+1},['桥头差一掌。','黄线和两颗白钉齐了。','绳子拖到水面上。'][s.coil]];
  return page(s.hook?`卷轴松了${s.coil}段。`:'桥卷被一只小钩收在岸边。','卷轴第二节磨出两道白痕，痕下有扁平的脚印。',s.lock?[win('walk','踩平桥面',ending)]:[
    !s.hook&&attempt(['lower','落下桥钩'],s.buoys===3,[{hook:true},'钩子咬住了两段浮绳。','钩尖抓了个空，绳子还软着。']),
    s.hook&&unwind,s.coil>0&&['back','收回一段',{coil:s.coil-1},'卷轴向岸边缩回一格。']]);
}
function cleat(s){
  return page('绳鼻底下的凹槽只容得下一根绷直的绳。','黄线穿过绳鼻时，桥头正好抵着白钉。',s.hook&&!s.lock?[
    attempt(['fasten','扣紧绳鼻'],s.coil===2,[{lock:true},'绳鼻贴住桥根，桥面还微微拱着。','黄线在绳鼻外边，木扣又跳了起来。'])]:[]);
}
export const level=workshop({id:21,title:'退潮的木桩',place:'潮尺栈桥',sites,ending,spawn:[[-1.16,3.31],[1.68,1.96]]},state,{gauge,shoal,pontoon,cleat});
export const route=trip([1,'gauge','brush','low'],[0,'shoal','west','east'],[1,'pontoon','lower','turn','turn'],[0,'cleat','fasten'],[1,'pontoon','walk']);
