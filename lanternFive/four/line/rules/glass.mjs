export const capacity=[8,5,3],pipes={ab:[0,1],bc:[1,2],ca:[2,0]};
const balanced='440',full='800',marks=['三','四','五'],halfway=1;
const wheels=[['ab','大入中'],['bc','中入小'],['ca','小回大']];
const volume=water=>`大 ${water[0]}　中 ${water[1]}　小 ${water[2]}`;
export function pour(water,pipe){
  const v=Array.from(water,Number),[a,b]=pipes[pipe],amount=Math.min(v[a],capacity[b]-v[b]);
  v[a]-=amount;v[b]+=amount;
  return v.join('');
}
const initial=()=>({water:full,primed:false,mark:0,fixed:false});
function panel(s,key){
  if(s.fixed)return key==='pool'?['浮灯连成一线。锈环下的纸筒已经浮出了水面。',[['haul','拽起纸筒']]]:
    ['浮灯停在同一道刻线上。有东西浮上了莲池。',[]];
  const pages={
    tanks:[`${volume(s.water)}。${s.primed?'三只铜轮刻着水流方向。':'气泵里咕嘟作响，铜轮还拧不动。'}`,s.primed?wheels:[]],
    vent:[s.primed?'气泡排空。回水拉杆可以把水收回大舱。':'泵里还有一团空气，三只轮都转不动。',
      [...s.primed?[]:[['prime','压泵排气']],['drain','收回八格水']]],
    gauge:[`标尺停在第${marks[s.mark]}格。${volume(s.water)}。`,[['adjust','升一格标尺'],['clamp','夹住浮灯']]],
    pool:['水下有一只纸筒。两根绳从铁环一直连到大舱和中舱。',[]]
  };
  return pages[key];
}
function clamp(s){
  if(s.mark!==halfway)return `第${marks[s.mark]}格的旧漆还在，夹子留的擦痕不在这里。`;
  if(s.water!==balanced)return `一高一低，铁环斜了。${volume(s.water)}。`;
  s.fixed=true;
  return '两边同时咬住第四格，莲池底下传来铁链滑动的声音。';
}
function apply(s,a){
  if(a==='prime'){s.primed=true;return '最后一串气泡散了，三只阀轮轻轻一弹。'}
  if(a==='drain'){s.primed=false;s.water=full;return '水全回了大舱，泵把空气也吸进去了。'}
  if(a==='haul'){s.done=true;return '水从筒口淌下来。一张写着投递号的纸带完好无损。'}
  if(a==='adjust'){
    s.mark=(s.mark+1)%marks.length;
    return `标尺滑到第${marks[s.mark]}格。`;
  }
  if(a==='clamp')return clamp(s);
  const next=pour(s.water,a);
  if(next===s.water)return `铜轮空转。${+s.water[pipes[a][0]]?'下游的舱已经满了':'上游的舱空了'}。`;
  s.water=next;
  return `水流停了。${volume(s.water)}。`;
}
export const glass={initial,panel,apply};
