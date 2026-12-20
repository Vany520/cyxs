import {onTop,clamp,names} from './physics.mjs';

export const tossStage=g=>!!g&&['V','Q','Z'].includes(g.type);
const gear={V:'抓钩',Q:'风筝',Z:'磁锚'};
const airTicks=216,pullTicks=120;
export function tossView(s,g){
 const {x,sign:d,type:t}=g,phase=s.gate.phase||'pickup';
 const z=t==='Z'?d*(2.25+Math.sin(s.t/94)*.95):0;
 return {phase,item:[x-.85,-2.7*d],start:[x+3.6,0],target:[x+15.65,z],radius:t==='V'?1.65:t==='Q'?1.3:1.1,
  socket:[x+17.65,-2.4*d],anchor:t==='Z'?[x+2,-2.4*d]:[x+3.6,0]};
}
const together=(s,v)=>s.cats.every(p=>onTop(p,v.start,1.35));
const aligned=(s,g,v)=>onTop(s.cats[g.lead],v.anchor,1.15)&&onTop(s.cats[1-g.lead],v.socket,1.15);
export function tossLabel(s,g,id){
 const v=tossView(s,g);
 if(id===g.lead&&v.phase==='ready')return '投掷';
 if(id!==g.lead&&v.phase==='landed')return {V:'抛钩',Q:'放索',Z:'吸附'}[g.type];
 return '呼唤';
}
function rest(p,x,z){Object.assign(p,{x,z,y:0,dx:0,dz:0,vy:0,on:true,grace:0,buf:0,burst:0,queue:false,airDash:true,footing:null})}
export function tossSignal(s,g,id){
 const v=tossView(s,g),k=s.gate,a=g.lead,b=1-a;
 if(v.phase==='ready'&&id===a&&together(s,v)){
  Object.assign(k,{phase:'flight',since:s.t,steer:0,miss:false});
  rest(s.cats[b],...v.start);s.cats[b].on=false;s.cats[a].pop=.25;return 'toss';
 }
 if(v.phase==='landed'&&id===b&&aligned(s,g,v)){
  const p=s.cats[a];Object.assign(k,{phase:'pull',since:s.t,originX:p.x,originZ:p.z});return 'pull';
 }
 return 'call';
}
// Scripted travel replaces normal gravity only for the bodies attached to the line.
export function tossTravel(s,g,i,u,emit){
 const k=s.gate,a=g.lead,p=s.cats[i],pull=k.phase==='pull';
 if(k.phase==='done')return true;
 if(!pull&&(k.phase!=='flight'||i===a))return false;
 const v=tossView(s,g),f=Math.min(1,(s.t-k.since)/(pull?pullTicks:airTicks));
 if(s.ring[i])s.ring[i]--;
 if(pull&&i!==a){rest(p,p.x,p.z);return true}
 const x0=pull?k.originX:v.start[0],z0=pull?k.originZ:0;
 const x1=pull?v.socket[0]-1.4:v.target[0];
 if(!pull)k.steer=clamp(k.steer+u.z*.034,-4.5,4.5);
 const z=pull?z0+(v.socket[1]-z0)*f:clamp(k.steer+(g.type==='Q'?g.sign*2.72*f:0),-4.5,4.5);
 rest(p,x0+(x1-x0)*f,z);p.on=false;p.angle=Math.PI/2;p.y=4*f*(1-f)*(pull?2.2:4.25);
 if(f===1){
  p.on=true;
  if(pull){k.phase='done';k.fixed=k.open=true;emit('open',i)}
  else if(Math.abs(z-v.target[1])<=v.radius){k.phase='landed';emit('land',i)}
  else{rest(p,...v.start);k.phase='ready';k.miss=true;emit('missToss',i)}
 }
 return true;
}
export function tossTick(s,g,emit){
 const b=1-g.lead;
 if(!s.gate.phase&&onTop(s.cats[b],tossView(s,g).item,1.12)){s.gate.phase='ready';emit('note',b)}
}
export function tossGuide(s,g,id,info){
 const v=tossView(s,g),a=g.lead,b=1-a,thrower=id===a,item=gear[g.type];
 const wind=g.sign>0?'上':'下';
 if(v.phase==='pickup')return thrower?info(v.start,'投掷圈',`等${names[b]}捡${item}，一起进圈`):info(v.item,item,`靠近拾取${item}，再去投掷圈`);
 if(v.phase==='ready')return info(v.start,'投掷圈',(s.gate.miss?'道具还在！':'')+(together(s,v)?(thrower?'按「投掷」E 抛出搭档':`等${names[a]}按投掷`):'两人一起站进投掷圈'));
 if(v.phase==='flight'&&!thrower)return info(v.target,'落点',g.type==='Q'?`向${wind}推摇杆抵消风，瞄准落圈`:g.type==='Z'?'上下推摇杆，追准移动的磁圈':'上下微调，落在圈内');
 if(v.phase==='pull'||v.phase==='done')return info(v.socket,'回收中','收紧绳索，一起登岸');
 if(thrower)return info(v.anchor,'接应点',`站稳接应点，等${names[b]}用${item}拉你`);
 return info(v.socket,item,aligned(s,g,v)?`按「${tossLabel(s,g,id)}」E 拉回搭档`:onTop(s.cats[b],v.socket,1.15)?`等${names[a]}站稳接应点`:`带${item}站上对岸机关`);
}
