// 关卡状态只保存确定的落点。入场、回访或减少动画时不从错误的起点重播。
export function transfer(duration){
  let epoch,from,to,start;
  return (value,{time,calm,epoch:current})=>{
    if(to===undefined||epoch!==current||calm||time<start){
      epoch=current;from=to=value;start=time-duration;
    }
    const t=Math.min(1,Math.max(0,(time-start)/duration));
    const here=from+(to-from)*t*t*(3-2*t);
    if(to!==value){from=here;to=value;start=time}
    return here;
  };
}

// 状态仅存环上的站号，跨零点仍沿最近的弧前进。
export function rotation(duration){
  const travel=transfer(duration);
  let previous,angle,epoch;
  return (radians,frame)=>{
    if(previous===undefined||frame.epoch!==epoch||frame.calm)angle=radians;
    else angle+=Math.atan2(Math.sin(radians-previous),Math.cos(radians-previous));
    previous=radians;epoch=frame.epoch;
    return travel(angle,frame);
  };
}
