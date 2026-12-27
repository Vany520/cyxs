import {prop,page,win,workshop,trip,attempt,wrap} from './relay.mjs';

const sites=[prop('coupler','舱距拨盘',[0,-4.565,-1.555,1.455,6.076]),prop('wheel','八辐摩天轮',[0,0,-2.921,3.046,11.049,.192]),
  prop('mapcase','轮顶航图匣',[1,4.537,-1.69,1.835,6.294]),prop('trim','蓝舱配重盒',[1,-3.845,1.92,1.228,5.777])];
const state={space:2,board:false,turn:0,brake:false,open:false,chart:false,keeper:-1,weight:2,level:false};
const ending='月月把完整的航图卷进怀里。远处晾着一排白床单，楼与楼之间，有条窄窄的巷子正在风里起伏。';
const positions=['地面','右下','东边','右上','轮顶','左上','西边','左下'];
export const cabin=(s,seat)=>wrap(s.turn,seat?0:-s.space,8);
function coupler(s){
  const set=(id,dir)=>[id,dir>0?'拉开一辐':'收回一辐',{space:s.space+dir},'两只吊舱换了个间距。'];
  return page(`两舱之间隔了${s.space}辐。`,'轮子一共有八根辐条。蓝舱停在顶端时，红舱的底要碰到地面的银点。',s.board?[]:[
    s.space<5&&set('apart',1),s.space>1&&set('near',-1),
    attempt(['board','扣上双舱'],s.space===4,[{board:true},'银点正对着另一头的铜点。两只舱门合上了。','两只舱把轮轴拉偏了。'])]);
}
function wheel(s){
  const turn=(key,d)=>[key,d>0?'正转两辐':'倒转两辐',{turn:wrap(s.turn,d,8)},'轮子走过两根辐条，轻轻停住了。'];
  const place=s.chart?`红舱在${positions[cabin(s,0)]}。`:`蓝舱在${positions[cabin(s,1)]}。`;
  const clue='一圈八辐，棘轮一次咬住两辐。轮顶紧挨着航图匣，东边的晒台和轮心齐高。';
  if(s.brake&&!s.level)return page(place,clue);
  return page(s.board?place:'蓝舱悬在地面上方。',clue,!s.board?[]:[turn('rise',2),turn('return',-2),
    !s.chart&&attempt(['stop','扣住顶闩'],s.turn===4,[{brake:true},'蓝舱贴住轮顶的小匣子。','闩尖只碰到一片空。']),
    s.chart&&(cabin(s,0)===2?win('land','跨上晒台',ending):['land','试搭跳板',{},'跳板离东边的屋顶还差一段。'])]);
}
function mapcase(s){
  return page(s.chart?'匣子里只剩一道压痕。':'盖缝里卷着一张画满航线的纸。',
    '顶闩卡住时，匣子才会低到能掀开的地方。图轴上有一枚和配重盒一样的铜扣。',!s.brake||s.chart?[]:s.open?[
      ['take','收好航图',{chart:true,keeper:1},'月月：“不是半张了。它从这里一直画到了海那头。”']]:[
      ['open','翻开小匣',{open:true},'整张旧航图慢慢垂进了蓝舱。']]);
}
function trim(s){
  return page(`盒里有${s.weight}枚铜扣。`,'盒盖内侧压着两圈铜印。新放进蓝舱的图轴也占一圈。',!s.chart||s.level?[]:[
    s.weight>0&&['remove','移出一枚',{weight:s.weight-1},'蓝舱往上浮了一点。'],
    s.weight<2&&['add','移回一枚',{weight:s.weight+1},'蓝舱沉了一点。'],
    attempt(['release','松开顶闩'],s.weight===1,[{level:true,brake:false},'指针回到正中。红舱可以去接东边的屋顶了。','轮心歪着，棘齿还卡在一起。'])]);
}
export const level=workshop({id:40,title:'摩天轮顶的约定',place:'八辐望远台',sites,ending},state,{coupler,wheel,mapcase,trim});
export const route=trip([0,'coupler','apart','apart','board'],[0,'wheel','rise','rise','stop'],
  [1,'mapcase','open','take'],[1,'trim','remove','release'],[0,'wheel','rise','land']);
