import {test} from 'node:test';
import assert from 'node:assert/strict';
import {game,simulator,byId} from '../core/session.mjs';
import {newGift,play} from '../core/gifts.mjs';
import {route as tower} from '../levels/l020.mjs';

const cmd=(w,seat,c)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...c});
function wait(w){for(let i=0;i<100;i++)game.tick(w,1/30)}
function go(w,seat,key){cmd(w,seat,{type:'go',key});wait(w);assert.equal(w.players[seat].item,key)}
function act(w,[seat,key,action],rev=w.rev){cmd(w,seat,{type:'act',key,action,rev})}
function change(w,id){
  cmd(w,1,{type:'visit',id});
  if(w.online)cmd(w,0,{type:'respond',serial:w.request.serial,yes:true});
  assert.equal(w.current,id);
}
test('同一快照两席各自操作独立的灯和纸，顺序不影响结果，重复包不再执行',()=>{
  const a=[0,'lamp','near'],b=[1,'paper','reverse'];
  for(const [first,second] of [[a,b],[b,a]]){
    const w=simulator.create();go(w,0,'lamp');go(w,1,'paper');
    act(w,first,0);act(w,second,0);act(w,first,0);
    assert.equal(w.rev,2);assert.equal(w.states[1].lamp,'near');assert.equal(w.states[1].paper,'reverse');
    assert.ok(w.players.every(p=>p.reaction));
  }
});
test('重叠操作同一处雾玻璃不能重放，后一席收到碰空反馈',()=>{
  const w=simulator.create();go(w,0,'fog');go(w,1,'fog');
  act(w,[0,'fog','circle'],0);act(w,[1,'fog','circle'],0);
  assert.equal(w.rev,1);assert.equal(w.states[1].fog,'circle');
  assert.match(w.players[1].reaction,/错开|没碰|没按|动了/);
});
test('分工由房间核对，未揭晓的手影不能出现在对方的快照里',()=>{
  const theatre=newGift(1);play(theatre,0,'rock');
  assert.doesNotMatch(JSON.stringify(theatre),/rock/);
  play(theatre,1,'paper');assert.match(JSON.stringify(theatre),/rock/);
  for(const [id,a,b] of [[12,'open','left'],[16,'press','lift'],[20,'pull','release']]){
    const toy=newGift(id);
    assert.equal(play(toy,1,a),false);assert.ok(play(toy,0,a));
    assert.equal(play(toy,0,b),false);assert.ok(play(toy,1,b));
    assert.deepEqual(toy.turns,[1,1]);
  }
  assert.equal(play(newGift(4),0,'paper'),false);
});
test('乘篮后收起近景不离座，换幕归来位置一致，明确退回才可走',()=>{
  const w=simulator.create();change(w,20);
  for(const step of tower){
    const [seat,key,action]=step;go(w,seat,key);act(w,step);
    if(action==='board')break;
  }
  const [x,z]=byId(20).sites.find(t=>t.key==='basket').at;
  assert.ok(w.states[20].aboard);
  cmd(w,0,{type:'close'});cmd(w,0,{type:'home'});cmd(w,0,{type:'move',x:1,z:0});wait(w);
  assert.equal(w.players[0].x,x);assert.equal(w.players[0].z,z);
  change(w,4);change(w,20);const p=w.players[0];
  assert.deepEqual([p.x,p.z],[x,z]);assert.equal(game.closest(w,p).key,'basket');
  go(w,0,'basket');act(w,[0,'basket','exit']);assert.ok(!w.states[20].aboard);
  cmd(w,0,{type:'home'});assert.deepEqual([p.x,p.z],byId(20).spawn[0]);
});
