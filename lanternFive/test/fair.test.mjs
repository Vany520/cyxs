import test from 'node:test';
import assert from 'node:assert/strict';
import {playRoom} from './adventure.mjs';

test('031 偏孔重折，只有两枚半孔重合才过销',async()=>{
  const room=await import('../levels/l031.mjs');
  const {s,use,travel}=playRoom(room);
  use('ticket','valley');use('punch','press');use('punch','flat');
  use('turnstile','pin');assert.ok(!s.pinned);use('ticket','reset');
  travel(0);assert.ok(s.done);
});
test('032 先转了奇数格才接反齿，仍能用空挡单独校准外圈',async()=>{
  const room=await import('../levels/l032.mjs');
  const {s,use,travel}=playRoom(room,3);use('drive','next');use('clutch','reverse');
  assert.deepEqual([s.outer,s.inner],[3,0]);use('clutch','free');use('drive','prev');
  travel(3);assert.ok(s.done);
});
test('035 落网能回到同一弹板，纸翼仍在，起跳只能由怡怡自己决定',async()=>{
  const room=await import('../levels/l035.mjs');
  const {s,use,reject,travel}=playRoom(room,2);
  reject('jumpboard','leap',1);use('jumpboard','stand');use('jumpboard','leap');
  assert.equal(s.flight,1);use('landing','return');assert.ok(s.wing);travel(2);assert.ok(s.done);
});
test('038 不能替乘坐者同意、拒绝或出发；提议本身不算同意',async()=>{
  const room=await import('../levels/l038.mjs');
  const {s,reject,travel}=playRoom(room,3);
  for(const move of ['agree','decline','basket'])reject('passenger',move,0);
  reject('arm','launch',0);reject('arm','lift',0);assert.equal(s.mode,'');assert.equal(s.across,false);
  travel(3);assert.ok(s.done&&s.mode==='arm');
});
test('038 拒绝或临行改主意均可走吊篮，同样打开桥',async()=>{
  const room=await import('../levels/l038.mjs');
  for(const decision of [['decline','basket'],['agree','basket'],['basket']]){
    const {s,use,reject,travel}=playRoom(room,3);
    for(const move of decision)use('passenger',move,1);
    reject('arm','launch',0);use('arm','lift',0);assert.ok(s.across);
    travel(5);assert.ok(s.done&&s.mode==='basket');
  }
});
test('040 取图先停舱；沿原方向退轮后完整航图仍由月月保管',async()=>{
  const room=await import('../levels/l040.mjs');
  const {s,reject,travel}=playRoom(room);reject('mapcase','take',1);travel(0);
  assert.ok(s.done&&s.chart);assert.equal(s.keeper,1);
});
