import assert from 'node:assert/strict';
import {test} from 'node:test';
import {run,finish,playOne} from './play.mjs';
import {objective,ghost} from '../core/game.mjs';
import {level} from '../core/book.mjs';

test('非法关不回退；旧船号和旧告别号不触发剧情',()=>{
  for(const id of [0,101,1.3,'missing','__proto__'])assert.throws(()=>level(id));
  assert.equal(level(1).id,'open-window');
  assert.equal(level(38).event,'spin');
});
test('百叶照亮脚凳，月月要走到脚凳上才能转灯返照',()=>{
  const g=run(1),{s,press,tick}=g;
  assert.equal(objective(s,1).kind,'wait');
  press(1);tick(40);assert.deepEqual(s.open,[0,0]);
  playOne(g,0);assert.deepEqual(s.open,[0,1]);
  press(1);tick(10);assert.deepEqual(s.open,[0,1]);
  assert.equal(objective(s,1).kind,'travel');
  finish(g);assert.deepEqual(s.open,[1,1]);
});
test('拾取后还须带到被角；本人复位不清空物件和通路',()=>{
  const g=run(16);playOne(g,0);
  assert.equal(g.s.cats[0].item,'pig');assert.deepEqual(g.s.open,[0,0]);
  g.press(0,'rescue');assert.equal(g.s.cats[0].item,'pig');
  playOne(g,0);assert.deepEqual(g.s.open,[0,1]);
  g.press(1,'rescue');assert.deepEqual(g.s.open,[0,1]);
  while(!g.s.stage&&g.s.t<2000)playOne(g,1);
  assert.equal(objective(g.s,0).kind,'pick');assert.equal(objective(g.s,0).item,'pig');
  playOne(g,0);assert.equal(g.s.cats[0].item,'pig');assert.equal(objective(g.s,0).kind,'travel');
  g.press(0,'rescue');assert.equal(g.s.cats[0].item,'pig');
  finish(g);assert.ok(g.events.some(([e])=>e==='tuck'));assert.equal(g.s.cats[0].item,null);
});
test('抛接双方要到场；转圈一次，抛一次，抛钩接回一次',()=>{
  const g=run(38);playOne(g,1);assert.equal(g.s.cats[1].item,'hook');
  playOne(g,1);g.tick(210);assert.ok(!g.s.flight);assert.deepEqual(g.s.open,[0,0]);
  finish(g);
  for(const event of ['spin','toss','pull'])assert.equal(g.events.filter(([e])=>e===event).length,1);
});
test('038 抱住时两人靠拢，月月先被托起，释放和飞行之间不跳位',()=>{
  const g=run(38);playOne(g,1);playOne(g,1);playOne(g,0);
  const {s}=g;assert.equal(s.flight.name,'spin');g.tick(58);
  const [a,b]=s.cats;assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1.04);assert.ok(b.y>.16);
  while(s.flight.name==='spin')g.tick();
  const prev={...b};g.tick();assert.ok(Math.hypot(b.x-prev.x,b.y-prev.y,b.z-prev.z)<.19);
  finish(g);assert.ok(s.won);
});
test('038 落地后错挂可撤，救援不丢绳钩，不重抛人',()=>{
  const g=run(38);playOne(g,1);playOne(g,1);playOne(g,0);
  while(g.s.flight)g.tick();
  assert.equal(g.s.cats[1].pad,1);g.press(1,'two');g.press(1);assert.ok(g.s.devices[1].error);
  g.press(1,'rescue');assert.equal(g.s.cats[1].item,'hook');g.press(1,'undo');
  finish(g);assert.equal(g.events.filter(([key])=>key==='toss').length,1);
  assert.equal(g.events.filter(([key])=>key==='pull').length,1);
});
for(const id of [1,16,24,38,46])test(`样板 ${id} 换手和双人操作均可达`,()=>{
  for(const start of [0,1]){
    const g=finish(run(id),start);
    assert.equal(ghost(g.s),false);assert.equal(g.s.falls,0);
    for(const seat of [0,1])assert.ok(g.events.some(([k,i])=>k==='bridge'&&i===seat));
  }
});
