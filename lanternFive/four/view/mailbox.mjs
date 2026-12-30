import {MathUtils,Vector3} from 'three';
import {target} from '../../view/pick.mjs';

const stops={1:['steps','昨天'],50:['eaves','今天']};
const stopKey=level=>level.story?.field&&level.id===1?'car':stops[level.id]?.[0];
const slideTime=.72,slideDepth=.413,flatAngle=-Math.PI/2;
const extendTime=.425,clearance=.674;
export function atMailbox({level,p,s}){
  const key=stopKey(level);
  return (s.file.ending||s.done)&&key&&p.item===key;
}
export function mailSight(ctx){
  if(!atMailbox(ctx))return;
  const box=ctx.root.getObjectByName(stops[ctx.level.id][1]);
  return box?.getObjectByName('明天的回信')?.getWorldPosition(new Vector3()).toArray();
}
export function mailHit({level,s,root},ray){
  if(!s.file.ending)return false;
  const hit=target(ray,root);
  return hit?.action==='postcard'&&hit.key===stopKey(level);
}
function phase(){
  let pending,epoch,start=-Infinity,reach=-Infinity;
  return ({s,calm,time,epoch:current})=>{
    const skip=calm||current!==epoch||pending==null;
    if(skip||time<reach)reach=-Infinity;
    else if(s.file.ending&&!pending)reach=time;
    // 开门预演中 done 和 ending 会同时为真；只有亲历投递才播放滑入动作。
    if(skip||s.file.ending||!s.done||time<start)start=-Infinity;
    else if(pending)start=time;
    epoch=current;pending=s.file.ending;
    return {reach,start};
  };
}
export function posting(box,note,flags){
  const today=box.name==='今天',home=box.position.z,read=phase();
  const {z,y}=note.position,angle=note.rotation.x,slot=today?1.475:1.755;
  return ctx=>{
    const {s,calm,time}=ctx,{reach,start}=read(ctx),pending=s.file.ending;
    const extend=today&&(pending||s.done)?MathUtils.smoothstep(time-reach,0,extendTime):0;
    box.position.z=home+clearance*extend;
    const t=MathUtils.smoothstep(time-start,0,slideTime);
    const slide=start===-Infinity?0:t;
    note.visible=pending||t<1;
    note.position.set(0,MathUtils.lerp(y,slot,slide),z-slideDepth*slide);
    note.rotation.x=MathUtils.lerp(angle,flatAngle,slide);
    note.rotation.z=calm?0:.094*Math.sin(time*2.44)*(1-slide);
    flags.forEach((f,i)=>{f.visible=s.file.signed[i]>=0});
  };
}
