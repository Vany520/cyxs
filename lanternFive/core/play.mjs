import {outings} from './outings.mjs';

const secrets=new WeakMap();
const goals={duel:3,hide:2,catch:2,build:4,echo:3,style:4,ride:6,balance:4,race:4,aim:3};
const arc=[0,1,2,1],positions=['左','中','右'],pulse=.78;
const points=[0,1,2],flying=[2.48,1.85],cueTime=.58;
const swap=g=>{g.turn=1-g.turn};
export function startPlay(w){
  const p=w.pair,{id,type}=outings[w.current];
  p.play={id,type,phase:'ready',score:0,goal:goals[type],turn:p.by,step:0,last:null,start:w.elapsed,done:false,
    target:id%3,pattern:[],index:0,tilt:0,style:[],excluded:[],wins:[0,0],again:[]};
}
export function lane(g,time){return arc[Math.floor(Math.max(0,time-g.start)/pulse)%arc.length]}
export function echoLight(g,time){
  if(g.phase!=='copy'||!g.listen)return -1;
  const age=(time-g.listen)/cueTime;
  return age>=0&&age%1<.73?g.pattern[Math.floor(age)]??-1:-1;
}
export function flight(g,time){return (time-g.thrown)/flying[g.speed]}
export function tickPlay(g,time){
  if(g.phase!=='flight'||flight(g,time)<=1.14)return;
  g.last={at:time,seat:g.turn,slot:-1,text:'没接住，再来！'};
  g.step++;g.phase='ready';
}
export function choices(g){
  if(g.done)return [];
  const words=outings[g.id].words,[a,b]=words;
  switch(g.type){
    case 'duel':return g.phase==='ready'?['投向左边','投向右边']:['往左躲','往右躲'];
    case 'hide':return positions.map((name,i)=>g.excluded.includes(i)?'':`${g.phase==='ready'?'藏':'找'}${name}${a}`);
    case 'race':return positions.map(p=>`${p}道`);
    case 'catch':return g.phase==='ready'?[`轻${a}`,`快${a}`]:[b];
    case 'aim':return [a];
    case 'balance':return [`一份${a}`,`两份${a}`];
    case 'echo':return g.phase==='ready'?words:[...words,'重听'];
    case 'style':return g.score<2?words.slice(0,2):words.slice(2);
    default:return [a,b];
  }
}
function conceal(g,slot,time){
  const hide=g.type==='hide';
  if(g.phase==='ready'){
    secrets.set(g,slot);g.phase='guess';swap(g);g.last.slot=-1;
    return hide?'藏好了':'出手了';
  }
  const answer=secrets.get(g),hit=answer===slot;
  if(hide&&!hit){g.excluded.push(slot);return '扑了个空'}
  secrets.delete(g);g.phase='ready';g.excluded=[];g.score++;
  Object.assign(g.last,{answer,hit,at:time});
  if(hide)return '找到你了！';
  g.wins[hit?1-g.turn:g.turn]++;
  return hit?'正中！':'躲过去啦';
}
function toss(g,slot,t){
  if(g.phase==='ready'){
    g.phase='flight';g.thrown=t;g.speed=slot;swap(g);return '';
  }
  const ok=flight(g,t)>=.42;
  if(ok)g.score++;
  g.phase='ready';g.last.hit=ok;
  return ok?'接住了！':'早了一点';
}
function echo(g,slot,t){
  if(g.phase==='ready'){
    g.pattern.push(slot);
    if(g.pattern.length===3){g.phase='copy';swap(g);g.listen=t+.45}
    return g.phase==='copy'?'轮到你了':'';
  }
  if(slot===3){g.listen=t+.18;g.index=g.score=0;return '再听一遍'}
  if(g.pattern[g.index]!==slot){g.listen=t+.52;g.index=g.score=0;return '再听听看'}
  g.score=++g.index;return '';
}
function balance(g,slot){
  g.style=g.style.filter(v=>v.seat!==g.turn);g.style.push({seat:g.turn,slot});
  g.tilt+=(g.turn?-1:1)*(slot+1);swap(g);
  if(Math.abs(g.tilt)>2){g.tilt=0;g.score=0;g.style=[];return '翻倒了！'}
  g.score=Math.min(g.score+1,g.tilt?g.goal-1:g.goal);
  return g.tilt?'':'稳住了';
}
function target(g,slot,t){
  const current=g.type==='aim'?lane(g,t):slot;
  const hit=current===g.target;g.last.hit=hit;g.last.slot=current;
  if(hit){g.score++;g.target=(g.target+1+(g.score%2))%points.length}
  swap(g);return hit?'正好！':g.type==='race'?'碰到路障了':'错过了';
}
function shape(g,slot){
  g.last.before=g.score;
  g.style.push({seat:g.turn,slot});swap(g);
  g.score=Math.min(g.goal,g.score+1+(g.type==='ride'?slot:0));return '';
}
const rules={duel:conceal,hide:conceal,catch:toss,echo,balance,race:target,aim:target,style:shape,ride:shape,build:shape};
function reward(w,g){
  g.done=true;
  const stamp=w.played[w.current]??={at:Math.floor(w.elapsed),rounds:0};stamp.rounds++;
}
function choose({w},p,cmd){
  const pair=w.pair,g=pair?.play;
  if(!g||g.done||cmd.serial!==pair.serial||cmd.step!==g.step)return;
  if(w.online&&p.seat!==g.turn||!Number.isInteger(cmd.slot)||!choices(g)[cmd.slot])return;
  const {slot}=cmd;
  g.last={slot,seat:g.turn,at:w.elapsed};
  g.last.text=rules[g.type](g,slot,w.elapsed);g.step++;
  if(g.score>=g.goal)reward(w,g);
}
function again({w},p,cmd){
  const pair=w.pair,g=pair?.play;
  if(!g?.done||cmd.serial!==pair.serial||g.again.includes(p.seat))return;
  g.again.push(p.seat);
  if(!w.online||g.again.length===2){pair.by=1-pair.by;pair.serial=++w.serial;startPlay(w)}
}
export const playMoves={choose,again};
