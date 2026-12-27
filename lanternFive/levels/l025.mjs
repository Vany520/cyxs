import {prop,page,win,workshop,attempt,trip,wrap} from './relay.mjs';

const sites=[prop('pail','撑门的沙桶',[1,4.17,-1.46,1.29,5.83]),prop('archway','落砂拱门',[0,0,-3.08,1.98,8.17,.29]),
  prop('beams','卯眼和横梁',[0,-4.17,-2,1.48,5.66]),prop('float','门后浮牌',[1,3.96,2.04,1.14,4.9])];
const state={bay:0,up:false,side:0,beam:false,peg:0,stable:false,removed:false,plate:false};
const ending='细沙在横梁上安静下来，拱门后六个孔的浮牌跟着水一起升到岸边。';
function pail(s){
  const where=['门边','裂缝','墙根'][s.bay];
  if(s.stable)return page('桶沿轻了，旧的豁口透进一道光。','拱顶的重量已经落在两枚木楔上。',s.removed?[]:[
    ['out','抽出沙桶',{removed:true},'桶底下藏着一截拴浮牌的短绳。']]);
  return page(`沙桶在${where}。`,'桶沿的弧度和往下掉砂的那道缝一模一样。',s.up?[
    !s.beam&&['lower','落下桶',{up:false},'桶落回了滑道。']]:[
    ['slide','挪一格',{bay:wrap(s.bay,1,3)},'桶沿在门底划出一道弯。'],
    attempt(['lift','顶起桶底'],s.bay===1,[{up:true},'细砂落在桶里，裂缝旁空出了一方木槽。','桶沿贴着整块沙墙，砂还在往下掉。'])]);
}
function beams(s){
  return page(s.beam?'只剩一根窄梁。':'横梁一窄一宽，宽的上面刻着方头。','沙墙的卯眼是四方的，底边压出来两条平行木纹。',s.beam?[]:[
    ['thin','试窄梁',{side:1},'梁头能在槽里晃。'],['wide','抽出方梁',{side:2},'梁头两道纹和门上齐了。']]);
}
function archway(s){
  if(s.stable)return page('拱门只靠两只楔子就撑住了。','门下的足迹已经干了。',s.plate?[win('pass','穿过拱门',ending)]:[]);
  const tap=(d,label)=>['tap'+d,`敲${label}楔`,{peg:s.peg^d},s.peg&d?'木楔退回了半掌。':'木楔被横梁紧紧咬住。'];
  return page(s.beam?'横梁架在桶上。':'拱顶有一道裂缝。','左右各有一个楔眼。木楔没齐，另一头会往下沉。',s.beam?[
    tap(1,'左'),tap(2,'右'),attempt(['settle','卸下梁重'],s.peg===3,[{stable:true},'沉沉的木梁轻轻响了一声，桶沿空了。','沙梁往缺楔那头沉下去，桶又把它顶了回来。'])]:[
    attempt(['slot','穿入横梁'],s.up&&s.side===2,[{beam:true},'方梁紧贴两边的卯眼。',s.up?'槽口比梁头还宽。':'沙子不停掉进卯眼。'])]);
}
function float(s){
  return page(s.plate?'木牌上六个孔都向着海面。':'浮牌压在沙门底下。','浮牌绳头的沙印和桶底一样大。',s.removed&&!s.plate?[
    ['raise','牵起浮牌',{plate:true},'小孔里透出六点晃动的天光。']]:[]);
}
export const level=workshop({id:25,title:'沙堡的门',place:'沙堡南门',sites,ending},state,{pail,archway,beams,float});
for(const d of [-1,1])level.blocks.push([d*5.84,.805,1.671,5.76],[d*5.54,3.827,1.604,1.603]);
export const route=trip([1,'pail','slide','lift'],[0,'beams','wide'],[0,'archway','slot','tap1','tap2','settle'],[1,'pail','out'],[1,'float','raise'],[0,'archway','pass']);
