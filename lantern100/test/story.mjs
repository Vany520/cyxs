import {test} from 'node:test';
import assert from 'node:assert/strict';
import {objective,ghost,FPS,taskAt} from '../core/game.mjs';
import {level} from '../core/book.mjs';
import {run,finish,playOne} from './play.mjs';

function until(g,predicate){
  for(let n=0;n<48&&!predicate();n++)playOne(g,n%2);
  assert.ok(predicate(),`${g.s.id} ${g.s.stage} 未到剧情节点`);
}
const count=(g,event)=>g.events.filter(([key])=>key===event).length;
test('054 过中段换领奏，084 月先弹，怡能选择回奏分支',()=>{
  const g=run(54);assert.equal(taskAt(g.s,0).active,true);
  until(g,()=>g.s.stage===1);assert.equal(taskAt(g.s,1).active,true);
  finish(g);assert.equal(count(g,'chord'),4);
  const h=run(84);assert.equal(ghost(h.s),true);playOne(h,1);h.reach(0);
  const p=taskAt(h.s,0).task.puzzle;assert.equal(p.kind,'fork');
  h.reach(0);h.press(0,'one');h.press(0);assert.equal(h.s.stage,0);
  h.press(0,'two');h.press(0);assert.equal(h.s.stage,1);finish(h);
  assert.equal(ghost(h.s),true);
});
test('068 从浅湾记得的沙铲用来引潮，开闸后浮台不会掉回水里',()=>{
  const g=run(68);playOne(g,0);assert.equal(g.s.cats[0].item,'shovel');
  playOne(g,0);g.reach(1);assert.equal(g.s.cats[1].pad,1);
  assert.ok(count(g,'ride'));const y=g.s.cats[1].y;playOne(g,1);g.tick(420);
  assert.equal(g.s.cats[1].y,y);finish(g);assert.equal(count(g,'drain'),1);
});
test('078 两人都到车窗后必须各自收好才能发车',()=>{
  const g=run(78);until(g,()=>g.s.stage===1);g.reach(0);g.reach(0);g.reach(1);
  assert.equal(objective(g.s,0).kind,'store');g.press(0);g.tick(FPS*18);
  assert.equal(g.s.finishAt,null);assert.equal(count(g,'farewell'),0);
  assert.equal(g.s.ready[0],true);g.press(1);g.tick(FPS*3);
  assert.ok(g.s.won);assert.equal(count(g,'farewell'),1);
});
test('079 第一声可以一直等第二声，两个不同的实心掌印留到结算',()=>{
  const g=run(79);playOne(g,0);const at=g.s.marks[0];assert.ok(at);
  g.tick(FPS*24);assert.equal(at,g.s.marks[0]);assert.equal(g.s.marks[1],null);
  finish(g);assert.equal(count(g,'knock'),2);assert.ok(g.s.marks[1]>at);assert.equal(ghost(g.s),false);
});
test('080 各自成影，086 先送空车再上车，全程不抛人',()=>{
  const h=finish(run(80));assert.equal(ghost(h.s),true);
  const g=finish(run(86));const keys=g.events.map(ev=>ev[0]);
  assert.equal(keys.includes('toss'),false);assert.equal(ghost(g.s),true);
  assert.ok(keys.indexOf('emptyCar')>=0&&keys.indexOf('emptyCar')<keys.indexOf('ride'));
  assert.equal(count(g,'ride'),1);
});
test('099 支点任选顺序，两次都停在窗前，不提前合图',()=>{
  for(const i of [0,1]){
    const g=finish(run(99),i);
    assert.equal(g.s.places[0].i,i);assert.equal(ghost(g.s),true);
    assert.equal(count(g,'rejoin'),0);assert.ok(g.s.places.length>=4);
  }
});
test('100 合图恰好一次，窗台双玩偶、琴声和重逢都在合图之后',()=>{
  const g=run(100);assert.equal(ghost(g.s),true);
  until(g,()=>g.s.places.length===1);g.tick(FPS*9);assert.equal(ghost(g.s),true);
  until(g,()=>g.s.stage===1);assert.equal(ghost(g.s),false);
  until(g,()=>g.s.places.length===3);g.tick(FPS*16);assert.equal(count(g,'chord'),1);
  finish(g);assert.equal(count(g,'chord'),2);assert.equal(count(g,'rejoin'),1);
  assert.ok(g.s.t-g.s.finishAt>=FPS*3.7);assert.equal(count(g,'toss'),0);
  assert.deepEqual(g.s.places.map(o=>o.item),['map','map','pig','shark']);
  assert.equal(level(g.s.id).index,100);
});
