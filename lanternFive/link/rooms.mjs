import {randomBytes,randomInt} from 'node:crypto';
import {WebSocket,WebSocketServer} from 'ws';
import {access} from './network.mjs';
import {publisher} from './wire.mjs';
import {maxTripBytes,readTrip,saveTrip} from '../core/checkpoint.mjs';
import {intercom} from './intercom.mjs';

const second=1000,hz=30,skip=2,maxRooms=8,maxSockets=24,tokenBytes=24;
const resumeMs=30*second,waitMs=600*second,helloMs=5*second,pingMs=5*second;
const maxBuffer=256*1024,maxPacket=2048,normal=1000,refused=4000,tooLarge=1009;
const maxEntry=maxTripBytes+1024,maxSignal=12288;
const messages=new Set(['chat','quick','emote','share','mark','seen','letter']);
class EntryError extends Error{}

function limited(capacity,period=second){
  let left=capacity,time=Date.now();
  return ()=>{
    const now=Date.now();left=Math.min(capacity,left+capacity*(now-time)/period);time=now;
    if(left<1)return true;
    left--;return false;
  };
}
function create({rooms,simulator},trip){
  if(rooms.size>=maxRooms)throw new EntryError('房间已满，稍后再试');
  let code;
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code));
  const saved=trip===undefined?null:readTrip(trip,true);
  const room={code,world:saved?.world??simulator.create(),host:saved?.seat??0,seats:[],created:Date.now(),frame:0,pack:publisher()};
  room.voice=intercom((id,voice)=>send(room.seats.find(s=>s.id===id)?.ws,JSON.stringify({voice})));
  rooms.set(code,room);return room;
}
function status(room){
  if(room.seats.some(s=>!s.ws))return 'reconnecting';
  return room.seats.length===2?'playing':'waiting';
}
function send(ws,body){
  if(ws?.readyState!==WebSocket.OPEN)return;
  if(ws.bufferedAmount>maxBuffer)ws.terminate();else ws.send(body);
}
function broadcast(room,full=false){
  const body=JSON.stringify({status:status(room),...room.pack(room.world,full)});
  for(const seat of room.seats)send(seat.ws,body);
}
function finish({rooms},room,reason){
  if(!rooms.delete(room.code))return;
  for(const seat of room.seats){seat.ws?.close(reason?refused:normal,reason);seat.ws=null}
}
function reserve(room,token){
  if(token!==undefined){
    const seat=room.seats.find(s=>s.token===token);
    if(!seat||seat.ws)throw new EntryError('原席位不可用');
    return seat;
  }
  if(room.seats.length===2)throw new EntryError('房间已满');
  if(status(room)==='reconnecting')throw new EntryError('房主正在重连');
  const id=room.seats.length?1-room.host:room.host;
  const seat={id,token:randomBytes(tokenBytes).toString('hex'),chatLimit:limited(10,4*second),
    saveLimit:limited(2,4*second),callLimit:limited(3,15*second)};
  room.seats.push(seat);return seat;
}
function enter(ctx,ws,{code,token,trip}){
  const room=code===''&&token===undefined?create(ctx,trip):ctx.rooms.get(code);
  if(!room)throw new EntryError('房间不存在或已失效');
  const seat=reserve(room,token);seat.ws=ws;
  send(ws,JSON.stringify({code:room.code,token:seat.token,seat:seat.id}));
  broadcast(room,true);return {seat,room};
}
function disconnect(ctx,session,code){
  if(!session?.seat.ws)return;
  const {room,seat}=session;
  if(code===normal)return finish(ctx,room);
  seat.ws=null;seat.dropped=Date.now();room.voice.end();ctx.simulator.suspend(room.world);
  broadcast(room);
}
function snapshot({room,seat}){
  if(status(room)!=='playing'||seat.saveLimit())return send(seat.ws,JSON.stringify({saveError:'暂时无法保存，稍后再试。'}));
  try{send(seat.ws,JSON.stringify({trip:saveTrip(room.world,seat.id)}))}
  catch{send(seat.ws,JSON.stringify({saveError:'这段旅程太长了，无法存档。'}))}
}
function command(ctx,{room,seat},{command:cmd}){
  if(status(room)!=='playing'||typeof cmd?.type!=='string')return;
  if(Object.values(cmd).some(v=>!['string','number','boolean'].includes(typeof v)))return;
  if(messages.has(cmd.type)&&seat.chatLimit())return send(seat.ws,JSON.stringify({warning:'消息太快了，稍等一下'}));
  ctx.simulator.input(room.world,seat.id,cmd);
}
function phone({room,seat},msg){
  if(status(room)!=='playing')return;
  if(msg.action==='ask'&&seat.callLimit())return send(seat.ws,JSON.stringify({warning:'请稍后再拨。'}));
  room.voice.input(seat.id,msg);
}
function bind(ctx,ws,peer){
  const overflow=limited(120),deadline=setTimeout(()=>ws.terminate(),helloMs);
  let session;
  ws.alive=true;ws.on('pong',()=>{ws.alive=true});
  ws.on('error',()=>ws.terminate());
  ws.on('close',code=>{clearTimeout(deadline);disconnect(ctx,session,code)});
  ws.on('message',(data,binary)=>{
    if(ws.readyState!==WebSocket.OPEN)return;
    if(binary||data.length>(session?maxSignal:maxEntry))return ws.close(tooLarge,'指令格式无效');
    if(overflow())return ws.close(refused,'操作过于频繁');
    try{
      const packet=JSON.parse(data);
      if(session&&packet.voice)return phone(session,packet.voice);
      if(session&&data.length>maxPacket)return ws.close(tooLarge,'指令格式无效');
      if(session&&packet.save===true)return snapshot(session);
      if(session)return command(ctx,session,packet);
      if(ctx.joinLimit(peer))return ws.close(refused,'加入次数过多，请稍后再试');
      session=enter(ctx,ws,packet);clearTimeout(deadline);
    }catch(e){ws.close(refused,e instanceof EntryError?e.message:'无效指令')}
  });
}
function advance(ctx,room,now){
  if(room.seats.some(s=>!s.ws&&now-s.dropped>=resumeMs))return finish(ctx,room,'同行者重连超时');
  if(room.seats.length===1&&now-room.created>=waitMs)return finish(ctx,room,'等待同行者超时');
  if(status(room)!=='playing')return;
  try{
    room.voice.tick(now);
    ctx.simulator.tick(room.world,1/hz);
    if(++room.frame%skip===0)broadcast(room);
  }catch{finish(ctx,room,'游戏模拟中断')}
}
function limits(){
  const quotas=new Map();
  return address=>{
    if(!quotas.has(address))quotas.set(address,limited(25,60*second));
    if(quotas.size>256)quotas.delete(quotas.keys().next().value);
    return quotas.get(address)();
  };
}
export function attachRooms(server,simulator,host){
  const ctx={simulator,rooms:new Map(),joinLimit:limits()};
  const clients=new WebSocketServer({server,path:'/coop',perMessageDeflate:false,maxPayload:maxEntry,
    verifyClient:({req,origin})=>!!origin&&access(req,host)&&clients.clients.size<maxSockets});
  clients.on('connection',(ws,req)=>bind(ctx,ws,req.socket.remoteAddress));
  const pulse=setInterval(()=>{
    for(const ws of clients.clients){
      if(!ws.alive){ws.terminate();continue}
      ws.alive=false;ws.ping();
    }
  },pingMs);
  const loop=setInterval(()=>{for(const room of ctx.rooms.values())advance(ctx,room,Date.now())},second/hz);
  return ()=>{
    clearInterval(loop);clearInterval(pulse);
    for(const room of ctx.rooms.values())finish(ctx,room);
    for(const ws of clients.clients)ws.terminate();
    clients.close();
  };
}
