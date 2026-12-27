import {game,byId,levels} from './session.mjs';
import {belongs,exists,player,siteAt,station} from './motion.mjs';
import {point} from './path.mjs';
import {line} from './conversation.mjs';
import {gestures} from './bond.mjs';
import {letterLength,mailLimit,maxSteps,record,trace} from './diary.mjs';
import {newGift,play} from './gifts.mjs';

const version=1,maxSeconds=315360000;
export const maxTripBytes=192*1024;
const validSeat=n=>n===0||n===1;
const time=(t,end=maxSeconds)=>Number.isInteger(t)&&t>=0&&t<=end;
function check(ok){if(!ok)throw new Error('这份旅程记录不完整，已保留当前进度。')}

export function saveTrip(w,seat){
  const steps=trace(w),{online,current,visited,firsts,mail}=w;
  const data={version,online,seat,current,visited,firsts,mail,steps,played:w.played,elapsed:Math.floor(w.elapsed)};
  const text=JSON.stringify(data);
  if(steps.length>maxSteps||new TextEncoder().encode(text).length>maxTripBytes)throw new Error('这段旅程太长了，无法存档。');
  return JSON.parse(text);
}
function remember(w,note){
  const {id,key,seat,text}=note;
  if(!w.notes.some(n=>n.id===id&&n.key===key&&n.seat===seat&&n.text===text))w.notes.push(note);
}
function replay(w,level,[id,seat,key,action]){
  const s=w.states[id],site=siteAt(level,key,s),fixed=station(s,{seat});
  check((!fixed||fixed===key)&&exists(site,s)&&belongs(site,{seat}));
  const page=level.inspect(s,key,seat);
  if(action===undefined){
    check(page.clue);remember(w,{id,seat,key,text:page.clue});return;
  }
  check((!s.done||site.extra)&&page.choices.some(([name])=>name===action));
  level.apply(s,{seat,key,action});
  if(s.done&&!w.gifts[id])w.gifts[id]=newGift(id);
  if(site.extra&&level.stamped(s)&&!w.notes.some(n=>n.id===id&&n.text===level.letter)){
    remember(w,{id,key,seat,text:level.letter});
  }
}
// 仅回放白名单事件。状态、物证文字和纪念物均由当前版本的关卡重新生成。
function restoreStep(w,event){
  check(Array.isArray(event)&&[1,3,4].includes(event.length));
  const [id,seat,key,action]=event,level=byId(id);
  check(level&&w.visited.includes(id));
  if(event.length===1){
    w.states[id]=level.initial();w.notes=w.notes.filter(n=>n.id!==id);
  }else{
    check(validSeat(seat)&&typeof key==='string'&&(action==null||typeof action==='string'));
    if(key==='@')check(play(w.gifts[id],seat,action??undefined));
    else replay(w,level,event);
  }
  record(w,event.slice());
}
function memories(w,{firsts,mail,played={}}){
  for(const [id,{at,rounds}] of Object.entries(played)){
    check(String(+id)===id&&w.visited.includes(+id)&&time(at,w.elapsed)&&time(rounds)&&rounds>0);
    w.played[id]={at,rounds};
  }
  check(firsts&&typeof firsts==='object'&&!Array.isArray(firsts));
  for(const [key,{id,by,at}] of Object.entries(firsts)){
    check(Object.hasOwn(gestures,key)&&w.visited.includes(id)&&validSeat(by)&&time(at,w.elapsed));
    w.firsts[key]={id,by,at};
  }
  check(Array.isArray(mail)&&mail.length<=mailLimit);
  for(const {id,seat,at,text,opened,seq} of mail){
    check(validSeat(seat)&&time(at,w.elapsed)&&w.visited.includes(id)&&typeof opened==='boolean');
    check(Number.isSafeInteger(seq)&&seq>(w.mail.at(-1)?.seq||0)&&text&&line(text,letterLength)===text);
    w.mail.push({id,seat,at,seq,text,opened});
  }
}
function position(w,level){
  w.players=[0,1].map(seat=>{
    const p=player(level,seat),key=station(w.states[level.id],p);
    if(key)Object.assign(p,point(siteAt(level,key).at));
    return p;
  });
}
export function readTrip(data,online){
  check(data?.version===version&&data.online===online&&typeof online==='boolean');
  const {seat,current,visited,steps,elapsed}=data;
  check(validSeat(seat)&&time(elapsed)&&Array.isArray(visited)&&visited.length<=levels.length);
  check(visited[0]===1&&visited.includes(current)&&visited.every(byId)&&visited.length===new Set(visited).size);
  check(Array.isArray(steps)&&steps.length<=maxSteps);
  const w=game.create(online);Object.assign(w,{current,elapsed,visited:[...visited]});
  for(const event of steps)restoreStep(w,event);
  check(!w.gifts[1]?.hands.includes('folded'));
  memories(w,data);position(w,byId(current));
  return {world:w,seat};
}
