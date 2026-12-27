import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('glint','檐边斜灯',[0,-4.25,-2.56,1.1,5.1,.61]),prop('tiles','跷板瓦与脚印',[0,-.38,-1.87,1.05,6.4,.8]),
  prop('rubbing','烟囱下的拓纸',[1,4.03,-2.59,1.4,5.6]),prop('skylight','天窗底缝',[0,-3.82,1.48,.9,4.98,.73])];
const state={light:0,beam:0,raised:false,print:0,reverse:false,joined:false,open:false,prop:0};
const ending='风把床单吹得鼓鼓的，一架短梯从屋顶直落床尾。';
function glint(s){
  return page(s.beam?'窄印只有亮斑，宽印内沿有阴影。':'照瓦的灯倒在檐沟旁。','转到另一边时，凹下去的边沿才会换一边投影。',[
    ['east','从烟囱侧照',{light:s.light|1,beam:1},'宽脚印左沿变暗，窄印只有一层水光。'],
    ['west','从天窗侧照',{light:s.light|2,beam:2},'宽脚印右沿变暗，窄印的水光没有动。']]);
}
function tiles(s){
  const step=s.light===3?['heel','踩宽印',{raised:true},'瓦片一沉，另一块瓦的断边翘起来了。']:fail('heel','踩宽印','逆光看不清印子的尽头，灯还没照遍两边。');
  return page(s.raised?'棘爪顶住了跷板。':'烟囱前两串印子都在滴水。','窄印沿着水沟，宽印的末端压在活动瓦一头。',s.raised?[]:[step,fail('toe','踩窄印','一层薄水震出圈圈波纹，瓦没动。')]);
}
function rubbing(s){
  const fitted=s.print===2&&s.reverse;
  const join=fitted?['rub','贴合断边',{joined:true},'凸齿填进崩角，鞋印圆圆满满合上了。']:fail('rub','贴合断边',s.print===1?'脚尖太窄，两边都漏了缝。':'纸角翘起，豁口落在了烟囱这一侧。');
  const moves=[['narrow','拓窄鞋尖',{print:1,reverse:false},'鞋尖圆圆的，只占了半张纸。'],
    ['wide','拓宽鞋跟',{print:2,reverse:false},'靠烟囱的一边缺了小三角。'],s.print&&['turn','翻转拓纸',{reverse:!s.reverse},'薄纸翻到另一面，缺口也换了边。'],s.raised&&s.print&&join];
  return page(s.joined?'瓦缝已经让开了。':s.raised?'另一半脚印从翘起的瓦下露了出来。':'斜光照出一宽一窄两个鞋样。',
    s.raised?'半枚印子最宽的地方有一颗三角凸齿，背对烟囱。':'鞋跟外沿有个小三角缺口。',
    s.joined?[!s.open&&['slide','沿齿推瓦',{open:true},'两根撑杆从排水槽里滚了出来。']]:moves);
}
function skylight(s){
  return page(s.open?'窗底露出一条长长的扁缝。':'靠床那一扇，窗框还压在锁瓦下。','两根杆一样长，一根圆头，一根扁头。',s.open?[
    ['round','抵上圆头',{prop:1},'圆头卡在扁缝外，打了个滑。'],['flat','抵上扁头',{prop:2},'扁头没入缝里，支点往前移了一点。'],
    s.prop===2&&win('lever','推过支点',ending)]:[]);
}
export const level=workshop({id:3,title:'两只小脚印',place:'烟囱瓦脊',sites,ending},state,{glint,tiles,rubbing,skylight});
export const route=[[0,'glint','east'],[0,'glint','west'],[1,'rubbing','wide'],[0,'tiles','heel'],[1,'rubbing','turn'],
  [1,'rubbing','rub'],[1,'rubbing','slide'],[0,'skylight','flat'],[0,'skylight','lever']];
