import {request} from '../../phone-link.js';
import {version} from '../core/rules.mjs';
import {toast} from './common.js';

export function connect(session,receive,finish){
  const auth={room:session.room,key:session.key};
  let ws=null,live=false,stopped=false,seq=0,queue=[],polling=false,after=0,generation=0;
  let since=performance.now(),lastOut=0,axis='',round=0,stamp=0,retry,ticker,mark=0;
  function handle(view){
    if(view.ended)return end(view.ended);
    if(stopped||view.round<round)return;
    since=performance.now();round=view.round;after=Math.max(after,view.chat?.at(-1)?.id??0);
    if(!document.hidden&&!view.present[session.id])send('back',{mark:++mark});
    receive(view);
  }
  function stop(){
    stopped=true;clearInterval(ticker);clearTimeout(retry);ws?.close();ws=null;
  }
  function end(why){if(stopped)return;stop();finish(why)}
  function handshake(){
    if(stopped||ws||!window.WebSocket)return;
    const url=new URL('/live',location.href);url.protocol=location.protocol==='https:'?'wss:':'ws:';
    try{ws=new WebSocket(url)}catch{return}
    const socket=ws;
    const timeout=setTimeout(()=>{if(!live)socket.close()},2600);
    socket.onopen=()=>{if(!stopped)socket.send(JSON.stringify({op:'attach',version,...auth,hidden:document.hidden}))};
    socket.onmessage=e=>{
      if(stopped||ws!==socket)return;
      if(!live){live=true;generation++;clearTimeout(timeout)}
      handle(JSON.parse(e.data));flush();
    };
    socket.onclose=e=>{
      clearTimeout(timeout);if(stopped||socket!==ws)return;
      live=false;ws=null;
      if([4001,4002,4003].includes(e.code))return end(e.reason);
      if(!document.hidden)send('back');
      retry=setTimeout(handshake,8000);poll();
    };
  }
  function flush(){
    if(!live||!ws||ws.readyState!==1||ws.bufferedAmount>8192)return;
    for(const item of queue)ws.send(JSON.stringify(item));queue=[];
  }
  function send(op,extra={}){
    if(stopped)return;
    const tail=queue.at(-1);
    if(op==='input'&&!extra.act&&tail?.op==='input'&&!tail.act)queue.pop();
    queue.push({op,round,...extra});flush();
    if(queue.length>28)queue=queue.slice(-28);
  }
  async function poll(){
    if(stopped||live||polling)return;
    polling=true;const requestId=generation,inputs=queue.splice(0,12);
    try{
      const view=await request({op:'batch',...auth,inputs,after},2400);
      if(!live&&requestId===generation)handle(view);
    }catch(e){
      if(!stopped&&['expired','missing'].includes(e.message))end(e.message);
    }finally{polling=false}
  }
  function move(x,z,held,act=''){
    const now=performance.now(),id=`${x.toFixed(2)}:${z.toFixed(2)}:${held}`;
    if(!act&&id===axis&&now-lastOut<134)return;
    lastOut=now;axis=id;send('input',{x,z,held,act,seq:++seq});
  }
  function visibility(hidden){
    queue=[];axis='';const op=hidden?'away':'back';send(op,{mark:++mark});
    if(!live&&hidden)fetch('/api',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...auth,op:'batch',inputs:[{op,mark}]})}).catch(()=>{});
    if(!hidden){handshake();poll()}
  }
  function maintain(){
    const now=performance.now();
    if(now-since>3600&&!document.hidden){
      if(now-stamp>4500){stamp=now;toast('正在重新连接')}
      if(live)ws?.close();
    }
    if(!live)return poll();
    if(now-lastOut>905){send('beat');lastOut=now}flush();
  }
  return {send,move,stop,visibility,begin(){handle(session.view);handshake();ticker=setInterval(maintain,64)},
    leave(){stop();request({op:'quit',...auth},2500).catch(()=>{})}};
}
