import http from 'node:http';
import https from 'node:https';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {networkInterfaces} from 'node:os';
import {gzipSync} from 'node:zlib';
import {WebSocketServer,WebSocket} from 'ws';
import {lobby} from './lobby.mjs';
import {privateIP} from './tls.mjs';
import {version} from '../core/rules.mjs';
import {exists,level} from '../core/book.mjs';

const publicErrors=['invalid','version','expired','badcode','missing','pending','full','absent','busy','level','rate','storage'];
const message=e=>publicErrors.includes(e.message)?e.message:'invalid';
const payloadLimit=4096;
function gate(){
  const rates=new Map();
  return (req,kind,max)=>{
    const k=kind+req.socket.remoteAddress,now=Date.now();let limit=rates.get(k);
    if(!limit||now>=limit.end){limit={end:now+1000,count:0};rates.set(k,limit)}
    if(rates.size>200)for(const [name,v] of rates)if(v.end<=now)rates.delete(name);
    return ++limit.count<=max;
  };
}
function write(res,code,obj){
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj));
}
function serve(ctx,req,res){
  const url=new URL(req.url,'http://localhost'),name=url.pathname;
  if(name==='/health')return write(res,200,{ok:true,version});
  if(name==='/board'){
    const id=url.searchParams.get('id');if(!exists(id))return write(res,400,{error:'level'});
    try{return write(res,200,{rows:ctx.store.board(level(id).id)})}catch{return write(res,503,{error:'storage'})}
  }
  const valid=/^\/media\/[a-zA-Z0-9_-]+-[0-9a-f]{12}\.(?:webp|js)$/.test(name);
  if(name!=='/'&&!valid)return write(res,404,{error:'missing'});
  const html=name==='/',webp=name.endsWith('.webp');
  const file=html?ctx.index:join(ctx.dir,name.slice(1));
  let data;
  try{data=html?file:readFileSync(file)}catch{return write(res,404,{error:'missing'})}
  if(!html)res.setHeader('Cache-Control','public, max-age=31536000, immutable');
  if(!webp&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){
    res.setHeader('Content-Encoding','gzip');res.setHeader('Vary','Accept-Encoding');
    if(!ctx.compressed.has(name))ctx.compressed.set(name,gzipSync(data));data=ctx.compressed.get(name);
  }
  const type=html?'text/html; charset=utf-8':webp?'image/webp':'text/javascript; charset=utf-8';
  res.writeHead(200,{'Content-Type':type,'Content-Length':data.length});res.end(data);
}
async function parse(req){
  if(!req.headers['content-type']?.startsWith('application/json'))throw Error('invalid');
  let raw='';req.setEncoding('utf8');
  for await(const part of req){raw+=part;if(raw.length>payloadLimit)throw Error('invalid')}
  const msg=JSON.parse(raw);
  if(!msg||typeof msg!=='object'||Array.isArray(msg))throw Error('invalid');return msg;
}
function actions(api,msg){
  if(['create','join','resume'].includes(msg.op))return api.entry(msg);
  if(msg.op==='quit'){api.input(msg,msg);return {ok:true}}
  if(msg.op!=='batch')throw Error('invalid');
  try{
    api.input(msg,{op:'beat'});
    for(const m of (Array.isArray(msg.inputs)?msg.inputs:[]).slice(0,18))if(m&&typeof m==='object')api.input(msg,m);
    return api.snapshot(msg,Number.isSafeInteger(msg.after)?msg.after:0);
  }catch(e){
    if(['expired','missing'].includes(e.message))return {ended:e.message};
    throw e;
  }
}
function handler(ctx){
  return async (req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');
    try{
      if(!ctx.hosts.has(req.headers.host))return write(res,403,{error:'origin'});
      if(req.method==='GET'||req.method==='HEAD')return serve(ctx,req,res);
      if(req.method!=='POST'||req.url!=='/api')return write(res,404,{error:'missing'});
      if(!ctx.origin(req))return write(res,403,{error:'origin'});
      if(!ctx.allow(req,'http',320))return write(res,429,{error:'rate'});
      const msg=await parse(req);
      if(msg.op!=='batch'&&!ctx.allow(req,'entry',30))throw Error('rate');
      write(res,200,actions(ctx.api,msg));
    }catch(e){write(res,400,{error:message(e)})}
  };
}
function broadcast(ctx,socket){
  if(!socket.session||socket.readyState!==WebSocket.OPEN||socket.bufferedAmount>32768)return;
  try{
    const data=ctx.api.snapshot(socket.session,socket.sent??0);
    if(data.chat?.length)socket.sent=data.chat.at(-1).id;
    socket.send(JSON.stringify(data));
  }catch(e){socket.close(4001,message(e))}
}
function bind(ctx,ws){
  let count=0,since=Date.now();
  const timer=setTimeout(()=>ws.close(4003,'timeout'),5000);
  ws.on('error',()=>ws.terminate());
  ws.on('message',(data,isBinary)=>{
    try{
      if(Date.now()-since>=1000){count=0;since=Date.now()}
      if(isBinary||++count>160)throw Error('rate');
      const msg=JSON.parse(data.toString());
      if(ws.session){ctx.api.input(ws.session,msg);return}
      if(msg.op!=='attach'||msg.version!==version)throw Error('invalid');
      ctx.api.snapshot(msg);clearTimeout(timer);
      for(const other of ctx.sockets.clients)if(other.session?.key===msg.key){other.session=null;other.close(4002,'expired')}
      ws.session={room:msg.room,key:msg.key};ctx.api.input(ws.session,{op:msg.hidden?'away':'back'});broadcast(ctx,ws);
    }catch(e){ws.close(4003,message(e))}
  });
  ws.on('close',()=>{clearTimeout(timer);if(ws.session)ctx.api.disconnect(ws.session)});
}
export function lanAddresses(){
  return Object.values(networkInterfaces()).flat().filter(v=>v.family==='IPv4'&&!v.internal)
    .map(v=>v.address).filter(privateIP);
}
export async function start({dir,store,port=0,lan='',tls}){
  if(lan&&(!lanAddresses().includes(lan)||!tls))throw Error('手机联机仅允许启用 TLS 的本机私网地址');
  const sockets=new WebSocketServer({noServer:true,perMessageDeflate:false,maxPayload:payloadLimit});
  const api=lobby(store),hosts=new Set(),protocol=tls?'https:':'http:';
  const ctx={dir,store,api,sockets,allow:gate(),compressed:new Map(),hosts,index:readFileSync(join(dir,'index.html')),
    origin:req=>hosts.has(req.headers.host)&&req.headers.origin===protocol+'//'+req.headers.host};
  const servers=[];
  let loop,send;
  async function stop(){
    clearInterval(loop);clearInterval(send);for(const ws of sockets.clients)ws.terminate();api.dispose();
    await Promise.all(servers.map(server=>new Promise(done=>{server.close(done);server.closeAllConnections()})));
  }
  try{
    for(const ip of lan?['127.0.0.1',lan]:['127.0.0.1']){
      const server=tls?https.createServer(tls,handler(ctx)):http.createServer(handler(ctx));servers.push(server);
      server.on('upgrade',(req,sock,head)=>{
        if(!ctx.origin(req)||req.url!=='/live'||!ctx.allow(req,'ws',24))return sock.destroy();
        sockets.handleUpgrade(req,sock,head,ws=>bind(ctx,ws));
      });
      await new Promise((ok,bad)=>{server.once('error',bad);server.listen(port,ip,ok)});
      port=server.address().port;hosts.add(ip+':'+port);
    }
  }catch(e){await stop();throw e}
  hosts.add('localhost:'+port);
  const mobile=lan?`${protocol}//${lan}:${port}/`:'';
  if(lan)ctx.index=Buffer.from(ctx.index.toString().replace('</head>',`<meta name="lantern-invite" content="${mobile}"></head>`));
  loop=setInterval(()=>api.tick(),8);send=setInterval(()=>{for(const ws of sockets.clients)broadcast(ctx,ws)},40);
  return {url:`${protocol}//127.0.0.1:${port}/`,mobile,stop};
}
