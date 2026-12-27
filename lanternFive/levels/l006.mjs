import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('leftDie','榫脚活字',[0,-4.05,-2.07,1.78,6.3]),prop('rightDie','拱顶活字',[1,4.05,-2.07,1.78,6.3]),
  prop('platen','月牙版框',[0,0,-2.94,1.63,6.3])];
const state={a:false,b:false,pinA:0,pinB:0,left:0,right:0,shift:false,bridge:false};
const ending='两片月牙严丝合缝。纸模滑进炉边托盒，书墙往里退了一人宽。';
const faces=[['斜底，粗榫','平底，细榫','平底，粗榫','斜底，细榫'],['倒拱，细孔','倒拱，粗孔','正拱，粗孔','正拱，细孔']];
export const seated=s=>[s.pinA===2&&s.left===2,s.pinB===2&&s.right===3];
function wheel(s,i){
  const [mine,other,pin,die]=i?['b','a','pinB','right']:['a','b','pinA','left'];
  const clue=i?'对面的底印是平的，榫脚贴着粗钉。':'对面的窗顶是正拱，小圆孔挨着细钉。';
  const next=(s[die]+1)%4,locked=seated(s).every(Boolean)&&s.bridge;
  const trace=['trace','描印过轴',{[mine]:true},'薄纸裹过横轴，倒着滑到另一端。'];
  const moves=[!s[mine]&&trace,s[other]&&s[pin]!==2&&['wrongPin','大眼套细钉',{[pin]:1},'小眼卡在粗钉上，纸角卷了起来。'],
    s[other]&&s[pin]!==2&&['setPin','大眼套粗钉',{[pin]:2},'纸贴住了版框，墨痕透了出来。'],
    !locked&&['roll','转过一面',{[die]:next},`${faces[i][next]}。${seated({...s,[die]:next})[i]?'桥板落平了。':'桥板还翘着。'}`],
    i&&s.bridge&&['shift','横推半格',{shift:!s.shift},s.shift?'接缝又错开了。':'两枚半月的尖尖碰到了一起。']];
  const ink=s[pin]===2?(i?'印里正拱的小孔靠着细钉。':'底印是平底，榫脚在粗钉边。'):s[other]?'纸眼有一大一小。':'过纸轴后空着。';
  return page(`${faces[i][s[die]]}。${ink}`,clue+'横轴的两钉一粗一细。',moves);
}
function platen(s){
  const test=seated(s).every(Boolean)?['cross','试踏印桥',{bridge:true},'脚下稳住了，桥尽头两枚月牙错了半格。']:fail('cross','试踏印桥','没落平的那一头在脚下晃。');
  const press=s.shift?win('impress','压下印杆',ending):fail('impress','压下印杆','一张双尖的废纸滑了下来，接缝没合。');
  return page(s.bridge?'两段印桥稳稳合上了。':'两段桥板各有一只止挡。','每块版边都刻着半枚月牙，右框能沿短槽滑动。',[s.bridge?press:test]);
}
export const level=workshop({id:6,title:'书脊上的捷径',place:'书柜夹层',sites,ending},state,{leftDie:s=>wheel(s,0),rightDie:s=>wheel(s,1),platen});
export const route=[[1,'rightDie','trace'],[0,'leftDie','trace'],[0,'leftDie','setPin'],[0,'leftDie','roll'],[0,'leftDie','roll'],
  [1,'rightDie','setPin'],[1,'rightDie','roll'],[1,'rightDie','roll'],[1,'rightDie','roll'],[0,'platen','cross'],[1,'rightDie','shift'],[0,'platen','impress']];
