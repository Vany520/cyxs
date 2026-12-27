import {test} from 'node:test';
import assert from 'node:assert/strict';
import {channel} from '../core/channel.mjs';
import {game} from '../core/session.mjs';

function wire(t){
  const sockets=[];
  const before={location:globalThis.location,WebSocket:globalThis.WebSocket};
  globalThis.location={href:'http://127.0.0.1:19640/',protocol:'http:'};
  globalThis.WebSocket=class{
    static OPEN=1;
    constructor(){this.sent=[];this.readyState=1;this.bufferedAmount=0;sockets.push(this)}
    send(packet){this.sent.push(JSON.parse(packet))}
    receive(data){this.onmessage({data:JSON.stringify(data)})}
    close(){}
  };
  t.after(()=>Object.assign(globalThis,before));
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const solo=game.create(),session={world:solo,seat:1,mode:'solo',code:''};
  const api=channel(session,()=>{});api.enter('');
  const socket=sockets[0];socket.onopen();
  socket.receive({seat:0,code:'117729',token:'session'});
  socket.receive({world:game.create(true),status:'playing'});
  return {session,api,sockets,solo};
}
test('144Hz 摇杆合并发送，松手立刻停且无延迟旧包',t=>{
  const {api,sockets,session}=wire(t);
  assert.equal(session.mode,'playing');
  for(let i=0;i<144;i++){
    api.send({type:'move',x:.7,z:i%3/6});t.mock.timers.tick(7);
  }
  api.send({type:'move',x:0,z:0});t.mock.timers.tick(200);
  const packets=sockets[0].sent.filter(p=>p.command?.type==='move');
  assert.ok(packets.length>=10&&packets.length<=33,`发送 ${packets.length} 包`);
  assert.equal(packets.at(-1).command.x,0);api.leave();
});
test('原链接仍占位可限时重试，令牌和位置不变，离开恢复原单人探索',t=>{
  const {api,sockets,session,solo}=wire(t);
  sockets[0].onclose({code:1006});t.mock.timers.tick(600);
  sockets[1].onopen();sockets[1].onclose({code:4000,reason:'原席位不可用'});
  assert.equal(session.mode,'reconnecting');t.mock.timers.tick(1200);
  const resumed=sockets.at(-1);assert.equal(sockets.length,3);resumed.onopen();
  assert.deepEqual(resumed.sent[0],{code:'117729',token:'session'});
  resumed.receive({seat:0,code:'117729',token:'session'});
  resumed.receive({world:game.create(true),status:'playing'});
  assert.equal(session.mode,'playing');api.leave();assert.equal(session.world,solo);assert.equal(session.seat,1);
});
test('主动储存双人旅程才请求记录，掉线后不误存；单人恢复只替换本地世界',async t=>{
  const {api,sockets,session}=wire(t),ws=sockets[0];
  const result=api.snapshot();assert.deepEqual(ws.sent.at(-1),{save:true});
  ws.receive({trip:{seat:0}});assert.equal((await result).seat,0);
  const pending=api.snapshot();ws.onclose({code:1006});await assert.rejects(pending);
  api.leave();api.send({type:'visit',id:42});const single=await api.snapshot();
  api.send({type:'visit',id:20});api.restore(single);
  assert.equal(session.seat,1);assert.equal(session.world.current,42);assert.equal(session.mode,'solo');
});
