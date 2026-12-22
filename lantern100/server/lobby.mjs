import {randomBytes,randomInt} from 'node:crypto';
import {exists,level} from '../core/book.mjs';
import {cutoff,nickname,validCode,version} from '../core/rules.mjs';
import {advance,begin,freeze,mode,play,syncPending} from './run.mjs';

const maximum=48;
const token=()=>randomBytes(24).toString('base64url');
const check=(ok,code)=>{if(!ok)throw Error(code)};
const phrase=()=>['灯港','风铃','星图','琴房','沙湾','雨巷'][randomInt(6)]+' · '+randomInt(1000,10000);
function player(msg,i,now){
  const progress=typeof msg.progress==='string'&&exists(msg.progress)?level(msg.progress).index:1;
  return {name:nickname(msg.nick,i),key:token(),accepted:false,last:now,said:[],gone:null,back:false,loaded:false,progress};
}
function retire(r){
  r.players[0].accepted=false;r.players[1]=null;r.pair=null;
}
function disconnectPlayer(r,i,now){
  const p=r.players[i];
  if(!r.locked&&i===1)return retire(r);
  if(p.gone!=null)return;
  p.gone=now;p.loaded=false;freeze(r);
  if(!r.locked){retire(r);return}
  r.recover=true;r.players.forEach(v=>v.back=false);
}
function snapshotOf(r,i,after){
  const base={room:r.code,round:r.round,id:r.id,mode:mode(r),names:r.players.map(p=>p?.name??''),
    paused:r.players.map(p=>!!p?.paused),present:r.players.map(p=>!!p&&p.gone==null)};
  if(!r.locked){
    const common=r.players[1]?Math.min(...r.players.map(p=>p.progress)):null;
    return {...base,accepted:r.players.map(p=>!!p?.accepted),pair:r.pair,common};
  }
  return {...base,s:r.s,ready:r.players.map(v=>v.loaded),back:r.players.map(p=>p.back),votes:r.players.map(p=>p.vote),
    events:r.events,chat:r.chat.filter(m=>m.id>after),ms:r.ms,record:r.record?.state,offer:r.offer,side:r.side,memory:r.memory,
    notes:r.s.won?r.notes:undefined,previous:r.previous?.map(({score,state})=>({round:score.round,id:score.level,state}))};
}
function candidate(r,i,msg){
  if(!r.players[1]||msg.pair!==r.pair||!r.pair)return;
  if(msg.op==='reject')return retire(r);
  if(msg.op==='common'&&!i){
    r.id=level(Math.min(...r.players.map(p=>p.progress))).id;
    r.pair=phrase();r.players.forEach(p=>p.accepted=false);return;
  }
  if(msg.op!=='confirm')return;
  r.players[i].accepted=true;
  if(r.players.every(p=>p.accepted)){
    r.locked=true;r.pair=null;begin(r,r.id,r.clock);
  }
}
export function lobby(store,clock=()=>performance.now()){
  const rooms=new Map(),pending=new Set();
  function close(r){rooms.delete(r.code);try{store.close(r.code)}catch{r.invalid=true}}
  function checkTime(r,t){
    if(!r.locked&&t-r.created>=cutoff.lobby)return close(r);
    if(!r.locked&&r.pair&&t-r.joined>=cutoff.pair)retire(r);
    r.players.forEach((p,i)=>{
      if(p&&p.gone==null&&t-p.last>=cutoff.heartbeat)disconnectPlayer(r,i,t);
    });
    if(r.players.some(p=>p?.gone!=null&&t-p.gone>=cutoff.away))close(r);
  }
  function find({room}){
    check(validCode(room),'badcode');const r=rooms.get(room);check(r,'missing');
    checkTime(r,clock());check(rooms.has(room),'missing');return r;
  }
  function auth(msg){
    const r=find(msg),i=r.players.findIndex(p=>p&&p.key===msg.key);
    check(i>=0,'expired');return {r,i,p:r.players[i]};
  }
  function create(msg,t){
    check(rooms.size<maximum,'busy');check(typeof msg.id==='string'&&exists(msg.id),'level');
    const r={id:level(msg.id).id,round:0,locked:false,players:[player(msg,0,t),null],store,pending,
      code:store.issue(),created:t,clock:t,chat:[],chatId:0,pair:null};
    rooms.set(r.code,r);return {r,i:0};
  }
  function join(msg,t){
    const r=find(msg);check(!r.locked,'full');check(!r.players[1],'pending');
    check(r.players[0].gone==null,'absent');
    r.players[1]=player(msg,1,t);r.pair=phrase();r.joined=t;return {r,i:1};
  }
  function resume(msg,t){
    const {r,i,p}=auth(msg);advance(r,t);
    if(r.locked)disconnectPlayer(r,i,t);
    else if(!i)retire(r);
    else{r.players.forEach(v=>v.accepted=false);r.pair=phrase()}
    Object.assign(p,{key:token(),last:t,gone:null,back:false,loaded:false,seq:0,mark:0});return {r,i};
  }
  function entry(msg){
    check(msg.version===version,'version');const now=clock();
    const handlers={create,join,resume};check(Object.hasOwn(handlers,msg.op),'invalid');
    const {r,i}=handlers[msg.op](msg,now);
    return {id:i,room:r.code,key:r.players[i].key,view:snapshotOf(r,i,0)};
  }
  function input(session,msg){
    const {r,i,p}=auth(session),now=clock();
    advance(r,now);p.last=now;
    if(msg.op==='quit')return r.locked||!i?close(r):retire(r);
    if(['away','back'].includes(msg.op)&&Number.isSafeInteger(msg.mark)){
      if(msg.mark<=(p.mark||0))return;
      p.mark=msg.mark;
    }
    if(msg.op==='away')return disconnectPlayer(r,i,now);
    if(msg.op==='back'){p.gone=null;return}
    if(!r.locked)return candidate(r,i,msg);
    play(r,i,msg);
  }
  function disconnect(session){
    try{const {r,i}=auth(session);const t=clock();advance(r,t);disconnectPlayer(r,i,t)}catch{}
  }
  function tick(){
    const now=clock();syncPending(store,pending,now);
    for(const r of rooms.values()){checkTime(r,now);if(rooms.has(r.code))advance(r,now)}
  }
  function snapshot(session,after=0){const {r,i}=auth(session);return snapshotOf(r,i,after)}
  return {entry,input,snapshot,tick,disconnect,dispose:()=>{for(const r of rooms.values())close(r)}};
}
