import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('lining','床单里角',[0,-4.438,-2.76,1.613,6.253]),prop('screen','双层布门',[1,0,-2.981,1.974,8.318,.366]),
  prop('pleat','折窗板',[1,4.52,-2.517,1.496,6.026]),prop('board','背光日影板',[0,4.69,1.13,1.353,5.78])];
const state={corner:0,lit:false,across:false,over:false,pressed:false,open:false,untied:false,free:false};
const ending='床单之间多了一条窄巷。日影板靠在怡怡肩上，镂空的一角漏出一片小小的太阳。';
const cutouts=['100','110','011'];
export function pattern(horizontal,vertical){
  const rows=vertical?[...cutouts].reverse():cutouts;
  return rows.map(row=>horizontal?[...row].reverse().join(''):row);
}
export const target=pattern(true,true);
function lining(s){
  return page(s.corner===2?'里角下露出五块浅色方窗。':'外边的针脚把窗缝缝住了。','拎起有结的里角。贴着光，顶上左边两格，正中和右边一格，最下只剩右角。',s.lit?[]:[
    ['outer','翻外角',{corner:1},'线头都在布背面，外角只有整片白布。'],
    ['inner','翻里角',{corner:2},'顶端和底端的窗恰好反过来。'],
    attempt(['sun','把布举向太阳'],s.corner===2,[{lit:true},'五片光落在折窗板旁。','布角压住了全部光线。'])]);
}
function pleat(s){
  const rows=pattern(s.across,s.over),same=rows.every((r,i)=>r===target[i]);
  const text=`从上往下：${rows.map(row=>row.replaceAll('1','亮').replaceAll('0','暗')).join('，')}。`;
  return page(text,'布有两道折痕。一道把左右对换，另一道把上下对换。内外层的亮格能透到一起。',s.pressed||!s.lit?[]:[
    ['across','沿竖缝对折',{across:!s.across},'右边的窗口翻到了左边。'],
    ['over','沿横缝对折',{over:!s.over},'底下那格翻到了上面。'],
    attempt(['press','抚平窗纹'],same,[{pressed:true},'五块方窗全都透过了光。','布里还有一块暗斑。反折一次就能展开。'])]);
}
function screen(s){
  return page('两层床单之间挂着一对暗扣。','靠太阳一侧的暗扣在上面，另一面的扣带藏在它后面。',!s.pressed?[]:[
    !s.open&&['unbutton','解开窗扣',{open:true},'床单沿着折线分开，露出了背面的影板。'],
    s.free&&win('spread','撑起布门',ending)]);
}
function board(s){
  return page('镂空板靠在墙上，绳结缠住了提手。','把小结从布门里抽出来，板就能往肩上翻。',!s.open||s.free?[]:s.untied?[
    ['carry','扛起影板',{free:true},'光从镂空处穿过去，刚好照到门轴。']]:[['knot','抽出布结',{untied:true},'提手上只剩下半圈绳。']]);
}
export const level=workshop({id:47,title:'床单里的巷子',place:'暗纹布巷',sites,ending},state,{lining,pleat,screen,board});
export const route=trip([0,'lining','inner','sun'],[1,'pleat','across','over','press'],[1,'screen','unbutton'],[0,'board','knot','carry'],[1,'screen','spread']);
