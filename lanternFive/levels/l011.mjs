import {prop,page,fail,workshop} from './workshop.mjs';

const sites=[prop('hooks','叶尖三钩',[0,-4.2,-2.09,1.55,5.85]),prop('dew','破网和托叶',[1,0,-2.97,1.55,6.33]),
  prop('tail','泥盆旁的兜尾',[1,4.09,-1.56,1.36,5.7])];
const state={height:2,left:false,right:false,bead:false,up:false,cups:0};
const ending='两只泥盆一齐垂下，门底的叶子舒展开，露出檐廊和莲池。';
const names=['低','中','高'];
function hooks(s){
  const moves=names.map((name,i)=>{
    const ear=i===1&&!s.cups||i===2&&s.cups;
    const text=i===0?'托叶的细须碰到了网边。':ear?'兜口搭在泥盆的耳朵上。':'兜口悬在半空，没有碰到盆沿。';
    return ['hook'+i,`挂${name}钩`,{height:i},text];
  });
  return page(`网兜挂在${names[s.height]}钩。${s.cups?'右盆的耳朵翻出来了。':''}`,'低钩贴着托叶，中钩齐左盆，右门上方还有一道高高的旧水痕。',moves);
}
function dew(s){
  const knot=(side,name)=>s.height===0?[side,`拢${name}网边`,{[side]:true},`一根卷须穿过了${name}边的破洞。`]:fail(side,`拢${name}网边`,'网兜离叶子太高，细须勾不住。');
  const catchable=s.height===0&&s.left&&s.right&&!s.up;
  const collect=catchable?['cup','抖落露珠',{bead:true},'叶子在水珠底下铺开，网绳弹了两下。']:fail('cup','抖落露珠',s.up?'网尾翘着，露珠沿叶沟滚回去了。':'露珠穿过破洞，顺着叶沟回到叶尖。');
  return page(s.bead?'水珠把两张倒着的脸映得圆圆的。':'两根卷须伸向网心。','左右各有一处破洞，低处的托叶上正好有两根须。叶尖一次只攒一颗水。',[
    !s.left&&knot('left','左'),!s.right&&knot('right','右'),!s.bead&&collect]);
}
function pour(s){
  if(!s.bead)return ['raise','抬起网尾',{up:true},'兜尾空荡荡的。'];
  if(s.height!==s.cups+1)return ['raise','抬起网尾',{up:true,bead:false},'水珠碰在盆壁上，沿沟滚回叶尖。'];
  return ['raise','抬起网尾',{cups:s.cups+1,up:true,bead:false,done:!!s.cups},s.cups?ending:'左盆一沉，右盆的搭耳翻到高钩旁。'];
}
function tail(s){
  return page(s.cups?'左门露出一片卷叶。':'两扇门都垂得很低。','网尾高过盆沿时，水往兜口滚；尾巴落低才接得住下一颗。',[
    s.up?['drop','降下网尾',{up:false},'兜尾贴住托叶。']:pour(s)]);
}
export const level=workshop({id:11,title:'露珠小径',place:'露台花门',sites,ending},state,{hooks,dew,tail});
export const route=[[0,'hooks','hook0'],[1,'dew','left'],[1,'dew','right'],[1,'dew','cup'],[0,'hooks','hook1'],[1,'tail','raise'],
  [0,'hooks','hook0'],[1,'tail','drop'],[1,'dew','cup'],[0,'hooks','hook2'],[1,'tail','raise']];
