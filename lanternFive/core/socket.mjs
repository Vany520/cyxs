import {receive as mergeWorld} from '../link/wire.mjs';
import {onRefresh} from './rejoin.mjs';

const retryMs=500,expiryMs=30000,bufferLimit=65536;
const normal=1000,oversize=1009,rejected=4000,moveInterval=1000/30;

function steering(write){
  let last=-Infinity,queue=null,timer;
  function cancel(){clearTimeout(timer);queue=null}
  function flush(){
    if(!queue)return;
    last=Date.now();write(queue);queue=null;
  }
  function send(cmd){
    const motion=cmd.type==='move';
    if(!motion||(!cmd.x&&!cmd.z)){
      if(motion||['stop','go','close','home','rest','point','visit','replay'].includes(cmd.type))cancel();
      write(cmd);return;
    }
    const wait=last+moveInterval-Date.now();
    const idle=!queue;queue=cmd;
    if(wait<=0){clearTimeout(timer);flush()}
    else if(idle)timer=setTimeout(flush,Math.ceil(wait));
  }
  return {send,cancel};
}
function endpoint(){
  const url=new URL('/coop',location.href);
  url.protocol=url.protocol==='https:'?'wss:':'ws:';
  return url.href;
}
function requests(write){
  const timeout=5200;
  let pending;
  function settle({trip,saveError='连接中断，存档未更新。'}={}){
    if(!pending)return;
    clearTimeout(pending.timer);
    if(trip)pending.resolve(trip);else pending.reject(Error(saveError));
    pending=null;
  }
  function snapshot(){
    if(pending)return Promise.reject(Error('正在保存…'));
    return new Promise((resolve,reject)=>{
      pending={resolve,reject,timer:setTimeout(settle,timeout)};
      write({save:true});
    });
  }
  return {settle,snapshot};
}
export function connect({code,token,trip,onUpdate,onError,onWarning,onVoice}){
  const state={code,seat:null,status:'connecting',world:null};
  let done=false,socket,timer,deadline=0;
  const saves=requests(packet=>socket.send(JSON.stringify(packet)));
  const forget=onRefresh(()=>({code:state.code,token}));
  function update(status){
    state.status=status;
    if(status!=='playing'){flow.cancel();saves.settle()}
    onUpdate(state);
  }
  function finish(reason){
    if(done)return;
    done=true;forget();clearTimeout(timer);socket?.close(normal);
    if(reason)onError(reason);
    update('closed');
  }
  function disconnect(event){
    if(done)return;
    if(event.code===normal)return finish();
    if(event.code===oversize)return finish('指令过大');
    const busy=token&&event.reason==='原席位不可用';
    if(event.code===rejected&&!busy)return finish(event.reason);
    if(!token)return finish('无法连接同行房间');
    deadline||=Date.now()+expiryMs;
    if(Date.now()>=deadline)return finish('同行者重连超时');
    timer=setTimeout(open,retryMs);update('reconnecting');
  }
  function receive({data}){
    if(done)return;
    const packet=JSON.parse(data);
    if(packet.token){
      token=packet.token;trip=undefined;state.code=packet.code;state.seat=packet.seat;deadline=0;return;
    }
    if(packet.trip||packet.saveError)return saves.settle(packet);
    if(packet.voice)return onVoice?.(packet.voice);
    if(packet.warning)return onWarning?.(packet.warning);
    const next=mergeWorld(state.world,packet);
    if(next.epoch!==state.world?.epoch)flow.cancel();
    state.world=next;update(packet.status);
  }
  function open(){
    if(done)return;
    socket=new WebSocket(endpoint());socket.onerror=()=>{};
    socket.onopen=()=>{if(!done)socket.send(JSON.stringify({code:state.code,token,trip}))};
    socket.onmessage=receive;socket.onclose=disconnect;
  }
  const flow=steering(command=>{
    if(done||state.status!=='playing'||socket.readyState!==WebSocket.OPEN)return;
    if(socket.bufferedAmount<=bufferLimit)socket.send(JSON.stringify({command}));
  });
  function signal(voice){
    if(!done&&state.status==='playing'&&socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({voice}));
  }
  open();return {send:flow.send,signal,snapshot:saves.snapshot,close:()=>finish()};
}
