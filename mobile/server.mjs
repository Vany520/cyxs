import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes,randomInt} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {fileURLToPath} from 'node:url';
import {WebSocketServer,WebSocket} from 'ws';
import {action,revive,signal,canDive,clamp,FPS} from './adventure.mjs';
import {restartRun,tickRun,riddleFor,solve,sideQuest} from './extreme.mjs';
import {levels} from './levels.mjs';
import {paddle,markFork} from './river.mjs';

const IDLE=120000, HIDDEN=120000, MAX=48;
const page=new URL('./index.html',import.meta.url);
const html=readFileSync(page,'utf8');
const cover=readFileSync(new URL('./catfolk.webp',import.meta.url));
const idle=()=>({x:0,z:0,held:false});
const isCode=c=>typeof c==='string'&&/^\d{6}$/.test(c);
const sockets=new WebSocketServer({noServer:true,perMessageDeflate:false,maxPayload:2048});
const rooms=new Map(),servers=[],rate=new Map();
function fail(message){throw new Error(message)}
function seat(){return {secret:randomBytes(24).toString('hex'),last:Date.now(),seen:0,muted:false,background:false,away:0,axis:idle(),lastMove:0,seq:0,ready:false,sock:null,trigger:0}}
function stopInput(r){for(const p of r.seats)if(p){p.axis=idle();p.lastMove=0}}
function stamp(r,ev,i){r.events.push([++r.eid,ev,i]);if(r.events.length>16)r.events.shift()}
function modeOf(r){if(!r.seats[1])return 'waiting';if(r.seats.some(p=>p.away||p.background))return 'away';if(r.s.won)return 'won';if(r.seats.some(p=>p.muted))return 'pause';if(r.puzzle)return 'riddle';return 'play'}
function snapshot(r,seat,after=0){return {chat:after<r.chatId?r.chat.filter(m=>m.id>after):[],puzzle:riddleFor(r,seat),room:r.code,mode:modeOf(r),round:r.round,present:r.seats.map(p=>!!p&&!p.away&&!p.background),pause:r.seats.map(p=>!!p?.muted),votes:r.seats.map(p=>p?.ready||''),s:r.s,events:r.events,seq:r.seats.map(p=>p?.seq||0)}}
function broadcast(r){
 let shared;
 r.seats.forEach((p,i)=>{
  if(p?.sock?.readyState!==WebSocket.OPEN||p.sock.bufferedAmount>=32768)return;
  if(r.puzzle||p.chatSent!==r.chatId)p.sock.send(JSON.stringify(snapshot(r,i,p.chatSent)));
  else p.sock.send(shared??=JSON.stringify(snapshot(r,0,r.chatId)));
  p.chatSent=r.chatId;
 });r.pushed=performance.now()
}
function chat(r,p,i,msg,now){
 if(!r.seats[1]||typeof msg.text!=='string'||msg.text.length>160)return;
 const text=msg.text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
 if(!text||!text.replace(/[\s\u200b-\u200f\u2060]/g,''))return;
 p.chatTimes=(p.chatTimes||[]).filter(at=>now-at<5000);
 if(p.chatTimes.length>=5)return;
 p.chatTimes.push(now);r.chat.push({id:++r.chatId,from:i,text});
 if(r.chat.length>40)r.chat.shift();broadcast(r)
}
function eject(r,why){rooms.delete(r.code);for(const p of r.seats)if(p?.sock){p.sock.close(4001,why);p.sock=null}}
function roomFor(msg){if(!isCode(msg.room))fail('badcode');const r=rooms.get(msg.room);if(!r)fail('missing');return r}
function auth(msg){const r=roomFor(msg),id=r.seats.findIndex(p=>p&&p.secret===msg.key);if(id<0)fail('expired');return [r,r.seats[id],id]}
function entry(msg){let r,p,id;
 if(msg.op==='create'){
  if(rooms.size>=MAX)fail('busy');let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code));p=seat();id=0;
  r={code,chatId:0,chat:[],seats:[p,null],round:1,events:[],eid:0,pushed:0,t:performance.now(),lag:0,created:Date.now()};restartRun(r,Number.isInteger(msg.level)?msg.level:1,false,randomInt(1,1000000000));rooms.set(code,r)
 }else if(msg.op==='join'){
  r=roomFor(msg);if(r.seats[1])fail('full');if(r.seats[0].away)fail('absent');p=seat();id=1;r.seats[1]=p;r.t=performance.now();stopInput(r)
 }else{[r,p,id]=auth(msg);if(p.sock){const prev=p.sock;p.sock=null;prev.close(4002,'replaced')}p.seq=0;p.axis=idle();p.last=Date.now();p.background=false;p.away=0}
 broadcast(r);return {id,key:p.secret,room:r.code,view:snapshot(r,id)}
}
function frame(r,p,i,msg){const now=Date.now();p.last=now;
 if((msg.op==='away'||msg.op==='back')&&Number.isSafeInteger(msg.mark)){if(msg.mark<=p.seen)return;p.seen=msg.mark}
 if(msg.op==='away'){p.background=true;p.away||=now;stopInput(r);broadcast(r);return}
 if(msg.op==='back'){p.away=0;p.background=false;p.axis=idle();broadcast(r);return}
 if(p.background)return;if(p.away){p.away=0;p.axis=idle();broadcast(r)}
 if(msg.op==='chat')return chat(r,p,i,msg,now);
 if(msg.op==='pause'){p.muted=!!msg.value;stopInput(r);broadcast(r);return}
 if(['quest','dismiss','backToTrail'].includes(msg.op)&&['play','pause','riddle'].includes(modeOf(r))){
  if(msg.round!==r.round||msg.version!==r.s.trial.sideVersion)return;
  const open=!!r.puzzle;sideQuest(r,i,msg);
  if(msg.op==='quest')p.muted=false;
  if(open!==!!r.puzzle){stopInput(r);r.t=performance.now();r.lag=0}
  broadcast(r);return
 }
 if(['solve','share','undoVote'].includes(msg.op)&&modeOf(r)==='riddle'){
  solve(r,i,msg,(e,who)=>stamp(r,e,who));stopInput(r);r.t=performance.now();r.lag=0;broadcast(r);return
 }
 if((msg.op==='again'||msg.op==='next')&&r.s.won){
  if(msg.op==='next'&&(!r.s.won||r.s.level>=levels.length))return;
  p.ready=msg.op;
  if(r.seats.every(v=>v?.ready===msg.op)){const index=r.s.level+(msg.op==='next'?1:0);r.round++;restartRun(r,index,false,randomInt(1,1000000000));r.events=[];r.lag=0;r.t=performance.now();r.seats.forEach(v=>{v.ready=false;v.muted=false});stopInput(r)}broadcast(r);return
 }
 if(msg.op==='fork'&&msg.round===r.round&&modeOf(r)==='play'){markFork(r.s,i,msg.dir);return}
 if(msg.op!=='input'||!Number.isSafeInteger(msg.seq)||msg.seq<=p.seq)return;p.seq=msg.seq;
 if(modeOf(r)!=='play'||r.s.trial?.buffer)return;
 if(r.s.boat){if(msg.act==='row')paddle(r.s,i,(e,j)=>stamp(r,e,j));return}
 p.lastMove=now;p.axis={x:clamp(Number(msg.x)||0,-1,1),z:clamp(Number(msg.z)||0,-1,1),held:msg.held===true};
 if(msg.act==='jump'||msg.act==='dash')action(r.s.cats[i],msg.act);
 if(msg.act==='call'&&canDive(r.s,i)){stamp(r,signal(r.s,i),i);return}
 if(now-p.trigger>700){if(msg.act==='call'){stamp(r,signal(r.s,i),i);r.s.ring[i]=190;p.trigger=now}if(msg.act==='rescue'){revive(r.s,i);p.trigger=now}}
}
function tick(){const t=performance.now(),now=Date.now();for(const r of rooms.values()){
 const elapsed=Math.max(0,Math.min(.12,(t-r.t)/1000));r.t=t;
 for(const p of r.seats)if(p){if(now-p.lastMove>450)p.axis=idle();if(!p.away&&now-p.last>4800){p.away=now;stopInput(r)}}
 if(r.seats.some(p=>p&&(now-p.last>IDLE||p.away&&now-p.away>HIDDEN))||!r.seats[1]&&now-r.created>900000){eject(r,'expired');continue}
 const mode=modeOf(r);
 if(mode==='play'){
  r.lag+=elapsed*FPS;const a=r.seats.map(p=>p.axis);while(r.lag>=1&&!r.s.won&&!r.puzzle){tickRun(r,a,(e,i)=>stamp(r,e,i));r.lag--}if(r.puzzle||r.s.trial?.buffer)stopInput(r)
 }else r.lag=0;
 if(t-r.pushed>=(mode==='play'?30:650))broadcast(r)
}}
function allow(addr,kind,limit,windowMs){const k=addr+':'+kind,t=Date.now();let item=rate.get(k);if(!item||item.end<t){item={end:t+windowMs,n:0};rate.set(k,item)}return ++item.n<=limit}
function originOK(req){const o=req.headers.origin;if(!o)return false;try{const u=new URL(o);return ['http:','https:'].includes(u.protocol)&&[req.headers.host,req.headers['x-forwarded-host']?.split(',')[0]?.trim()].includes(u.host)}catch{return false}}
function json(res,obj,code=200){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))}
function makeApp(lanAddress){
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
  const path=req.url.split('?')[0];if(path==='/favicon.ico'){res.writeHead(204);return res.end()}
  if(['GET','HEAD'].includes(req.method)){
   if(path==='/lobby.webp'){res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'public,max-age=7200'});return res.end(cover)}
   if(path==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(html.replace('%%MOBILE_URL%%',lanAddress))}
   if(path==='/health')return json(res,{ok:true});
  }
  if(req.method!=='POST'||path!=='/api')return json(res,{error:'missing'},404);
  if(!originOK(req)||!req.headers['content-type']?.startsWith('application/json'))return json(res,{error:'origin'},403);
  const addr=req.socket.remoteAddress;if(!allow(addr,'http',500,1000))return json(res,{error:'rate'},429);
  try{let raw='';req.setEncoding('utf8');for await(const chunk of req){raw+=chunk;if(raw.length>2048)fail('size')}const msg=JSON.parse(raw);
   if(['create','join','resume'].includes(msg?.op)){if(!allow(addr,'entry',50,60000))fail('rate');return json(res,entry(msg))}
   const [r,p,i]=auth(msg);
   if(msg.op==='quit'){eject(r,'left');return json(res,{ok:true})}
   if(msg.op==='batch'){for(const event of (Array.isArray(msg.inputs)?msg.inputs:[]).slice(0,12))if(event&&typeof event==='object')frame(r,p,i,event);p.last=Date.now()}
   else frame(r,p,i,msg);
   return json(res,snapshot(r,i,Number.isSafeInteger(msg.chatAfter)?msg.chatAfter:0))
  }catch(err){return json(res,{error:['badcode','missing','expired','full','absent','rate','busy'].includes(err.message)?err.message:'invalid'},400)}
 });
 server.on('upgrade',(req,sock,head)=>{
  if(req.url!=='/live'||!originOK(req)||!allow(req.socket.remoteAddress,'ws',40,60000)){sock.destroy();return}
  sockets.handleUpgrade(req,sock,head,ws=>{
   let p=null,r=null,id=-1,count=0,since=Date.now();const timer=setTimeout(()=>ws.close(4003,'timeout'),5000);ws.on('error',()=>ws.terminate());
   ws.on('message',(buf,binary)=>{try{if(Date.now()-since>1000){count=0;since=Date.now()}if(binary||++count>180)fail('rate');const msg=JSON.parse(buf.toString());if(!msg||typeof msg!=='object')fail('invalid');
    if(!p){if(msg.op!=='attach')fail('invalid');[r,p,id]=auth(msg);clearTimeout(timer);p.sock?.close(4002,'replaced');p.sock=ws;p.chatSent=0;p.last=Date.now();if(!p.background)p.away=0;broadcast(r)}
    else if(p.sock===ws&&rooms.has(r.code))frame(r,p,id,msg)
   }catch{ws.close(4003,'invalid')}});
   ws.on('close',()=>{clearTimeout(timer);if(p&&p.sock===ws){p.sock=null;p.axis=idle();p.away=Date.now();stopInput(r);broadcast(r)}})
  });
 });return server
}
let timer,cleanup;
export async function start({port=0,lan='',deploy=false}={}){
 if(lan&&(!/^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(lan)||!Object.values(networkInterfaces()).flat().some(v=>v.family==='IPv4'&&v.address===lan)))throw Error('LAN address unavailable');
 const hosts=deploy?['0.0.0.0']:['127.0.0.1',...(lan?[lan]:[])];
 for(const h of hosts){const server=makeApp(lan?`http://${lan}:${port}/`:'');await new Promise((ok,bad)=>{server.once('error',bad);server.listen(port,h,ok)});port=server.address().port;servers.push(server)}
 timer=setInterval(tick,8);cleanup=setInterval(()=>{for(const [k,item] of rate)if(item.end<Date.now())rate.delete(k)},60000);
 return `http://127.0.0.1:${port}/`
}
export function stop(){clearInterval(timer);clearInterval(cleanup);for(const w of sockets.clients)w.terminate();for(const s of servers){s.close();s.closeAllConnections()}servers.length=0;rooms.clear()}
if(fileURLToPath(import.meta.url)===process.argv[1]){start({port:Number(process.env.PORT||process.env.LOFT_PORT||0),lan:process.env.LOFT_LAN||''}).then(url=>console.log('Loft online',url,process.env.LOFT_LAN||'')).catch(e=>{console.error(e.message);stop();process.exitCode=1})}
