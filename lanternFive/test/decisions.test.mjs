import test from 'node:test';
import assert from 'node:assert/strict';
import {byId} from '../core/session.mjs';
import {volume} from '../levels/l014.mjs';
import {collection,controls} from '../core/souvenirs.mjs';
import {newGift,play} from '../core/gifts.mjs';

function puzzle(id){
  const level=byId(id),s=level.initial();
  const use=(key,action,actor)=>{
    const seat=actor??level.sites.find(t=>t.key===key).seat??0;
    const text=level.apply(s,{key,action,seat});assert.ok(text,`${key} ${action}`);return text;
  };
  return {s,use};
}
test('秤平而不足四格不能走；撞砖可退到横槽，另一条装袋顺序也能交付',()=>{
  const {s,use}=puzzle(5);
  use('bags','cloth');use('bags','swapPan');use('bags','one');use('scale','test');
  assert.match(use('scale','lock'),/第四格/);assert.equal(s.latched,false);
  use('bags','four');use('bags','swapPan');use('bags','two');use('bags','one');use('scale','lock');
  assert.match(use('scale','hoist'),/砖/);assert.equal(s.lift,1);
  use('shaft','cross');use('scale','hoist');assert.match(use('scale','hoist'),/出口/);
  use('shaft','cross');use('scale','hoist');use('shaft','dock');assert.ok(s.done);
});
test('花根分水：先漏、再洒，回池只补失水，东杯三格不重置',()=>{
  const {s,use}=puzzle(14);use('basin','pour');assert.equal(s.pool,5);
  use('canal','plug');use('basin','recover');use('canal','bend');use('basin','pour');assert.equal(volume(s),2);
  use('basin','pour');use('buds','rise');use('buds','center');use('buds','tip');
  assert.deepEqual([s.east,s.pool,s.west,volume(s)],[3,2,0,0]);
  use('basin','recover');use('basin','pour');use('root','unveil');use('buds','west');use('buds','tip');
  assert.deepEqual([s.east,s.pool,s.west,volume(s)],[3,0,2,0]);use('root','bloom');assert.ok(s.done);
});
test('通孔叶不能照搬实叶翻面，回到错叶只退一枚',()=>{
  const {s,use}=puzzle(18);use('vane','fit');use('vane','tail1');
  for(let i=0;i<4;i++){use('sails','testWind');use('sails','flip');use('sails','testWind');use('bank','mark');use('sails','turn')}
  assert.match(use('vane','latch'),/通孔/);assert.equal(s.done,false);
  use('sails','turn');use('sails','flip');use('vane','latch');assert.ok(s.done);
});
test('两章新增闲趣可以反向发起；同一手不能代答。新纪念物能分别留下两席的动作',()=>{
  for(const key of Object.keys(collection)){
    const id=+key,g=newGift(id),{s,use}=puzzle(id),aside=`aside${id}`;
    use(aside,'startPlay',1);assert.equal(byId(id).apply(s,{key:aside,action:'joinPlay',seat:1}),'');
    use(aside,'joinPlay',0);assert.ok(byId(id).stamped(s));assert.equal(s.done,false);
    for(const seat of [1,0]){
      const [action]=controls(id,seat);
      assert.equal(play(g,1-seat,action),false);assert.ok(play(g,seat,action));
    }
    assert.deepEqual(g.turns,[1,1]);assert.ok(g.a&&g.b);
  }
});
