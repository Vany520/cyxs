import {connect} from './socket.mjs';
import {game} from './session.mjs';

export function channel(session,change){
  let solo,room,issue='';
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
  function enter(code){
    if(session.mode!=='solo'||location.protocol==='file:')return;
    game.suspend(session.world);solo={...session};session.mode='connecting';change('');
    room=connect({code,onUpdate:sync,onError:line=>{issue=line}});
  }
  return {send,enter,leave:()=>room?.close()};
}
