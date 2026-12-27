import {test} from 'node:test';
import assert from 'node:assert/strict';
import {simulator} from '../core/session.mjs';
import {publisher,receive} from '../link/wire.mjs';
import {access,bindAddress} from '../link/network.mjs';

const packet=data=>JSON.parse(JSON.stringify(data));
test('首次和重连完整同步，稳定后不重复发送旧场景、手账和聊天',()=>{
  const w=simulator.create(),next=publisher();
  let remote=receive(null,packet(next(w,true)));
  assert.deepEqual(remote,packet(w));
  for(let n=0;n<54;n++){
    simulator.input(w,n%2,{type:'chat',text:`留言 ${n}`,epoch:w.epoch});
    simulator.tick(w,.03);
    const diff=packet(next(w));
    assert.ok(JSON.stringify(diff).length<400);
    remote=receive(remote,diff);assert.deepEqual(remote,packet(w));
  }
  simulator.tick(w,.03);
  const idle=packet(next(w));assert.ok(JSON.stringify(idle).length<100);
  remote=receive(remote,idle);assert.deepEqual(remote,packet(w));
  assert.deepEqual(receive(null,packet(next(w,true))),packet(w));
});
test('多人移动、机关、记录、换关和撤回都能从差量还原',()=>{
  const w=simulator.create(),next=publisher();
  let remote=receive(null,packet(next(w,true)));
  const check=()=>{remote=receive(remote,packet(next(w)));assert.deepEqual(remote,packet(w))};
  const send=(seat,c)=>{simulator.input(w,seat,{...c,rev:w.rev,epoch:w.epoch});check()};
  send(0,{type:'go',key:'steps'});
  for(let i=0;i<45;i++){simulator.tick(w,.05);check()}
  send(0,{type:'peek'});send(0,{type:'share',key:'steps'});
  send(0,{type:'act',key:'steps',action:'receive'});
  send(0,{type:'visit',id:21});send(0,{type:'respond',serial:w.serial,yes:false});
  send(1,{type:'visit',id:50});send(0,{type:'respond',serial:w.serial,yes:true});
  assert.equal(remote.current,50);assert.ok(remote.states[1].mail);
});
test('同一广播间隔内触发机关并换幕，离开的那一幕也必须同步',()=>{
  const w=simulator.create(),next=publisher();
  const send=(seat,cmd)=>simulator.input(w,seat,{...cmd,rev:w.rev,epoch:w.epoch});
  const remote=receive(null,packet(next(w,true)));
  send(0,{type:'go',key:'steps'});
  for(let i=0;i<45;i++)simulator.tick(w,.05);
  send(0,{type:'act',key:'steps',action:'receive'});
  send(1,{type:'visit',id:4});send(0,{type:'respond',serial:w.serial,yes:true});
  assert.equal(w.current,4);assert.ok(w.states[1].mail);
  const delta=packet(next(w));
  assert.deepEqual(receive(remote,delta).states[1],packet(w.states[1]));
  assert.deepEqual(receive(remote,delta),packet(w));
  assert.equal(next(w).patch.states,undefined);
});
test('默认仅回环，局域网显式选本机私网地址，拒绝跨源、外部地址与错误端口',()=>{
  const networks={wifi:[{address:'192.168.8.7',family:'IPv4',internal:false}]};
  assert.equal(bindAddress([],networks),'127.0.0.1');
  assert.equal(bindAddress(['--lan'],networks),'192.168.8.7');
  assert.throws(()=>bindAddress(['--lan=192.168.8.2'],networks));
  assert.throws(()=>bindAddress(['--lan=0.0.0.0'],networks));
  assert.throws(()=>bindAddress(['--lan'],{net:[{address:'203.0.113.10',family:'IPv4'}]}));
  const req={headers:{host:'192.168.8.7:1234',origin:'http://192.168.8.7:1234'},
    socket:{remoteAddress:'192.168.8.8',localPort:1234}};
  assert.ok(!access(req,'127.0.0.1'));assert.ok(access(req,'192.168.8.7'));
  req.headers.origin='http://other.test';assert.ok(!access(req,'192.168.8.7'));
  delete req.headers.origin;req.headers.host='192.168.8.7:444';assert.ok(!access(req,'192.168.8.7'));
  req.headers.host='192.168.8.7:1234';req.socket.remoteAddress='203.0.113.7';assert.ok(!access(req,'192.168.8.7'));
});
