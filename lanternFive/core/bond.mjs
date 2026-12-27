import {halt,station} from './motion.mjs';
import {linkedStep,poseTogether,rendezvous} from './formation.mjs';
import {playMoves,startPlay,tickPlay} from './play.mjs';

const action=(title,icon,{space,time=0,mobile=false})=>({title,icon,space,time,mobile});
export const gestures={
  hand:action('牵手','handshake',{space:1.25,mobile:true}),
  hug:action('抱抱','heart',{space:.51,time:4.6}),
  pat:action('摸摸头','hand',{space:.756,time:3.9}),
  five:action('击掌','sparkles',{space:.91,time:3.1}),
  back:action('背起来','footprints',{space:.50,mobile:true}),
  cradle:action('公主抱','hand-heart',{space:.48,mobile:true}),
  lift:action('拉一把','hand-helping',{space:.89,time:3.9}),
  dance:action('跳支舞','music-2',{space:1.12,time:7.5}),
  lean:action('靠着坐','armchair',{space:.94}),
  tickle:action('挠痒痒','laugh',{space:.91,time:4.3})
};
const offerTime=18;
const actions=new Set(['home','go','point','rest','jump','wave','close','stop','visit','replay']);
export function release(w){
  if(w.pair)for(const p of w.players)halt(p);
  w.offer=null;w.pair=null;
}
function alert(w,text,seat){w.notice={index:w.notice.index+1,text,seat}}
function unavailable({s,w}){
  return w.request||w.pair||s.pig==='held'||w.players.some(p=>station(s,p)||p.hop>0);
}
function begin(ctx,offer){
  const {w}=ctx,{action,by,serial}=offer;
  w.offer=null;
  if(unavailable(ctx))return alert(w,'先站稳，再一起玩吧。');
  const meet=rendezvous(ctx,offer,action==='play'?2.72:gestures[action].space);
  if(!meet)return alert(w,'这里挤不下两个人，换个地方吧。');
  for(const [i,p] of meet.actors.entries()){
    halt(p);Object.assign(p,{path:meet.paths[i],item:'',reaction:'',gesture:0,rest:false});
  }
  w.pair={by,action,serial,phase:'meeting',dir:meet.dir};
}
function invite(ctx,p,{action}){
  const {w}=ctx;
  if(w.offer||w.pair||w.request||typeof action!=='string')return;
  if(action!=='play'&&!Object.hasOwn(gestures,action))return;
  if(unavailable(ctx))return alert(w,'等两个人都腾出手吧。',p.seat);
  const offer={action,by:p.seat,serial:++w.serial,until:w.elapsed+offerTime};
  if(w.online)w.offer=offer;else begin(ctx,offer);
}
function answer(ctx,p,{yes,serial}){
  const {w}=ctx,offer=w.offer;
  if(!offer||offer.serial!==serial)return;
  if(yes===false){
    w.offer=null;alert(w,p.seat===offer.by?'邀请已收回。':'这次先不了。',1-p.seat);
  }else if(yes===true&&p.seat!==offer.by)begin(ctx,offer);
}
function end({w},p,cmd){if(w.pair&&cmd.serial===w.pair.serial)release(w)}
export const bonding={invite,answer,release:end,...playMoves};
export function interrupt(w,seat,cmd){
  if(!w.offer&&!w.pair)return;
  if(cmd.type==='move'&&!cmd.x&&!cmd.z)return;
  if(!actions.has(cmd.type)&&cmd.type!=='move')return;
  const pair=w.pair;
  if(!pair&&['move','point','stop','wave'].includes(cmd.type))return;
  if(pair?.phase==='active'&&gestures[pair.action]?.mobile&&pair.by===seat&&['point','move','stop'].includes(cmd.type))return;
  release(w);
}
export function performing(ctx,dt){
  const {w}=ctx,pair=w.pair;
  if(w.offer&&w.elapsed>=w.offer.until){alert(w,'邀请已过期。',w.offer.by);w.offer=null}
  if(!pair)return false;
  if(pair.phase==='meeting'){
    if(w.players.some(p=>p.path.length))return false;
    pair.phase='active';pair.start=w.elapsed;poseTogether(w);
    if(pair.action==='play')startPlay(w);
    else w.firsts[pair.action]??={id:w.current,by:pair.by,at:Math.floor(w.elapsed)};
  }
  if(pair.play){tickPlay(pair.play,w.elapsed);return true}
  const {time,mobile}=gestures[pair.action];
  if(time&&pair.start+time<=w.elapsed)release(w);
  else if(mobile)linkedStep(ctx,dt);
  return true;
}
