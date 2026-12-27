import {prop,page,win,workshop,trip,wrap} from './relay.mjs';

const sites=[prop('wings','纸翼背架',[0,-4.324,-1.717,1.669,6.093]),prop('jumpboard','飞翼弹板',[0,0,-2.954,1.87,8.693,.4]),
  prop('spring','三角支簧',[1,4.261,-1.944,1.308,5.879]),prop('landing','接翼网台',[0,3.882,1.895,1.366,5.588])];
const state={open:false,wing:false,angle:0,lock:false,ready:false,flight:0,ramp:0};
const ending='坡板抵在两排木桩之间。月月从坡道走过来，伸手把纸翼上最后一条折痕抚平了。';
const shadows=['落在网前','落在网后','刚好合住两只白鞋印'];
function wings(s){
  return page(s.wing?'背架现在空了。':'两片硬纸像书一样合在一起。','背架背面有两条交叉的肩带。翼根压在肩带里，不会翻折。',s.wing?[]:s.open?[
    ['wear','扣住肩带',{wing:true},'纸翼轻轻地贴在背上。']]:[['unfold','展开双翼',{open:true},'两片纸翼的影子落在弹板前。']]);
}
function spring(s){
  if(s.ramp===2)return page('坡板落稳了，坡下的簧片也松了。','两块踏板中间恰好能落下一只脚。',[win('cross','走上返程坡',ending)]);
  return page(`支簧停在${['平槽','陡槽','斜槽'][s.angle]}。`,'平槽压得低，陡槽抛得高，夹在两者之间的一道斜槽朝着篷顶。',s.flight?[]:s.lock?[
    ['loosen','松簧',{lock:false},'支角又能动了。']]:[
    ['angle','换支角',{angle:wrap(s.angle,1,3)},'两只翼尖的影子换了地方。'],['lock','压紧支簧',{lock:true},'啪，旋钮扣进了槽。']]);
}
function jumpboard(s){
  const onTarget=s.lock&&s.angle===2;
  return page(s.wing?`翼影${shadows[s.angle]}。${s.lock?'支簧已经绷紧。':'簧脚还有一指宽的空隙。'}`:'板上留了个背架形的浅印。',
    '软网上的两个白色脚印刚好是一对翼尖的宽度。脚底的压簧松着，只能弹半程。',!s.wing||s.flight?[]:s.ready?[
    ['leap','自己起跳',{ready:false,flight:onTarget?2:1},onTarget?'两只脚踩上对面的白印，翼尖擦过了软网。':'纸翼打了个弯，软网托住了我。'],
    ['wait','先退半步',{ready:false},'脚后跟离开了弹片。']]:[['stand','踩上弹板',{ready:true},'脚下的弹簧沉了一点。']]);
}
function landing(s){
  if(s.flight===1)return page('脚下是一整张软网。','网边有一条通回弹板的小滑道。',[
    ['return','从软网滑回',{flight:0,lock:false},'双翼还张着，支簧也弹回去了。']]);
  return page(s.ramp?'半截斜坡悬在高台外。':'木坡板折成了两截。','拉环上系着红白绳节。横档咬住两颗簧脚才踩得稳。',s.flight!==2||s.ramp===2?[]:s.ramp?[
    ['bridge','放下坡脚',{ramp:2},'坡脚抵到月月的鞋尖。']]:[['unlock','提起拉环',{ramp:1},'第一截坡板翻了过来。']]);
}
export const level=workshop({id:35,title:'借你一双翅膀',place:'纸翼起飞台',sites,ending},state,{wings,jumpboard,spring,landing});
export const route=trip([0,'wings','unfold','wear'],[1,'spring','angle','angle','lock'],[0,'jumpboard','stand','leap'],[0,'landing','unlock','bridge'],[1,'spring','cross']);
