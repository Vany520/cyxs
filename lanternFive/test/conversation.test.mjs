import {test} from 'node:test';
import assert from 'node:assert/strict';
import {game,simulator} from '../core/session.mjs';

const send=(w,seat,cmd)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd});
function advance(w,frames=24){for(let i=0;i<frames;i++)game.tick(w,1/30)}

test('聊天由当前席位署名，文字按字数限制并清理控制符，不能动机关或别的房间',()=>{
  const w=simulator.create(),other=simulator.create(),untouched=structuredClone(w.states);
  for(const text of [' \u0000\n ',null,{},23,'星'.repeat(121)])send(w,1,{type:'chat',text});
  send(w,0,{type:'chat',text:'  我在\n左边\u202e  ',seat:1,seq:200,at:66});
  assert.equal(w.thread.length,1);assert.equal(w.thread[0].seat,0);
  assert.equal(w.thread[0].text,'我在 左边');assert.equal(w.thread[0].seq,1);
  send(w,1,{type:'chat',text:'<img src=x> 等我'});assert.equal(w.thread[1].text,'<img src=x> 等我');
  assert.equal(w.rev,0);assert.deepEqual(w.states,untouched);assert.deepEqual(other.thread,[]);
  send(w,0,{type:'chat',text:'旧话',epoch:0});assert.equal(w.thread.length,2);
});
test('快捷句与表情只接受已定义项目，单人换角的两句话都能保留，历史有上限',()=>{
  const w=game.create();
  send(w,0,{type:'emote',mood:'bad'});send(w,1,{type:'quick',phrase:'toString'});
  send(w,0,{type:'emote',mood:'shy'});send(w,1,{type:'quick',phrase:'wait'});
  assert.equal(w.thread.length,2);assert.equal(w.thread[0].mood,'shy');assert.match(w.thread[1].text,/等/);
  for(let n=0;n<55;n++){advance(w);send(w,0,{type:'chat',text:String(n)})}
  assert.equal(w.thread.length,48);assert.equal(w.thread.at(-1).text,'54');
  assert.equal(w.thread.at(-1).seq,57);assert.equal(w.rev,0);
});
test('真实物证才能分享；标记可被回应、过时和换幕清除，不能代替队友操作',()=>{
  const w=simulator.create(),share={type:'share',key:'steps',text:'伪造'};
  send(w,0,share);send(w,0,{type:'mark',key:'bad'});assert.deepEqual(w.thread,[]);
  send(w,0,{type:'go',key:'steps'});advance(w,130);send(w,0,{type:'peek'});
  send(w,1,share);send(w,0,share);
  assert.equal(w.thread.length,1);assert.equal(w.thread[0].text,w.notes[0].text);
  assert.equal(w.beacon.key,'steps');assert.equal(w.rev,0);
  send(w,0,{type:'seen',seq:w.beacon.seq});assert.ok(w.beacon);
  send(w,1,{type:'seen',seq:w.beacon.seq});assert.equal(w.beacon,null);
  assert.match(w.thread.at(-1).text,/看到了/);
  advance(w);send(w,0,{type:'mark',key:'paper'});assert.equal(w.beacon.key,'paper');
  advance(w,390);assert.equal(w.beacon,null);
  send(w,1,{type:'mark',key:'lamp'});const size=w.thread.length;
  send(w,1,{type:'visit',id:12});send(w,0,{type:'respond',serial:w.request.serial,yes:true});
  assert.equal(w.current,12);assert.equal(w.beacon,null);assert.equal(w.thread.length,size);
});
