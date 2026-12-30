import {gap,space} from '../../core/path.mjs';
import {siteAt} from '../../core/motion.mjs';
import {byId} from '../core/session.mjs';

const clearances=new WeakMap();
const separation=1.21;
function standBeside(level,p,partner){
  if(gap(p,partner)>=separation)return p;
  if(!clearances.has(level))clearances.set(level,space(level));
  const area=clearances.get(level),side=p.seat?1:-1;
  const offsets=[[side,0],[-side,0],[0,1],[0,-1],[side,1],[-side,1],[side,-1],[-side,-1]];
  for(const [dx,dz] of offsets){
    const scale=separation/Math.hypot(dx,dz);
    const next={x:p.x+dx*scale,z:p.z+dz*scale};
    if(gap(next,partner)>=separation&&area.free(next)&&area.clear(p,next))return next;
  }
  return p;
}
// 原场景的演出站位只为操作机关的人设计。旁观者从地面看，不跟着登高、乘车或起跳。
export function sideBySide(frame,seat,pose){
  const {id,players,s}=frame,p=players[seat];
  if(!p.item||frame.arrangement||frame.pair||s?.done)return;
  const level=byId(id),site=siteAt(level,p.item,s);
  if(site?.operator==null||site.operator===seat)return;
  const partner=players[1-seat];
  const focus=partner.item===p.item?(pose?.(s,partner)||partner):partner;
  const at=standBeside(level,p,focus);
  const face=Math.atan2(site.focus[0]-at.x,site.focus[2]-at.z);
  return {x:at.x,z:at.z,face,motion:p.gesture?'Knock':'Idle'};
}
