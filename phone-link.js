export async function request(data,timeout=6000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
 try{const response=await fetch('/api',{method:'POST',cache:'no-store',signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const body=await response.json();if(body.error)throw Error(body.error);return body}finally{clearTimeout(timer)}
}
export function live(session,receive,notify,finish){
 const credentials={room:session.room,key:session.key};let stopped=false,ws,usingSocket=false,polling=false,retry=0,pending=[],last=performance.now(),lastOut=0,lastAxis='',seq=0,stamp=0,chatAfter=0;
 function stop(){stopped=true;clearInterval(ticker);clearTimeout(retry);ws?.close()}
 function handle(data){if(stopped||!data?.s)return;last=performance.now();if(data.round*1e9+data.s.t<stamp)return;stamp=data.round*1e9+data.s.t;chatAfter=Math.max(chatAfter,data.chat?.at(-1)?.id||0);notify(usingSocket?'live':'poll');receive(data)}
 function connect(){if(stopped||ws||!window.WebSocket)return;const url=new URL('/live',location.href);url.protocol=location.protocol==='https:'?'wss:':'ws:';let sock;try{sock=new WebSocket(url)}catch{return}ws=sock;
  const dead=setTimeout(()=>{if(!usingSocket)sock.close()},2200);
  sock.onopen=()=>{if(!stopped)sock.send(JSON.stringify({op:'attach',...credentials}))};
  sock.onmessage=e=>{if(ws!==sock||stopped)return;clearTimeout(dead);const packet=JSON.parse(e.data);usingSocket=true;handle(packet);flush()};
  sock.onclose=e=>{clearTimeout(dead);if(stopped||ws!==sock)return;ws=null;usingSocket=false;
   if([4001,4002,4003].includes(e.code)){stop();finish(e.reason);return}retry=setTimeout(connect,9000);poll()};
 }
 function flush(){if(!usingSocket||stopped||ws?.readyState!==1||ws.bufferedAmount>8192)return;for(const m of pending)ws.send(JSON.stringify(m));pending=[]}
 async function poll(){if(stopped||usingSocket||polling)return;polling=true;let n=0,chars=0;
  for(const event of pending){chars+=JSON.stringify(event).length+1;if(chars>1800)break;n++}
  const inputs=pending.splice(0,n);
  try{const d=await request({op:'batch',...credentials,inputs,chatAfter},2400);if(!usingSocket)handle(d)}catch(e){if(!stopped&&['expired','missing'].includes(e.message)){stop();finish('expired')}}finally{polling=false}
 }
 function send(op,params={}){if(stopped)return;const msg={op,...params};const tail=pending.at(-1);if(op==='input'&&!params.act&&tail?.op==='input'&&!tail.act)pending.pop();pending.push(msg);if(pending.length>12)pending.shift();flush()}
 function move(x,z,held,act=''){const now=performance.now(),enc=`${x.toFixed(2)}:${z.toFixed(2)}:${held}`;if(!act&&enc===lastAxis&&now-lastOut<140)return;lastAxis=enc;lastOut=now;send('input',{seq:++seq,x,z,held,act});return seq}
 const ticker=setInterval(()=>{if(stopped)return;if(performance.now()-last>2300){notify('lost');if(usingSocket)ws?.close()}if(usingSocket){if(performance.now()-lastOut>700){send('beat');lastOut=performance.now()}flush()}else poll()},40);
 function visibility(hidden){if(stopped)return;pending=[];lastAxis='';const op=hidden?'away':'back',mark=Date.now();send(op,{mark});if(!usingSocket)fetch('/api',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({op,mark,...credentials})}).catch(()=>{});if(!hidden){if(!ws)connect();poll()}}
 connect();return {move,send,stop,visibility,leave(){stop();return request({op:'quit',...credentials},2300).catch(()=>{})}};
}
