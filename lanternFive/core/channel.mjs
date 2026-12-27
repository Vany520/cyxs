import {connect} from './socket.mjs';
import {game} from './session.mjs';
import {saveTrip,readTrip} from './checkpoint.mjs';
import {ticket} from './rejoin.mjs';

export function channel(session,change,onWarning){
  let solo,room,voice,issue='';
  function send(command){
    const {world:w,seat,mode}=session;
    const cmd={epoch:w.epoch,rev:w.rev,...command};
    if(mode==='solo')game.input(w,seat,cmd);
    else if(mode==='playing')room.send(cmd);
  }
  function sync({world,seat,status,code}){
    if(status==='closed'){
      if(!solo)return;
      Object.assign(session,solo);solo=null;room=null;
      change(issue);issue='';return;
    }
    const different=session.mode!==status;
    Object.assign(session,{mode:status,code,seat:seat??session.seat});
    if(world)session.world=world;
    if(different)change('');
  }
  function enter(code,trip,settings={}){
    if(session.mode!=='solo'||location.protocol==='file:')return;
    game.suspend(session.world);solo={...session};session.mode='connecting';session.photos=settings.photos||[];change('');
    room=connect({code,trip,token:settings.token,onUpdate:sync,onWarning,onVoice:voice,onError:line=>{issue=line}});
  }
  async function snapshot(){
    if(session.mode==='solo')return saveTrip(session.world,session.seat);
    if(session.mode==='playing')return room.snapshot();
    throw Error('等待重新连接');
  }
  function restore(trip,photos=[]){
    if(session.mode!=='solo')return;
    const saved=readTrip(trip,trip.online);
    if(trip.online)return enter('',trip,{photos});
    saved.world.epoch=session.world.epoch+1;
    Object.assign(session,saved,{photos});change('回到上次的旅程。');
  }
  function resumeRoom(){const prior=ticket();if(prior)enter(prior.code,undefined,{token:prior.token})}
  return {send,enter,snapshot,restore,resumeRoom,listen:fn=>{voice=fn},signal:msg=>room?.signal(msg),leave:()=>room?.close()};
}
