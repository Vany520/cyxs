import assert from 'node:assert/strict';
import test from 'node:test';
import {intercom} from '../link/intercom.mjs';

function call(){
  const boxes=[[],[]],room=intercom((seat,v)=>boxes[seat].push(v));
  const send=(seat,action,id,sdp)=>room.input(seat,{action,id,sdp});
  send(0,'ask');return {boxes,room,send,id:boxes[0][0].id};
}
const audio='v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n';
test('两席明确同意之前不转发语音协商，不能自接或录入画面',()=>{
  const {boxes:[a,b],send,id}=call();
  assert.equal(b[0].action,'ring');assert.equal(b[0].by,0);
  send(0,'accept',id);send(0,'offer',id,audio);send(1,'accept',id+1);assert.equal(b.length,1);
  send(1,'accept',id);assert.equal(a.at(-1).action,'joined');assert.equal(b.at(-1).action,'joined');
  send(1,'offer',id,audio);send(0,'offer',id,audio+'m=video 9 RTP\r\n');send(1,'answer',id,audio);
  assert.equal(a.length,2);assert.equal(b.length,2);
  send(0,'offer',id,audio);send(1,'answer',id,audio);assert.equal(a.at(-1).sdp,audio);assert.equal(b.at(-1).sdp,audio);
  send(0,'offer',id,audio);assert.equal(b.length,3);
  send(0,'bye',id);assert.equal(b.at(-1).action,'ended');send(1,'accept',id);assert.equal(a.at(-1).action,'ended');
});
test('拒接、断开和无人接听均清理会话，旧序号不能影响新呼叫',()=>{
  const {room,send,id,boxes:[a,b]}=call();send(1,'bye',id);assert.equal(a.at(-1).action,'ended');
  send(1,'ask');const next=a.at(-1).id;assert.notEqual(next,id);send(0,'bye',id);assert.equal(b.at(-1).action,'ring');
  room.tick(Date.now()+32000);assert.equal(a.at(-1).action,'ended');
  send(0,'ask');send(1,'accept',a.at(-1).id);room.end();assert.equal(b.at(-1).action,'ended');
});
