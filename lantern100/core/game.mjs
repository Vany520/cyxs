import {action,create,FPS,names} from '../../physics.mjs';
import {newBoat,navigation,sail,paddle,markFork,gates,branchX} from '../../river.mjs';
import {level,station,endPoint,seats,padPoint} from './book.mjs';
import {paths,items} from './format.mjs';
import {walk,restore,still,inReach,guide,pathOf} from './motion.mjs';
import {spinJob,spinPress,flightStep} from './spin.mjs';
import {adjust,preview,device,choices} from './devices.mjs';
import {respond} from './choices.mjs';
export {FPS,names,still};
const none=()=>{};
export function makeGame(id){
  const l=level(id),s=create();
  Object.assign(s,{id:l.id,sky:true,stage:0,open:[0,0],leader:null,ready:[false,false],devices:seats.map(device),
    flight:null,joined:false,finishAt:null,places:[],pulse:0,help:[false,false],marks:[null,null]});
  s.cats.forEach((p,i)=>{Object.assign(p,{pad:0,stars:0,item:null,gesture:null});restore(s,i)});
  if(l.event==='boat')s.boat=newBoat();
  return s;
}
export function ghost(s){
  return level(s.id).plane==='echo'&&!s.joined;
}
export const complete=s=>s.stage===level(s.id).rounds.length;
export function taskAt(s,i){
  const round=level(s.id).rounds[s.stage];
  if(!round)return null;
  const first=round.lead===2?s.leader:round.lead;
  const row=s.stage+Number(first!=null&&first!==i);
  const active=s.open[1-i]===s.stage&&(first==null||first===i||s.open[i]>s.stage);
  const source=round.tasks[i],puzzle=respond(source.puzzle,s,s.stage,i);
  return {task:puzzle===source.puzzle?source:{...source,puzzle},row,active};
}
function taskJob(s,i){
  const l=level(s.id),p=s.cats[i],{task,row,active}=taskAt(s,i);
  if(!active)return {kind:'wait',title:`等${names[1-i]}${l.rounds[s.stage].tasks[1-i].title}`,action:'呼唤'};
  if(task.item&&p.item!==task.item)return {kind:'pick',target:l.pockets[row][i],title:'拿起'+items[task.item],item:task.item,action:'拾取'};
  const job={kind:'task',title:task.title,target:station(l,s.stage,i,row),action:task.title.slice(0,2)};
  if(task.puzzle?.kind==='steps'){
    const {expected,labels}=preview(task.puzzle,s.devices[i]);
    return {...job,kind:'step',title:task.title+' · '+labels[expected],target:padPoint(l,{row,seat:i},expected),
      cmd:choices[expected],action:'踩实'};
  }
  if(task.puzzle)Object.assign(job,{kind:'device',device:preview(task.puzzle,s.devices[i]),action:'锁定'});
  return job;
}
function nextJob(s,i){
  const l=level(s.id),p=s.cats[i];
  if(s.boat)return {kind:'boat',title:navigation(s,i),action:'划桨'};
  if(s.won||s.finishAt!=null)return {kind:'wait',title:l.name};
  if(l.event==='spin'&&!complete(s))return spinJob(s,i);
  if(l.event==='quilt'&&complete(s)&&!i&&!p.item){
    return {kind:'pick',target:station(l,0,0,0),title:'取回被角的小猪',item:'pig',action:'抱起'};
  }
  if(p.pad<s.open[i])return {kind:'travel',target:l.nodes[p.pad+1][i],title:paths[pathOf(s,i)],action:'前往'};
  if(!complete(s))return taskJob(s,i);
  const target=endPoint(l,i);
  if(l.event==='farewell'&&!s.ready[i])return {kind:'store',target,title:i?'收好来信':'收好星图',action:'收好'};
  if(inReach(p,target))return {kind:'wait',title:`等${names[1-i]}${ghost(s)?'到窗前':'汇合'}`,action:'呼唤'};
  return {kind:'exit',title:l.goal,target,action:'前往'};
}
export function objective(s,i){
  const job=nextJob(s,i),near=!!job.target&&inReach(s.cats[i],job.target);
  return {...job,near,action:job.target&&!near?'靠近':job.action||'等待'};
}
function gesture(s,i,key){s.cats[i].gesture={key,at:s.t}}
function soundFor(puzzle,result,cmd){
  const n=choices.indexOf(cmd);
  if(n>=0&&result==='adjust'&&['tune','duet'].includes(puzzle.kind))return 'tone'+n;
  return result;
}
function release(s,i,emit){
  const l=level(s.id),p=s.cats[i];
  const {task,row}=taskAt(s,i);
  s.leader??=i;
  const change=task.puzzle?preview(task.puzzle,s.devices[i]):null;
  s.places.push({i,row,stage:s.stage,at:s.t,item:task.item,prop:task.prop,choice:change?.pos,road:change?.road});
  if(task.effect==='knock')s.marks[i]=s.t;
  p.item=null;s.open[1-i]++;s.pulse=s.t;s.help[i]=false;gesture(s,i,task.effect);
  emit(task.effect,i);emit('bridge',i);
  if(s.open[0]!==s.open[1])return;
  s.stage++;s.leader=null;s.devices=seats.map(device);emit('checkpoint',i);
  if(l.event==='laundry')s.cats[0].item='shark';
  if(l.event==='reunion'&&s.stage===1){s.joined=true;emit('rejoin',i)}
}
function use(s,i,{job,cmd,emit}){
  if(job.kind==='store'&&cmd==='call'){
    s.ready[i]=true;gesture(s,i,'pick');emit('packed',i);return;
  }
  if(job.kind==='pick'&&cmd==='call'){
    s.cats[i].item=job.item;gesture(s,i,'pick');emit('pick',i);return;
  }
  if(level(s.id).event==='spin'&&!complete(s))return spinPress(s,i,{job,cmd,emit});
  if(job.kind==='task'&&cmd==='call')return release(s,i,emit);
  if(job.kind==='step'&&cmd==='call'){
    const {task}=taskAt(s,i),d=s.devices[i];adjust(task.puzzle,d,job.cmd);emit('note',i);
    if(preview(task.puzzle,d).ok)release(s,i,emit);return;
  }
  if(job.kind!=='device')return;
  const {task}=taskAt(s,i),result=adjust(task.puzzle,s.devices[i],cmd);
  if(result==='lock')release(s,i,emit);
  else if(result!=='none'){gesture(s,i,'adjust');emit(soundFor(task.puzzle,result,cmd),i)}
}
function command(s,i,{cmd,emit}){
  const p=s.cats[i];
  if(cmd==='rescue'){s.ready[i]=false;restore(s,i);emit('rescue',i);return}
  if(s.ready[i]||p.ride)return;
  if(cmd==='jump'||cmd==='dash'){p.walk=null;return action(p,cmd)}
  if(cmd==='help'){s.help[i]=!s.help[i];emit('call',i);return}
  const job=objective(s,i);
  if(job.target&&(cmd==='walk'||cmd==='call'&&job.kind==='travel'))return guide(p,job.target);
  if(job.near)return use(s,i,{job,cmd,emit});
  if(cmd!=='call')return;
  if(job.target)guide(p,job.target);
  else{s.ring[i]=FPS;gesture(s,i,'wave');emit('call',i)}
}
export function operate(s,i,cmd,emit=none){
  if(!seats.includes(i)||s.won||s.flight||s.finishAt!=null)return;
  if(!s.boat)return command(s,i,{cmd,emit});
  if(cmd==='row'||cmd==='jump')paddle(s,i,emit);
  if(cmd==='left'||cmd==='right')markFork(s,i,cmd==='left'?-1:1);
}
function arrive(s,emit){
  const l=level(s.id);
  if(!complete(s)||!seats.every(i=>inReach(s.cats[i],endPoint(l,i))))return;
  if(l.event==='quilt'){
    if(s.cats[0].item!=='pig')return;
    s.cats[0].item=null;emit('tuck',0);
  }
  if(l.event==='farewell'){
    if(!s.ready.every(Boolean))return;
    emit('farewell',1);
  }
  s.finishAt=s.t;emit('together',0);
  for(const p of s.cats)Object.assign(p,{dx:0,dz:0,walk:null});
}
function finale(s,emit){
  const hold=({reunion:3.7,beach:1.8,quilt:1.8,farewell:2,windowKnock:1.7})[level(s.id).event]??1.05;
  if(s.t-s.finishAt>=hold*FPS){s.won=true;emit('win',0)}
}
function sailWithMarks(s,emit){
  const b=s.boat,from=b.x,[a,c]=b.marks;
  sail(s,emit);
  if(!a||a!==c||!b.fork||b.d>=45)return;
  // 双方同意后在分水段顺流转向。不同意或未标记时保留手划的方向。
  b.fork=a;
  const channel=branchX(b.d,a),outside=(channel-b.x)*a;
  const target=outside>0?channel:b.x;
  const drift=9/FPS;
  b.x=from+Math.max(-drift,Math.min(drift,target-from));
  if(outside>0)b.angle=a*.12;
}
function voyage(s,emit){
  const b=s.boat,visit=b.visit;
  sailWithMarks(s,emit);
  if(b.visit===visit||s.found&(1<<visit))return;
  // 未穿过的灯门从入口补划，不丢前面已经抵达的门。
  const gate=gates[visit];
  const d=gate.d-5,x=visit===2?branchX(d,b.fork):gate.x;
  Object.assign(b,{d,x,angle:0,visit,speed:0,turn:0});emit('bank',0);
}
export function step(s,axes,emit=none){
  if(s.won)return;
  if(s.boat)return voyage(s,emit);
  s.t++;
  if(s.finishAt!=null)return finale(s,emit);
  if(s.flight)return flightStep(s,emit);
  for(const i of seats)if(!s.ready[i])walk(s,i,{axis:axes[i],emit});
  arrive(s,emit);
}
export function score(s){
  const count=n=>n.toString(2).split('1').length-1;
  if(s.boat)return [count(s.found),gates.length];
  return [s.cats.reduce((t,p)=>t+count(p.stars),0),level(s.id).rounds.length*2];
}
