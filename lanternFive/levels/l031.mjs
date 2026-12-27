import {prop,page,win,workshop,trip,attempt} from './relay.mjs';

const sites=[prop('ticket','双星长票',[0,-4.47,-2.57,1.31,6.2,.618]),prop('turnstile','共孔闸',[0,0,-3.02,1.774,7.546]),
  prop('punch','半月压钳',[1,3.84,-2.97,1.448,5.9]),prop('stub','检票小窗',[1,4.82,.495,1.643,5.714])];
const state={fold:0,shift:false,hole:0,flat:false,pinned:false,stem:0,stub:false};
const ending='两半票根拼出一颗星。内圈那匹空木马经过小窗，另一边，纸翼伸到了云糖棚外面。';
function ticket(s){
  const reset=['reset','换到空白一面',{fold:0,hole:0,shift:false,flat:false},'多出来的小孔折到背面，另一面还空着。'];
  const align=['slide','错开半齿',{shift:!s.shift},s.shift?'两颗星又分开了。':'背面的蓝星往前走了半齿。'];
  return page(s.fold?s.shift?'两颗星在折线两侧挨得很近。':'星星的尖角隔了半颗齿。':'两张票连在一块儿。',
    '旧折线向外鼓起。拿去透光，两颗不同颜色的星，只该看见一个轮廓。',s.pinned?[]:s.fold?[!s.hole&&align,reset]:[
    ['ridge','沿凸痕外折',{fold:1},'一红一蓝两颗星贴在了同一面。'],['valley','沿凹痕里折',{fold:2},'票角卷到了小字后面。']]);
}
function punch(s){
  const clean=s.fold===1&&s.shift;
  return page(s.flat?s.hole===2?'左右各半个月亮，圆边朝外。':'票上两个月牙一正一反。':'压钳里是半枚铜月亮。',
    '纸屑盒里留下的孔边都是正圆。钳口一次只能咬掉半个。',!s.fold||s.flat?[]:s.hole?[
      ['flat','摊平折票',{flat:true},'折痕撑开，两枚半孔露了出来。']]:[
      ['press','合上压钳',{hole:clean?2:1},'两层薄纸一起发出了很脆的一响。']]);
}
function turnstile(s){
  const turn=(bit,label)=>['bar'+bit,`拨${label}闸`,{stem:s.stem^bit},s.stem&bit?'半扇闸摆回原处。':'一半闸销转到星窝里。'];
  return page(s.pinned?'整枚圆孔卡住了闸心。':'两根闸杆的头上只露出半枚星。','星尖朝上，闸杆要分别贴住内外圈。闸心空出来的地方能放一截票根。',s.stub?[
    win('pass','合起两半星',ending)]:s.pinned?[turn(1,'内圈'),turn(2,'外圈')]:s.flat?[
    attempt(['pin','套上闸销'],s.hole===2,[{pinned:true},'铜销穿过了两层纸。','半孔在销尖打了个滑，票背还有一面干净的纸。'])]:[]);
}
function stub(s){
  return page('抽屉上有两条红蓝相间的齿带。','两条带子的尽头是两只闸杆。小窗底下，锯齿朝里。',s.pinned&&!s.stub?[
    attempt(['draw','翻出票根'],s.stem===3,[{stub:true},'闸杆同时缩回，票根上露出另一半星。','抽屉还有一条边咬着齿带。'])]:[]);
}
export const level=workshop({id:31,title:'云糖检票口',place:'双星门厅',sites,ending,spawn:[[-1.33,1.37],[1.43,3.19]]},state,{ticket,punch,turnstile,stub});
export const route=trip([0,'ticket','ridge','slide'],[1,'punch','press','flat'],[0,'turnstile','pin','bar2','bar1'],[1,'stub','draw'],[0,'turnstile','pass']);
