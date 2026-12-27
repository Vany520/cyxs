import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {WebSocket} from 'ws';
import {simulator} from '../core/session.mjs';
import {receive} from '../link/wire.mjs';
import {attachRooms} from '../link/rooms.mjs';

const host='127.0.0.1';
async function lobby(t){
  const server=createServer(),stop=attachRooms(server,simulator,host);
  server.listen(0,host);await once(server,'listening');
  const url=`http://${host}:${server.address().port}`;
  t.after(()=>{stop();server.close()});
  return url;
}
function client(url,entry){
  const ws=new WebSocket(`${url.replace('http:','ws:')}/coop`,{origin:url});
  const send=packet=>ws.send(JSON.stringify(packet));
  const state={ws,send,updates:[],notices:[],command:command=>send({command})};
  ws.on('open',()=>send(entry));
  ws.on('message',raw=>{
    const data=JSON.parse(raw);
    if(data.token){state.access=data;return}
    if(data.status){
      state.status=data.status;state.world=receive(state.world,data);
      state.updates.push(raw.length);
    }else state.notices.push(data);
  });
  return state;
}
async function until(client,condition){
  const signal=AbortSignal.timeout(4600);
  while(!condition(client))await once(client.ws,'message',{signal});
}
test('真实双席可交换消息，陌生房间隔离，掉线后重取历史不丢不重',async t=>{
  const url=await lobby(t),a=client(url,{code:''}),c=client(url,{code:''});
  await until(a,c=>c.status==='waiting');await until(c,c=>c.status==='waiting');
  const {code}=a.access,b=client(url,{code});assert.match(code,/^\d{6}$/);
  await until(b,c=>c.status==='playing');
  a.command({type:'chat',seat:1,text:'等我',epoch:1});
  await until(b,c=>c.world.thread.length===1);
  assert.equal(b.world.thread[0].seat,0);assert.deepEqual(c.world.thread,[]);
  assert.ok(b.updates.at(-1)<600);
  b.ws.terminate();await until(a,c=>c.status==='reconnecting');
  const d=client(url,b.access);await until(d,c=>c.status==='playing');
  d.command({type:'quick',phrase:'ok',epoch:1});await until(a,c=>c.world.thread.length===2);
  assert.deepEqual(a.world.thread.map(m=>m.text),['等我','好呀']);
  const closed=once(a.ws,'close');d.ws.close(1000);assert.equal((await closed)[0],1000);
});
test('房间满员不接受第三席，错误加入不会结束正常游玩',async t=>{
  const url=await lobby(t),a=client(url,{code:''});await until(a,c=>c.status==='waiting');
  const {code}=a.access,b=client(url,{code});await until(b,c=>c.status==='playing');
  const c=client(url,{code});const [status]=await once(c.ws,'close');assert.equal(status,4000);
  assert.ok(!c.world);assert.equal(a.status,'playing');
  b.command({type:'emote',mood:'love',epoch:1});await until(a,c=>c.world.thread.length===1);
  assert.equal(a.world.thread[0].mood,'love');
});
test('单席可保存双人进度，重建新房时保留座位与留信；失败不影响原房',async t=>{
  const url=await lobby(t),a=client(url,{code:''});await until(a,c=>c.status==='waiting');
  const b=client(url,{code:a.access.code});await until(b,c=>c.status==='playing');
  a.command({type:'letter',epoch:1,text:'花房再见'});b.command({type:'chat',epoch:1,text:'临时聊天'});
  await until(b,c=>c.world.mail.length===1&&c.world.thread.length===1);
  b.send({save:true});await until(b,c=>c.notices.length>0);
  const {trip}=b.notices[0];assert.ok(trip);assert.equal(trip.seat,1);assert.equal(a.notices.length,0);
  const bad=client(url,{code:'',trip:{...trip,steps:[[2,0,'test']]}});
  assert.equal((await once(bad.ws,'close'))[0],4000);assert.equal(b.status,'playing');
  const c=client(url,{code:'',trip});await until(c,s=>s.status==='waiting');
  assert.equal(c.access.seat,1);assert.notEqual(c.access.code,a.access.code);
  const d=client(url,{code:c.access.code});await until(d,s=>s.status==='playing');
  assert.equal(d.access.seat,0);assert.deepEqual(d.world.thread,[]);assert.equal(d.world.mail[0].text,'花房再见');
});
