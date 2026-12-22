import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dial,weight,tune,course,rings,unfold,switches,balance,preview,device,adjust,solution} from '../core/devices.mjs';
import {run,playOne} from './play.mjs';
import {objective} from '../core/game.mjs';
import {fork,circuit,water} from '../core/choices.mjs';

const kinds=[dial(['海','湾','风'],2),weight([1,3,5],6),tune(['低','中','高'],[1,1,2]),
  switches(['甲','乙','丙'],5),course(['甲','乙','丙'],[0,1,2]),rings([3,1],4),balance(5,1),unfold([0,1,3,2]),
  fork('路口',[['左','通行','beam'],['右','关闭']],'岔路'),circuit(2,7,3,'相邻'),water([3,5],4,'潮池')];
for(const puzzle of kinds)test(puzzle.kind+' 锁定、试错、撤销与求解',()=>{
  const d=device();
  assert.equal(adjust(puzzle,d,'call'),'miss');
  const actions=solution(puzzle,d);
  assert.equal(actions.at(-1),'call');
  for(const cmd of actions.slice(0,-1)){
    const before=d.moves.slice();assert.equal(adjust(puzzle,d,cmd),'adjust');
    adjust(puzzle,d,'undo');assert.deepEqual(d.moves,before);adjust(puzzle,d,cmd);
  }
  assert.ok(preview(puzzle,d).ok);assert.equal(adjust(puzzle,d,'call'),'lock');
});
test('沙沟留住已挖的部分；伙伴不能空手做堤',()=>{
  const g=run(24);playOne(g,0);g.reach(0);g.press(0,'one');g.press(0,'three');
  assert.equal(g.s.devices[0].error,true);assert.deepEqual(g.s.devices[0].moves,[0]);
  g.press(0);g.press(1);assert.deepEqual(g.s.open,[0,0]);
  playOne(g,0);g.reach(1);assert.equal(objective(g.s,1).kind,'pick');
  g.press(1,'one');assert.equal(g.s.open[0],0);assert.equal(g.s.cats[1].item,null);
});
test('关外掉落只重置自己，不重置搭档的脚凳',()=>{
  const g=run(1);playOne(g,0);g.reach(1);const moon={...g.s.cats[1]};
  g.input[0].x=-1;g.tick(115);assert.ok(g.s.falls>0);
  assert.deepEqual(g.s.open,[0,1]);assert.equal(moon.z,g.s.cats[1].z);
  assert.equal(g.s.cats[1].pad,1);
});
