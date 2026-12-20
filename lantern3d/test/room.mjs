import assert from 'node:assert/strict';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {once} from 'node:events';
import {setTimeout as sleep} from 'node:timers/promises';
import WebSocket from 'ws';
import {center,gates,branchX} from '../../river.mjs';
const dir=resolve(process.argv[2]||'dist/lantern3d');
const server=await import(pathToFileURL(join(dir,'server.mjs')));
const url=await server.start(),origin=new URL(url).origin,peers=[];
async function joinSeat(body){
  const r=await fetch(url+'api',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
  const {room,id,key,view}=await r.json();assert.equal(r.status,200);
  const socket=new WebSocket(url.replace('http:','ws:')+'live',{origin});
  const send=props=>socket.send(JSON.stringify(props));
  const peer={socket,room,view,send,seq:0,id};peers.push(peer);
  socket.on('message',raw=>{peer.view=JSON.parse(raw)});
  await once(socket,'open');send({op:'attach',room,key});await once(socket,'message');return peer;
}
async function until(predicate,ms=3000){
  const end=Date.now()+ms;
  while(!predicate()){
    if(Date.now()>end)throw Error('timeout '+peers.map(p=>[p.id,p.view.mode,p.view.s.level,p.view.s.boat?.d]));
    await sleep(24);
  }
}
function stroke(p){p.send({op:'input',act:'row',seq:++p.seq})}
async function cross(a,b){
  const end=Date.now()+53000;
  while(a.view.mode==='play'){
    const boat=a.view.s.boat,d=boat.d,gate=gates[boat.visit];
    let x=gate&&gate.d-d<9?gate.x:center(d+7);
    if(d>=26&&d<37)x=center(37)+3;
    if(d>=37&&d<66)x=branchX(d+6,boat.fork);
    const err=x-boat.x-boat.angle*4;
    for(const p of [a,b]){
      if((p.id?err<.8:err>-.8)||a.view.s.t-boat.last[p.id]>139)stroke(p);
      else p.send({op:'beat'});
    }
    if(Date.now()>end)throw Error('boat stuck');
    await sleep(421);
  }
  await until(()=>[a,b].every(p=>p.view.mode==='won'));
  assert.equal(a.view.s.found,b.view.s.found);assert(a.view.s.boat.sync>5);
  console.log('crossed',a.view.s.boat.d,'paired',a.view.s.boat.sync,'stroke counts',a.view.s.boat.strokes,'collected',a.view.s.found.toString(2));
}
try{
  const a=await joinSeat({op:'create',level:13}),b=await joinSeat({op:'join',room:a.room});
  await until(()=>peers.every(p=>p.view.mode==='play'));
  await cross(a,b);
  a.send({op:'next'});b.send({op:'again'});
  await until(()=>peers.every(p=>p.view.votes.join(',')==='next,again'));
  assert(peers.every(p=>p.view.s.level===13));
  b.send({op:'next'});await until(()=>peers.every(p=>p.view.s.level===14&&p.view.round===2));
  assert(peers.every(p=>!p.view.s.won&&p.view.s.stage===0&&!p.view.s.boat));
  console.log('unanimous next required; both seats reached 14');
}finally{peers.forEach(p=>p.socket.terminate());server.stop()}
