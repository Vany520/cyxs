import {prop,page,win,workshop,trip,wrap,attempt} from './relay.mjs';

const sites=[prop('horn','大螺壳',[0,-4.23,-2.15,1.62,6.64]),prop('echo','潮纹鼓',[1,.08,-3.07,1.53,7.6]),
  prop('receiver','小听筒',[1,4.12,-2.16,1.43,5.71]),prop('hatch','回声铜闩',[0,-.45,1.04,1.18,5.36])];
const state={big:0,small:0,coupled:false,waves:'',echoed:false,latch:0};
const ending='老船坞的两瓣门向外分开。最后一圈小小的回声里，依然听得见一句“慢一点”。';
const marks=['岔口','细纹','同心圈','裂齿'];
function horn(s){
  return page(`大壳露出${marks[s.big]}。`,'传声管的断面压着一大一小两圈，正中是同一个孔。',s.coupled?[]:[
    ['right','顺转大壳',{big:wrap(s.big,1,4)},'鼓面上的外圈偏了一个齿。'],['left','倒转大壳',{big:wrap(s.big,-1,4)},'外圈向回挪了一齿。']]);
}
function receiver(s){
  return page(s.coupled?'听筒贴在了鼓心。':`小壳的${['窄端','宽端','侧面'][s.small]}正贴着铜管。`,'小壳的宽口罩得住双圈，细端只抵住里面一圈。',s.coupled?[]:[
    ['turn','转小壳',{small:wrap(s.small,1,3)},'小听筒在管口碰了一下。'],
    attempt(['join','扣住听筒'],s.big===2&&s.small===1,[{coupled:true},'外圈和内圈一齐在鼓上跳了一下。','两道涟漪一前一后，扣环咬不住。'])]);
}
function echo(s){
  const record=(value,label)=>s.waves.length<3&&[value==='1'?'wide':'short',label,{waves:s.waves+value},value==='1'?'留下一道宽波。':'留下一道窄波。'];
  return page(s.waves?`玻璃上：${[...s.waves].map(d=>d==='1'?'宽':'窄').join('、')}。`:'玻璃鼓面上有三道不等宽的磨痕。',
    '从尖头读起，第一圈占去两个指节，往后两圈加起来才和它一样宽。',s.coupled&&!s.echoed?[
    record('1','轻压宽沿'),record('0','轻压窄沿'),s.waves&&['undo','消一圈',{waves:s.waves.slice(0,-1)},'最后一道波纹慢慢散了。'],
    s.waves.length===3&&attempt(['reply','送回声'],s.waves==='100',[{echoed:true},'三道波纹穿过小听筒，同时抵住了两枚铜闩。','波纹在玻璃上的旧痕外散掉了。'])]:[]);
}
function hatch(s){
  return page('左右铜闩叠在一块儿。','外面的闩短，里面的闩长。回声把两根簧片都托了起来。',s.echoed?[
    !s.latch&&['shortBolt','提短闩',{latch:1},'短闩背后，长闩再没有东西压着。'],s.latch&&win('longBolt','抽长闩',ending)]:[]);
}
export const level=workshop({id:29,title:'贝壳留声机',place:'回声礁穴',sites,ending,spawn:[[-2.76,3.06],[2.08,3.31]]},state,{horn,echo,receiver,hatch});
for(const d of [-1,1])level.blocks.push([d*6.196,.434,1.24,7.61]);
export const route=trip([0,'horn','right','right'],[1,'receiver','turn','join'],[1,'echo','wide','short','short','reply'],[0,'hatch','shortBolt','longBolt']);
