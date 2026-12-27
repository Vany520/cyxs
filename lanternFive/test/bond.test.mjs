import {test} from 'node:test';
import assert from 'node:assert/strict';
import {game,simulator,levels,byId} from '../core/session.mjs';
import {space,gap} from '../core/path.mjs';

const send=(w,seat,cmd)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd});
const invite=(w,action='hug',seat=0)=>send(w,seat,{type:'invite',action});
const answer=(w,seat,yes,serial=w.offer?.serial)=>send(w,seat,{type:'answer',serial,yes});
function advance(w,frames=60){for(let i=0;i<frames;i++)game.tick(w,1/30)}
const actions=['hand','hug','pat','five','back','cradle','lift','dance','lean','tickle'];

test('只有被邀请的另一席可接受，过期或上一次的回应不生效',()=>{
  const w=simulator.create(),start=structuredClone(w.players);
  invite(w,'unknown');assert.equal(w.offer,null);
  invite(w);const first=w.offer.serial;advance(w);assert.deepEqual(w.players,start);
  answer(w,0,true);assert.equal(w.pair,null);assert.equal(w.offer.serial,first);
  invite(w,'back',1);assert.equal(w.offer.action,'hug');
  answer(w,0,false);assert.equal(w.offer,null);invite(w,'pat');answer(w,1,true,first);
  assert.equal(w.pair,null);answer(w,1,false);assert.equal(w.offer,null);
  invite(w);advance(w,700);assert.equal(w.offer,null);assert.equal(w.pair,null);
  assert.deepEqual(w.players,start);assert.deepEqual(w.firsts,{});
});
test('走近后再记录第一次，双方都能结束，靠近过程中离开不会被拖回来',()=>{
  const w=simulator.create();invite(w);answer(w,1,true);
  assert.equal(w.pair.phase,'meeting');assert.deepEqual(w.firsts,{});
  send(w,1,{type:'move',x:1,z:0});assert.equal(w.pair,null);advance(w,12);
  assert.ok(w.players[1].x>2);send(w,1,{type:'stop'});
  for(const seat of [0,1]){
    invite(w,'hug',seat);answer(w,1-seat,true);advance(w);
    assert.equal(w.pair.phase,'active');assert.equal(w.firsts.hug.id,1);
    assert.equal(w.firsts.hug.by,0);assert.equal(w.rev,0);
    send(w,0,{type:'release',serial:w.pair.serial});assert.equal(w.pair,null);
  }
});
test('双人牵手移动与背人不会穿越房间边界，另一人走动、点物件或断线即解除',()=>{
  for(const action of ['hand','back','cradle']){
    const w=simulator.create(),area=space(byId(1));invite(w,action);answer(w,1,true);advance(w);
    const at={...w.players[1]},initial=gap(...w.players);
    send(w,0,{type:'move',x:1,z:0});advance(w,10);
    assert.ok(w.players[1].x>at.x&&gap(w.players[1],at)>.8);
    assert.ok(Math.abs(gap(...w.players)-initial)<.01);advance(w,50);
    assert.ok(w.players.every(area.free));assert.ok(w.players.every(p=>!p.walking));
    send(w,1,{type:'point',x:0,z:0});assert.equal(w.pair,null);
    advance(w,60);invite(w,action);answer(w,1,true);advance(w);send(w,0,{type:'go',key:'steps'});
    assert.equal(w.pair,null);advance(w,90);assert.equal(w.players[0].item,'steps');
    invite(w,action);answer(w,1,true);advance(w,90);assert.ok(w.pair);simulator.suspend(w);
    assert.equal(w.offer,null);assert.equal(w.pair,null);assert.ok(w.players.every(p=>!p.walking));
  }
});
test('50 幕站位能会合，十种共演不污染主机关、物证和纪念物',()=>{
  for(const level of levels){
    const w=game.create(),area=space(level);
    if(level.id>1)send(w,0,{type:'visit',id:level.id});
    const before=structuredClone(w.states[level.id]);
    for(const [i,action] of actions.entries()){
      invite(w,action,i%2);
      for(let n=0;n<120&&w.pair?.phase==='meeting';n++)advance(w,1);
      assert.equal(w.pair?.phase,'active',`${level.id} / ${action}`);
      assert.ok(w.players.every(area.free));assert.equal(w.firsts[action].id,level.id);
      if(['hand','back','cradle','lean'].includes(action))send(w,0,{type:'release',serial:w.pair.serial});
      else advance(w,240);
      assert.equal(w.pair,null);
    }
    assert.deepEqual(w.states[level.id],before);assert.deepEqual(w.gifts,{});assert.deepEqual(w.notes,[]);
  }
});
test('换幕询问、剧情携带、固定乘坐、起跳不接受互动；聊天与做表情不打断',()=>{
  const w=simulator.create();send(w,0,{type:'visit',id:16});invite(w);assert.equal(w.offer,null);
  send(w,1,{type:'respond',serial:w.request.serial,yes:true});w.states[16].pig='held';
  invite(w);assert.equal(w.offer,null);w.states[16].pig='';send(w,0,{type:'jump'});
  invite(w);assert.equal(w.offer,null);advance(w);w.states[16].aboard=true;
  invite(w);assert.equal(w.offer,null);w.states[16].aboard=false;
  invite(w,'hand');answer(w,1,true);advance(w);send(w,0,{type:'emote',mood:'shy'});
  assert.equal(w.pair.action,'hand');send(w,1,{type:'visit',id:1});assert.equal(w.pair,null);
});
