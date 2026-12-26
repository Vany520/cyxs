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
export function connect({code,onUpdate,onError}){
  const state={code,seat:null,status:'connecting',world:null};
  let done=false,socket,token,timer,deadline=0;
  function update(status){
    state.status=status;
    if(status!=='playing')flow.cancel();
    onUpdate(state);
  }
  function finish(reason){
    if(done)return;
    done=true;clearTimeout(timer);socket?.close(normal);
    if(reason)onError(reason);
    update('closed');
  }
  function disconnect(event){
    if(done)return;
    if(event.code===normal)return finish();
    if(event.code===oversize)return finish('指令过大');
    const busy=token&&event.reason==='原席位不可用';
    if(event.code===rejected&&!busy)return finish(event.reason);
    if(!token)return finish('无法连接本机房间');
    deadline||=Date.now()+expiryMs;
    if(Date.now()>=deadline)return finish('同行者重连超时');
    timer=setTimeout(open,retryMs);update('reconnecting');
  }
  function receive({data}){
    if(done)return;
    const packet=JSON.parse(data);
    if(packet.token){
      token=packet.token;state.code=packet.code;state.seat=packet.seat;deadline=0;return;
    }
    if(packet.world.epoch!==state.world?.epoch)flow.cancel();
    state.world=packet.world;update(packet.status);
  }
  function open(){
    if(done)return;
    socket=new WebSocket(endpoint());socket.onerror=()=>{};
    socket.onopen=()=>{if(!done)socket.send(JSON.stringify({code:state.code,token}))};
    socket.onmessage=receive;socket.onclose=disconnect;
  }
  const flow=steering(command=>{
    if(done||state.status!=='playing'||socket.readyState!==WebSocket.OPEN)return;
    if(socket.bufferedAmount<=bufferLimit)socket.send(JSON.stringify({command}));
  });
  open();return {send:flow.send,close:()=>finish()};
}
