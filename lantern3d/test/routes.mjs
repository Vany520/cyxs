import assert from 'node:assert/strict';
import {action,objective,restartRun,signal,tickRun,score} from '../game.mjs';
import {act,base,book,levels,last,tile,side} from '../campaign.mjs';
import {variety,pairs,gems,mirrors,padExit,glyphs,pulseLit} from '../locks.mjs';
import {paddle,center,gates,branchX} from '../../river.mjs';

const still=()=>({x:0,z:0,held:false});
let s,room,axes,events;
const cat=i=>s.cats[i];
function tick(frames=1){
  for(let j=0;j<frames&&!s.won;j++)tickRun(room,axes,e=>events.add(e));
  if(s.t>44000)throw Error('timeout');
}
function move(i,pt,scale=1){
  const b=base(s),p=cat(i),x=b.x+pt[0],z=b.z+pt[1],stage=s.stage;
  for(let t=0;t<360&&!s.won&&stage===s.stage;t++){
    const dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz);
    if(dist<.15)break;
    const m=Math.min(scale,dist*1.35)/dist;axes[i]={x:m*dx,z:m*dz,held:false};tick();
  }
  axes[i]=still();tick(21);
}
function both(points){move(0,points[0]);move(1,points[1]);tick(24)}
function jump(i,n=100){action(cat(i),'jump');axes[i].held=true;tick(n);axes[i]=still()}
function jumpGate(key){
  both(pairs);
  if(key==='pop'){
    for(const i of [0,1]){jump(i,22);signal(s,i);tick(65)}return;
  }
  if(key==='duet'||key==='reverse'||key==='layer'){
    for(let j=0;j<(key==='layer'?3:4);j++)jump((s.gate.firstRole+j)%2);
  }else if(key==='spring'||key==='flip'){
    const i=s.gate.firstRole;jump(i);jump(1-i,175);
  }else{jump(0,16);jump(1);tick(15)}
}
function tickMachine(key){
  const g=s.gate;
  both(pairs);
  if(key==='beam'){
    for(const i of [0,1])for(let j=0;j<g.aim[i];j++){signal(s,i);tick(88)}
  }else{
    for(const i of [0,1]){while(!pulseLit(s))tick();signal(s,i);tick(26)}
  }
}
function collect(key){
  if(key==='mirror'){for(const pair of mirrors)both(pair);return}
  for(const n of key==='collect'?[0,2,1,3]:s.gate.order)move(n%2,gems[n]);
}
function packageTasks(key){
  const v=variety(s),g=s.gate;
  if(key==='fuse'){
    both(v.points);
    for(const i of [0,1])for(let j=0;j<=i;j++){signal(s,i);tick(90)}
    both([[0,0],[0,0]]);
  }else if(key==='carry'){
    both(v.points);assert(g.carry);
    for(let n=1;n<=8;n++)for(const i of [0,1])move(i,[v.points[i][0]+n*.625,v.points[i][1]],.58);
  }else{
    move(0,[-3.4,0]);move(1,[3,0]);signal(s,0);tick(100);signal(s,1);tick(100);
  }
}
function varietyTasks(key){
  const {points}=variety(s);
  switch(key){
    case 'memory':for(const i of [0,1])for(const j of [3,0,1])move(i,points[j]);break;
    case 'wheel':for(let j=0;j<5;j++)both(variety(s).points);break;
    case 'net':for(const [x,z] of points)both([[x,z-1.6],[x,z+1.6]]);break;
    case 'gust':for(const [x,z] of points)both([[x,-2.6],[1,z]]);break;
    case 'shade':for(let j=0;j<3;j++)both(points.slice(j*2,j*2+2));break;
    case 'echo':for(const i of [0,0,1,1,0,0,1,1])jump(i,149);break;
    case 'swap':both(points);both(points.slice(2));break;
    default:packageTasks(key);
  }
}
function gear(key){
  const g=s.gate,a=g.firstRole,b=1-a;
  switch(key){
    case 'pair':case 'seed':both(pairs);tick(80);break;
    case 'hold':move(a,pairs[a]);break;
    case 'read':case 'signal':signal(s,a);for(const n of g.notes){move(b,glyphs[n]);jump(b)}break;
    case 'pass':case 'return':move(a,pairs[a]);both([[0,0],[0,0]]);move(b,pairs[b]);break;
    case 'toss':move(1,pairs[1]);both([padExit,padExit]);signal(s,0);tick(176);signal(s,1);tick(130);break;
    case 'dash':for(const i of [0,1]){const [x,z]=pairs[i];move(i,[x,z+1.48]);axes[i].z=-1;action(cat(i),'dash');tick(25);axes[i]=still();tick(22)}break;
    default:throw Error(key);
  }
}
function unlock(key){
  const before=s.stage;
  for(const i of [0,1])assert(objective(s,i).text);
  if(s.gate.fixed)return;
  if(variety(s))varietyTasks(key);
  else if(['pulse','knock','beam'].includes(key))tickMachine(key);
  else if(['mirror','order','sort','collect','steps'].includes(key))collect(key);
  else if(['chime','duet','reverse','layer','sync','spring','flip','pop'].includes(key))jumpGate(key);
  else gear(key);
  if(key==='toss'){assert.equal(s.stage,before+1);assert(events.has('pull')||s.cats.every(p=>p.pad===1));return}
  if(key!=='hold'&&!s.gate.fixed)throw Error(`closed ${key} `+JSON.stringify(s.gate));
}
function charge(n){
  const kind=tile(s,0,n).kind;
  if(kind==='slam')for(const i of [0,1]){jump(i,20);signal(s,i);tick(50);assert.equal(cat(i).hit,n)}
  if(kind==='knock')for(const i of [0,1]){signal(s,i);tick(18)}
}
function axis(i,a,hold=true){
  const p=cat(i),dx=a.x-p.x,dz=a.z-p.z,d=Math.max(.73,Math.hypot(dx,dz));
  axes[i]={x:dx/d,z:dz/d,held:hold};
}
function leap(i,n){
  const p=cat(i),a=tile(s,i,n-1),b=tile(s,i,n),high=b.kind==='spring';
  if(a.big)move(i,[side(i)*.91,-3.98]);
  const far=Math.hypot(b.x-p.x,b.z-p.z)>6;
  const rush=b.kind==='rush',wind=b.kind==='wind';
  action(p,'jump');
  for(let f=0;f<420;f++){
    const dest=tile(s,i,n,s.t+Math.max(0,126-f));
    if(!dest.split)dest.x+=side(i)*.75;
    if(dest.big)dest.z+=1.73;
    if(f===(high?65:38))action(p,'jump');
    if((rush&&f===27)||(far&&!rush&&!wind&&f===69))action(p,'dash');
    axis(i,dest);tick();if(f>12&&p.on)break;
  }
  axes[i]=still();tick(14);
  if(p.pad!==n)throw Error(`jump ${i} ${n} ${a.kind}->${b.kind} (${b.x.toFixed(1)},${b.y.toFixed(1)},${b.z.toFixed(1)}) at ${p.pad}`);
}
function boat(){
  for(let j=0;j<130&&!s.won;j++){
    const b=s.boat,target=gates[b.visit],d=b.d;
    let x=target&&target.d-d<9?target.x:center(d+7);
    if(d>=26&&d<37)x=center(37)+(s.trial.solo?-3:3);
    if(d>=37&&d<66)x=branchX(d+6,b.fork);
    const err=x-b.x-b.angle*4;
    if(err>-.8||s.t-b.last[0]>139)paddle(s,0);
    if(err<.8||s.t-b.last[1]>139)paddle(s,1);
    tick(54);
  }
  assert.equal(s.boat.fork,s.trial.solo?-1:1);
}
function land(){
  for(const zone of book(s.level).zones){
    assert.equal(act(s).key,zone.key);unlock(zone.key);
    if(zone.key==='toss')continue;
    for(let n=zone.start+1;n<=zone.stop;n++){
      charge(n-1);leap(0,n);leap(1,n);
    }
  }
  both([[-.64,0],[.64,0]]);
  assert.equal(cat(1).pad,last(s));
}
function test(l,solo){
  room={round:1};restartRun(room,l.index,solo,159);s=room.s;axes=[still(),still()];events=new Set();
  if(solo)tick(92);
  if(s.boat)boat();else land();
  assert(s.won);assert.equal(s.falls,0);
  return [l.index,s.t,score(s)[0],...events];
}
assert.equal(levels.length,50);
assert.equal(new Set(levels.map(l=>l.landmark)).size,50);
const failed=[];
for(const solo of [false,true]){
  const results=[];
  for(const l of levels){
    try{results.push(test(l,solo))}catch(e){failed.push(l.index);console.log('FAIL',solo,l.index,act(s)?.key,s.stage,s.falls,e.message.slice(0,238))}
  }
  console.log({solo,wins:results.length,ticks:results.reduce((n,t)=>n+t[1],0)});
}
assert.deepEqual(failed,[]);
