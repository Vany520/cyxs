export const rails=['左','中','右'],gaps=['近','中','远'];
const target={slide:2,pan:2,depth:1,flip:true,filter:true};
const initial=()=>({slide:0,pan:0,depth:0,flip:false,filter:false,fixed:false});
export const aligned=s=>Object.entries(target).every(([k,v])=>s[k]===v);
export const edge=s=>s.flip?'朝上':'朝下';
export function blend(s){
  if(!s.filter)return '红光盖住了墨线，角落分不清正反。';
  if(!s.flip)return '折角倒挂，像是有人从天花板上伸了手。';
  if(s.slide!==target.slide)return '纸上有一道竖缝，离最右的金线还差一截。';
  if(s.pan!==target.pan)return '白光里的月牙还没碰到幕右的铜扣。';
  if(s.depth!==target.depth)return s.depth?'影子缩在针脚里。':'影子撑出了针脚。';
  return '两道金线和错开的影子合在了一起。';
}
function panel(s,key){
  if(s.fixed)return key==='lens'?['取景框里透出了纸背的小字。',[['expose','揭开底片']]]:['幕布不再晃了。台前的快门弹了起来。',[]];
  const pages={
    stage:[`纸景在${rails[s.slide]}槽，折角${edge(s)}。${blend(s)}`,[['slide','挪一槽纸景'],['flip','翻转折角']]],
    beam:[`灯座${rails[s.pan]}，光距${gaps[s.depth]}。${blend(s)}`,[['pan','横移灯座'],['depth','改变光距'],['fix','锁定双影']]],
    hood:[s.filter?'冷光透过蓝镜，暖光里的旧墨浮了上来。':'镜框上有一块蓝玻璃，正垂在灯旁。',[['filter',s.filter?'移开蓝镜':'扣上蓝镜']]],
    lens:[blend(s),[]]
  };
  return pages[key];
}
function apply(s,a){
  if(a==='expose'){s.done=true;return '纸背显出一座桥，旁边画着带发条的小车。'}
  if(a==='fix'){
    if(!aligned(s))return `插销弹了出来。${blend(s)}`;
    s.fixed=true;return '灯架锁紧，台前的快门开了。第三个影子，怎么能折起来？';
  }
  if(a==='filter'||a==='flip')s[a]=!s[a];
  else s[a]=(s[a]+1)%(a==='depth'?gaps:rails).length;
  const read={filter:s.filter?'蓝镜扣上':'蓝镜收起',flip:`折角${edge(s)}`,pan:`灯座${rails[s.pan]}`,
    depth:`光距${gaps[s.depth]}`,slide:`纸景${rails[s.slide]}槽`};
  return `${read[a]}。${blend(s)}`;
}
export const theatre={initial,panel,apply};
