import test from 'node:test';
import assert from 'node:assert/strict';
import {playRoom} from './adventure.mjs';

test('041 短脚倒插可以拔回，横杆不会锁死',async()=>{
  const room=await import('../levels/l041.mjs');
  const {s,use,travel}=playRoom(room,1);use('feet','deep');use('ridge','lean');
  assert.equal(s.fixed,false);use('feet','pull');travel(1);assert.ok(s.done);
});
test('043 两长两短借一个空位换边，不能从另一席移动夹子',async()=>{
  const room=await import('../levels/l043.mjs');
  const {s,reject,travel}=playRoom(room,1);reject('long','step',1);travel(1);
  assert.equal(s.line,'SS_LL');assert.ok(s.done);
});
test('044 只有两个人都愿意才留下游戏内合影，任意一人可只选窗景',async()=>{
  const room=await import('../levels/l044.mjs');
  for(const a of ['portrait','view'])for(const b of ['portrait','view']){
    const {s,use,reject,travel}=playRoom(room,6);
    reject('frame','portrait',1);reject('mirror','portrait',0);reject('shutter','print',1);
    use('frame',a);use('mirror',b);travel(8);
    assert.equal(s.people,a==='portrait'&&b==='portrait');assert.ok(s.done);
  }
});
test('046 从重端先松，玩偶只落兜网，托回仍能完整接住',async()=>{
  const room=await import('../levels/l046.mjs');
  const {s,use,travel}=playRoom(room,2);use('clips','nose');assert.ok(s.net);
  use('cradle','raise');assert.equal(s.net,false);travel(2);assert.ok(s.done&&s.held);
});
test('047 布角透光后才能折窗，两种顺序都能对上五个亮格',async()=>{
  const room=await import('../levels/l047.mjs');
  for(const first of ['over','across']){
    const {s,use,reject,travel}=playRoom(room);reject('pleat',first,1);travel(0,2);
    use('pleat',first);use('pleat','press');assert.equal(s.pressed,false);
    use('pleat',first==='over'?'across':'over');travel(4);assert.ok(s.done);
  }
});
test('049 可复现日影只由板角和瓦片决定，时间不参与判定',async()=>{
  const room=await import('../levels/l049.mjs');
  const {s,travel}=playRoom(room);travel(0);assert.ok(s.done);
  assert.equal(room.shadow(s),room.shadow({...s,elapsed:1e6}));
});
test('050 托架未接重量不能松手，灯箱下放后内芯仍不亮',async()=>{
  const room=await import('../levels/l050.mjs');
  const {s,reject,travel}=playRoom(room,4);reject('ramp','unfold',0);travel(4);
  assert.ok(s.done&&s.sealed&&s.ladder);assert.equal(s.core,false);
  assert.doesNotMatch(room.level.ending,/寄出回信|寄件人是|内芯亮了/);
});
