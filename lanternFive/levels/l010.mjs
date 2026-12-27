import {prop,page,fail,win,workshop} from './workshop.mjs';

const sites=[prop('screenFoot','折屏脚和月环',[0,-4.26,-2.1,1.72,5.75]),prop('harbor','旅行港灯',[1,0,-3.06,1.92,6.79]),
  prop('grip','三处握口',[0,4.05,-2.12,1.34,5.35]),prop('trap','地门圆窝',[1,3.84,1.67,.89,4.96,.72])];
const state={foot:0,hood:0,ring:false,catch:false,handle:0,pin:false};
const ending='地门翻开，湿叶贴上地板。港灯的外圈有了光，灯心还在等。';
const gripNames=['床边','正中','窗边'];
function screenFoot(s){
  const foot=gripNames.map((name,i)=>['foot'+i,`移到${name}`,{foot:i+1},i===1?'短影贴住了印在屏上的小弧。':'影尖越过了小弧。']);
  const ring=s.foot===2&&s.hood===2?['bed','厚端朝床',{ring:true},'环上的月牙入了槽，灯顶弹出一枚扣子。']:fail('bed','厚端朝床','环端对上了，屏上两道弧却有空隙。');
  return page(s.ring?'月牙填平了灯座的凹口。':'窗上传来两道影子，一长一短。','月环一端厚一端薄。靠床的槽深，靠窗的一道浅。',s.ring?[]:[...foot,ring,fail('window','厚端朝窗','厚端顶住浅槽的挡片，另一边沉了下去。')]);
}
function harbor(s){
  const pin=s.handle===1?['pin','平抽闩尾',{pin:true},'闩头滑了出来，一头圆，一头扁。']:fail('pin','平抽闩尾','下面的缝合死了，闩尾抵紧了槽壁。');
  const moves=s.ring?[!s.catch&&['close','扣紧上扣',{catch:true},'灯外圈亮了起来，带月环的那头沉了一截。'],s.handle&&!s.pin&&pin]:[
    ['low','罩停低齿',{hood:1},'长影只扫过下半道弧。'],['high','罩停高齿',{hood:2},'长影落进大弧。']];
  return page(s.handle===1?'闩尾两道缝一样宽。':s.handle?'靠床的灯耳低了一截。':'透过侧窗能看见闩尾的两道缝。','两只灯耳留下的影子原来在一条平线上。',moves);
}
function grip(s){
  const moves=gripNames.map((name,i)=>['grip'+i,`握${name}提灯`,{handle:i+1},i===0?'两只灯耳慢慢平齐了。':'月环一侧下坠，闩尾也跟着歪过去。']);
  return page(s.catch?'一头多了一枚厚铜环。':'横把还锁在托座里。','床边的铜耳在掌心沉甸甸的，正中和窗边的握口容易翘起。',s.catch&&!s.pin?[
    ...moves,s.handle&&['rest','放回托座',{handle:0},'托座稳稳托住了灯。']]:[]);
}
function trap(s){
  return page(s.pin?'地门里有簧片轻响。':'风从地板的圆窝里吹进来。','窝口是圆的，底下那截狭长，只容一根扁杆。',s.pin?[
    fail('flat','扁头朝上','闩头搁在门板上，伸不进底缝。'),win('round','圆头朝上',ending)]:[]);
}
export const level=workshop({id:10,title:'最后一盏灯',place:'拱窗夜色',sites,ending},state,{screenFoot,harbor,grip,trap});
export const route=[[0,'screenFoot','foot1'],[1,'harbor','high'],[0,'screenFoot','bed'],[1,'harbor','close'],[0,'grip','grip1'],
  [0,'grip','rest'],[0,'grip','grip0'],[1,'harbor','pin'],[1,'trap','round']];
