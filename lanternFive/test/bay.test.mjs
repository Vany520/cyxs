import assert from 'node:assert/strict';
import test from 'node:test';
import * as sand from '../levels/l024.mjs';
import * as chart from '../levels/l026.mjs';
import * as pier from '../levels/l027.mjs';
import * as ship from '../levels/l028.mjs';
import * as echo from '../levels/l029.mjs';
import * as port from '../levels/l030.mjs';
import {playRoom} from './adventure.mjs';

test('024 漫过东沟的潮不能露出白贝；退潮保留原沟',()=>{
  const {s,use,reject,travel}=playRoom(sand,2);
  use('dunes','cut2');use('weir','flood');use('shellbed','take');
  assert.equal(s.pearl,false);reject('dunes','cut2',0);use('weir','drain');assert.equal(s.sand,7);
  use('dunes','cut2');travel(2);assert.ok(s.done);
});
test('026 风吹走的图落在接盘，可捞回再取；挡住光时看不见暗礁',()=>{
  const {s,use,travel}=playRoom(chart);use('postbox','open');use('postbox','take');
  assert.equal(s.map,2);use('postbox','rescue');assert.deepEqual(s,chart.level.initial());
  travel(0,7);use('chart','turn');assert.ok(!s.turned);travel(7);assert.ok(s.done);
});
test('027 错缆不能进尾环，退两桩后从第一圈恢复',()=>{
  const {s,use,travel}=playRoom(pier,4);use('bollards','tie2');use('bollards','tie3');use('stern','catch');
  assert.equal(s.eye,false);for(let i=0;i<2;i++)use('bollards','undo');
  assert.equal(s.line,'1');travel(4);assert.ok(s.done);
});
test('028 交替先划，可提桨；横流偏航不会抹掉此前灯门',()=>{
  const {s,use,reject,travel}=playRoom(ship,6);assert.equal(s.gate,2);
  reject('starboard','skim',1);use('port','dig');reject('port','skim',0);
  use('port','undo');assert.equal(s.oar,0);use('port','skim');use('starboard','skim');
  assert.deepEqual([s.gate,s.miss,s.oar],[2,1,0]);travel(6);assert.ok(s.done);
});
test('029 静音查看宽窄刻痕，短波可消去重录',()=>{
  const {s,use,travel}=playRoom(echo,6);use('echo','wide');use('echo','reply');
  assert.equal(s.echoed,false);assert.match(echo.level.inspect(s,'echo',1).text,/宽、窄、宽/);
  use('echo','undo');travel(6);assert.ok(s.done);
});
test('030 灯从船上移到中架后吃水少三格，必须补重',()=>{
  const {s,use,travel}=playRoom(port,4);assert.equal(port.draft(s),7);travel(4,7);
  assert.equal(port.draft(s),4);use('pier','land');assert.equal(s.bridge,false);
  travel(7);assert.ok(s.done);assert.equal(port.draft(s),6);
});
