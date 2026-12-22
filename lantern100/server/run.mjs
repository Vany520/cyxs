import {step,operate,makeGame,still,FPS} from '../core/game.mjs';
import {level,exists} from '../core/book.mjs';
import {clamp} from '../../physics.mjs';
import {clean,meaningful,cutoff,version} from '../core/rules.mjs';
import {sideAction,fresh,note} from '../core/memory.mjs';

const frameMs=1000/FPS;
const maxRetries=3,retryInterval=1250;
export function mode(r){
  if(!r.locked)return r.players[1]?'pair':'waiting';
  if(r.players.some(p=>p.gone!=null)||r.recover)return 'away';
  if(r.s.won)return 'won';
  if(!r.players.every(p=>p.loaded))return 'load';
  if(r.players.some(p=>p.paused))return 'pause';
  if(r.side)return 'side';
  return 'play';
}
export function freeze(r){
  for(const [i,p] of r.players.entries()){
    if(!p)continue;
    p.axis=still();p.moved=0;
    if(r.s)Object.assign(r.s.cats[i],{walk:null,buf:0,queue:false});
  }
}
export function begin(r,id,now){
  if(r.record?.state==='pending')r.previous=[...(r.previous||[]),r.record].slice(-8);
  Object.assign(r,{s:makeGame(id),id,round:r.round+1,clock:now,lag:0,elapsed:0,ms:null,
    events:[],eid:0,...fresh(),record:null});
  r.players.forEach(p=>Object.assign(p,{loaded:false,paused:false,vote:'',seq:0}));freeze(r);
}
export function signal(r,key,i){
  r.events.push([++r.eid,key,i]);if(r.events.length>18)r.events.shift();
}
function write(store,result,now){
  if(result.due>now)return;
  try{store.best(result.score);result.state='saved'}catch{
    if(++result.tries>maxRetries)result.state='failed';else result.due=now+retryInterval*result.tries;
  }
}
export function syncPending(store,pending,now){
  for(const result of pending){
    write(store,result,now);
    if(result.state!=='pending')pending.delete(result);
  }
}
function settle(r,now){
  const score={version,room:r.code,level:r.s.id,round:r.round,ms:r.ms,names:r.players.map(p=>p.name)};
  r.record={state:'pending',tries:0,due:now,score};write(r.store,r.record,now);
  if(r.record.state==='pending')r.pending.add(r.record);
}
export function advance(r,now){
  const delta=Math.max(0,now-r.clock);r.clock=now;
  if(mode(r)!=='play')return;
  const input=r.players.map(p=>now-p.moved<cutoff.axis?p.axis:still());
  const emit=(e,i)=>signal(r,e,i);
  // 只在主线运行时累计墙钟；模拟的积压有上限，避免卡帧后跳过一大段路。
  if(r.ms==null)r.elapsed+=delta;
  r.lag+=Math.min(200,delta);
  while(r.lag>=frameMs&&!r.s.won){
    step(r.s,input,emit);r.lag-=frameMs;
    if(r.ms==null&&(r.s.won||r.s.finishAt!=null))r.ms=Math.max(1,Math.round(r.elapsed-r.lag));
  }
  if(r.s.won)settle(r,now);
}
function axis(v){return Number.isFinite(v)?clamp(v,-1,1):0}
function move(r,i,msg){
  const p=r.players[i];
  if(!Number.isSafeInteger(msg.seq)||msg.seq<=p.seq||mode(r)!=='play')return;
  p.seq=msg.seq;p.moved=r.clock;
  p.axis={x:axis(msg.x),z:axis(msg.z),held:msg.held===true};
  if(msg.act)operate(r.s,i,msg.act,(k,n)=>signal(r,k,n));
}
function chat(r,i,{text}){
  if(typeof text!=='string'||text.length>160)return;
  text=clean(text);if(!meaningful(text))return;
  const p=r.players[i];p.said=p.said.filter(t=>r.clock-t<5000);
  if(p.said.length>=5)return;
  p.said.push(r.clock);r.chat.push({id:++r.chatId,from:i,text});
  if(r.chat.length>40)r.chat.shift();
}
function vote(r,i,op){
  if(!r.s.won)return;
  const n=level(r.id).index+(op==='next'?1:0);if(!exists(n))return;
  r.players[i].vote=op;
  if(r.players.every(p=>p.vote===op))begin(r,level(n).id,r.clock);
}
export function play(r,i,msg){
  const {op}=msg,p=r.players[i];
  if(msg.round!==r.round||p.gone!=null)return;
  if(op==='loaded'){p.loaded=true;return}
  if(op==='continue'&&r.recover){
    if(r.players.some(v=>v.gone!=null||!v.loaded))return;
    p.back=true;if(r.players.every(v=>v.back))r.recover=false;return;
  }
  if(r.recover)return;
  if(op==='note')return note(r,i,msg.text);
  if(op==='chat')return chat(r,i,msg);
  if(op==='input')return move(r,i,msg);
  if(op==='next'||op==='again')return vote(r,i,op);
  if(op==='pause'&&!r.s.won){p.paused=msg.value===true;freeze(r);return}
  if(!['play','side'].includes(mode(r)))return;
  if(sideAction(r,i,msg)){
    freeze(r);if(r.memory)signal(r,'memory',i);
  }
}
