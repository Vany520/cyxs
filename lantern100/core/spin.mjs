import {level,side} from './book.mjs';
import {between,tripHeight,inReach,restore} from './motion.mjs';
import {dial,preview,adjust} from './devices.mjs';
import {FPS} from '../../physics.mjs';

const radius=.62;
const ring=i=>({x:side(i)*radius,y:0,z:2.4});
const aim=dial(['下钩','接应台','星形扣'],2,'对准绳钩');
const durations={spin:1.35,toss:1.18,pull:1.32};
export function spinJob(s,i){
  const l=level(s.id),p=s.cats[i];
  if(s.flight||s.ready[i])return {kind:'wait',title:'握紧对方的手'};
  if(s.open[1]){
    if(!i)return {kind:'wait',title:'等月月抛钩'};
    return {kind:'hook',title:'向转盘抛钩',target:l.nodes[1][1],device:preview(aim,s.devices[i]),action:'抛钩'};
  }
  if(i&&!p.item)return {kind:'pick',target:l.pockets[0][i],title:'拿起绳钩',action:'拿钩',item:'hook'};
  return {kind:'spin',target:ring(i),title:'两人站进星环',action:i?'握紧':'转圈'};
}
function fly(s,name,emit){
  s.flight={name,start:s.t,duration:Math.round(durations[name]*FPS)};
  s.cats.forEach(p=>{p.walk=null;p.dx=p.dz=p.vy=0;p.buf=0;p.queue=false});
  emit(name,name==='toss'?1:0);
}
export function spinPress(s,i,{cmd,job,emit}){
  if(job.kind==='hook'){
    const result=adjust(aim,s.devices[i],cmd);
    if(result==='lock')fly(s,'pull',emit);else emit(result,i);
    return;
  }
  if(cmd!=='call'||job.kind!=='spin')return;
  s.ready[i]=true;
  Object.assign(s.cats[i],ring(i),{walk:null,dx:0,dz:0,angle:-side(i)*Math.PI/2});
  emit('ready',i);
  if(s.ready.every(Boolean)&&s.cats.every((p,j)=>inReach(p,ring(j))))fly(s,'spin',emit);
}
function revolve(s,t){
  const a=t*t*Math.PI*2,hold=Math.sin(t*Math.PI)**.65;
  for(const [i,p] of s.cats.entries()){
    const r=side(i)*(radius-.204*hold),offset=side(i)*.096*hold;
    p.x=Math.cos(a)*r+Math.sin(a)*offset;p.z=2.4-Math.sin(a)*r+Math.cos(a)*offset;
    p.angle=a-side(i)*(Math.PI/2-.129*hold);p.y=i?hold*.284:0;
  }
}
export function flightStep(s,emit){
  const {name,start,duration}=s.flight,t=Math.min(1,(s.t-start)/duration);
  if(name==='spin'){
    revolve(s,t);
    if(t===1)fly(s,'toss',emit);
    return;
  }
  const i=name==='toss'?1:0,p=s.cats[i],dst=level(s.id).nodes[1][i];
  const here=between(ring(i),dst,t);
  Object.assign(p,here,{y:here.y+tripHeight(t,name),on:false,angle:Math.PI});
  if(t<1)return;
  p.pad=s.open[i]=1;restore(s,i);s.flight=null;s.ready[i]=false;emit('bridge',1-i);
  if(!i){s.stage=1;s.cats[1].item=null;emit('checkpoint',0)}
}
export function arcPoint(l,t){
  const a=between(ring(1),l.nodes[1][1],t);a.y+=tripHeight(t,'toss')+.43;return a;
}
