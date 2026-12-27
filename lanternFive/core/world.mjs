import {space,gap,point} from './path.mjs';
import {advance,belongs,exists,halt,motion,player,siteAt,station} from './motion.mjs';
import {newGift,play} from './gifts.mjs';
import {touch} from './turns.mjs';
import {conversation} from './conversation.mjs';
import {bonding,interrupt,performing,release} from './bond.mjs';
import {correspondence,record,souvenir} from './diary.mjs';

const stepMax=.067,gestureTime=.74;
function spawn(level){return level.spawn.map((_,seat)=>player(level,seat))}
function fresh(levels,online){
  const first=levels[0];
  const states=Object.fromEntries(levels.map(l=>[l.id,l.initial()]));
  return {online,current:first.id,players:spawn(first),states,epoch:1,rev:0,elapsed:0,notes:[],gifts:{},
    serial:0,request:null,notice:{index:0,text:''},thread:[],beacon:null,offer:null,pair:null,firsts:{},
    visited:[first.id],mail:[],capture:null,played:{}};
}
function say(w,text,seat){w.notice={index:w.notice.index+1,text,seat}}
function enter(ctx,id,replay){
  const {w,index}=ctx,level=index.get(id).level;
  release(w);w.capture=null;
  if(replay){
    w.states[id]=level.initial();w.notes=w.notes.filter(note=>note.id!==id);record(w,[id]);
  }
  w.current=id;w.players=spawn(level);w.epoch++;w.rev=0;w.request=null;w.beacon=null;
  if(!w.visited.includes(id))w.visited.push(id);
  for(const p of w.players){
    const fixed=station(w.states[id],p);
    if(fixed)Object.assign(p,point(siteAt(level,fixed).at));
  }
  say(w,'');
}
function travel(ctx,p,cmd){
  const {w,index}=ctx,replay=cmd.type==='replay',id=replay?w.current:cmd.id;
  if(w.request||!index.has(id)||(!replay&&id===w.current))return;
  if(!w.online)return enter(ctx,id,replay);
  w.request={serial:++w.serial,by:p.seat,id,type:cmd.type};
}
function respond(ctx,p,cmd){
  const {w}=ctx,r=w.request;
  if(!r||cmd.serial!==r.serial)return;
  if(cmd.yes===false){w.request=null;say(w,'留在这里。');return}
  if(cmd.yes===true&&p.seat!==r.by)enter(ctx,r.id,r.type==='replay');
}
function inspect({level,s,area},p){
  const t=siteAt(level,p.item,s);
  if(!exists(t,s)||!belongs(t,p)||!area.near(p,t))return;
  return level.inspect(s,t.key,p.seat);
}
function peek(ctx,p,cmd){
  const {w,level}=ctx;
  if(cmd.rev!==w.rev||cmd.key!=null&&cmd.key!==p.item)return;
  const text=inspect(ctx,p)?.clue;
  if(!text)return;
  const note={id:level.id,key:p.item,seat:p.seat,text};
  if(!w.notes.some(n=>n.id===note.id&&n.key===p.item&&n.text===text&&n.seat===p.seat)){
    w.notes.push(note);record(w,[level.id,p.seat,p.item]);
  }
  p.reaction=p.reaction===text?'':text;
}
function remember({w,level,s},p,key){
  if(!level.stamped(s)||w.notes.some(n=>n.id===level.id&&n.text===level.letter))return;
  w.notes.push({id:level.id,key,seat:p.seat,text:level.letter});
  say(w,'一页回信夹进了手账。');
}
function landing(ctx,p){
  const {w,level,s}=ctx;
  if(p.item||p.rest||!level.landing||level.stamped(s))return;
  const part=level.landing(p);
  if(!part)return;
  const result=touch(ctx,p,{...part,rev:w.rev});
  if(!result)return;
  for(const other of w.players)if(other.item===part.key)other.reaction=result.text;
  remember(ctx,p,part.key);
}
function act(ctx,p,cmd){
  const {w,level,s}=ctx;
  const extra=siteAt(level,p.item)?.extra;
  if(cmd.key!==p.item||s.done&&!extra||!inspect(ctx,p))return;
  const result=touch(ctx,p,cmd);
  if(!result)return;
  const {text,paired}=result;
  p.gesture=gestureTime;
  for(const actor of w.players){
    if(actor===p||!paired)actor.reaction=actor===p?text:'';
    const t=siteAt(level,actor.item,s);
    if(t?.stand)Object.assign(actor,point(t.at));
    if(actor.item&&!exists(t,s))actor.item='';
  }
  if(extra){
    if(level.stamped(s))remember(ctx,p,cmd.key);
    else if(w.online)say(w,text,1-p.seat);
  }else if(s.done){
    const first=!w.gifts[level.id];
    if(first)w.gifts[level.id]=newGift(level.id);
    say(w,text);if(first)w.notice.gift=level.id;
  }else if(w.online)say(w,text,1-p.seat);
}
function suspend(w){
  release(w);w.request=null;w.beacon=null;w.capture=null;
  for(const actor of w.players){halt(actor);actor.hop=0}
}
function toy({w,index},p,{id,action}){
  if(index.has(id)&&play(w.gifts[id],p.seat,action))souvenir(w,w.gifts[id],p.seat);
}
const commands={peek,act,visit:travel,replay:travel,respond,toy,...conversation,...bonding,...correspondence};
export function engine(levels){
  const index=new Map(levels.map(level=>[level.id,{level,area:space(level)}]));
  const context=w=>({w,index,...index.get(w.current),s:w.states[w.current]});
  const create=(online=false)=>fresh(levels,online);
  function input(w,seat,cmd){
    if(![0,1].includes(seat)||!cmd||cmd.epoch!==w.epoch||typeof cmd.type!=='string')return;
    interrupt(w,seat,cmd);
    const handler=Object.hasOwn(commands,cmd.type)?commands[cmd.type]:motion;
    handler(context(w),w.players[seat],cmd);
  }
  function tick(w,dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    const delta=Math.min(stepMax,dt),ctx=context(w);w.elapsed+=delta;
    if(w.beacon&&w.beacon.until<=w.elapsed)w.beacon=null;
    if(performing(ctx,delta))return;
    for(const actor of w.players){
      const touchingDown=actor.hop>0&&actor.hop<=delta;
      advance(ctx,actor,delta);
      if(touchingDown)landing(ctx,actor);
    }
  }
  function closest(w,p){
    const {area,level,s}=context(w);
    const fixed=station(s,p);
    if(fixed)return siteAt(level,fixed);
    const targets=level.sites.map(t=>siteAt(level,t.key,s)).filter(t=>exists(t,s)&&belongs(t,p)&&area.near(p,t));
    const dist=t=>gap(p,point(t.at));
    return targets.sort((a,b)=>dist(a)-dist(b))[0];
  }
  return {create,input,tick,suspend,closest};
}
