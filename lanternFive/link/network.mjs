import {networkInterfaces} from 'node:os';
import {isIPv4} from 'node:net';
import {readFileSync} from 'node:fs';
import {createServer as http} from 'node:http';
import {createServer as https} from 'node:https';

const loop='127.0.0.1';
function privateIP(address){
  if(!isIPv4(address))return false;
  const [a,b]=address.split('.').map(Number);
  return a===10||a===172&&b>=16&&b<=31||a===192&&b===168;
}
export function bindAddress(args,nets=networkInterfaces()){
  const choice=args.find(s=>s==='--lan'||s.startsWith('--lan='));
  if(!choice)return loop;
  const available=Object.values(nets).flat().filter(n=>!n.internal&&privateIP(n.address)).map(n=>n.address);
  const address=choice==='--lan'?available[0]:choice.slice('--lan='.length);
  if(!available.includes(address))throw Error('找不到可用的局域网地址，请用 --lan=本机私网IPv4地址');
  return address;
}
export function access(req,address){
  const {remoteAddress:peer,localPort,encrypted}=req.socket,{host,origin}=req.headers;
  const protocol=encrypted?'https':'http',standard=encrypted?443:80;
  if(address===loop?peer!==loop:!privateIP(peer))return false;
  const names=address===loop?[loop,'localhost']:[address];
  if(!names.some(n=>host===`${n}:${localPort}`||localPort===standard&&host===n))return false;
  return origin===undefined||origin===`${protocol}://${host}`;
}
export function webServer(serve,host,args){
  const value=key=>args.find(a=>a.startsWith(key))?.slice(key.length);
  const cert=value('--cert='),key=value('--key=');
  if(Boolean(cert)!==Boolean(key))throw Error('HTTPS 需要同时提供 --cert 和 --key');
  function handle(req,res){
    if(!access(req,host))return res.writeHead(403).end();
    res.setHeader('Permissions-Policy','camera=(), microphone=(self), geolocation=()');
    res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');
    serve(req,res);
  }
  if(!cert)return {server:http(handle),protocol:'http'};
  return {server:https({cert:readFileSync(cert),key:readFileSync(key)},handle),protocol:'https'};
}
