// 与晨星方毯、绣花圆毯和院中水沟的实际边界一致。
const rug={x:3.4,center:1.29,z:2.15},round={center:.14,radius:3.45};
const gutter={center:1.51,halfWidth:.27},stride=Math.PI,soleOffset=.14;
const epsilon=.00001,maxGap=.38;
function outdoor(id){
  if([22,29].includes(id))return 'wet';
  if([24,25,26].includes(id))return 'sand';
  if(id<=30||[37,38,40].includes(id))return 'boards';
  if([45,49,50].includes(id))return 'tile';
  return 'stone';
}
export function underfoot(id,{x,z}){
  if(id>20)return outdoor(id);
  if(id===1&&Math.abs(x)<rug.x&&Math.abs(z-rug.center)<rug.z)return 'rug';
  if(id===16&&Math.hypot(x,z-round.center)<round.radius)return 'rug';
  if(id===12)return Math.abs(x-gutter.center)<gutter.halfWidth?'water':'wet';
  if(id===2&&Math.abs(x+.38)<2.41&&Math.abs(z-2.25)<2.01)return 'rug';
  if(id===10&&Math.abs(x)<2.49&&Math.abs(z-2.04)<2.13)return 'rug';
  if([3,11,14].includes(id))return 'wet';
  if([13,19].includes(id)&&Math.hypot(x,z+2.844)<(id===13?2.125:2.376))return 'water';
  if([5,8,9,17,18].includes(id))return 'stone';
  return id===20?'stone':'boards';
}
function snapshot(p){
  return {hop:p.hop,step:p.step,beat:Math.floor(p.step/stride+soleOffset)};
}
function crossing(p,last,dt){
  if(!last||p.item||p.rest||p.step<last.step||dt>maxGap)return '';
  if(p.hop>last.hop+epsilon)return 'lift';
  if(p.hop)return '';
  if(last.hop)return last.hop<=dt+epsilon?'land':'';
  return p.walking&&snapshot(p).beat>last.beat?'step':'';
}

// 联机快照会整个替换 world，本地则会原地改写。只记数值，不按对象身份或按键计数。
export function footfalls(){
  let previous=[],epoch,clock=0;
  function read(w){
    if(epoch!==w.epoch||w.elapsed<clock)previous=[];
    const events=[];
    for(const p of w.players){
      const type=crossing(p,previous[p.seat],w.elapsed-clock),next=snapshot(p);
      previous[p.seat]=next;
      if(type)events.push({type,seat:p.seat,side:next.beat%2,floor:underfoot(w.current,p)});
    }
    epoch=w.epoch;clock=w.elapsed;
    return events;
  }
  read.reset=()=>{previous=[]};
  return read;
}
