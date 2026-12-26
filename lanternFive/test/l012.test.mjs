import test from 'node:test';
import assert from 'node:assert/strict';
import {level,route} from '../levels/l012.mjs';
import {space,point} from '../core/path.mjs';

test('012 花盆沿与木轨不挡出生点及两侧站位',()=>{
  const area=space(level);
  for(const spawn of level.spawn){
    assert.ok(area.free(point(spawn)));
    for(const site of level.sites)assert.ok(area.route(point(spawn),point(site.at)),site.key);
  }
});

function act(s,[seat,key,action]){
  const before=JSON.stringify(s);
  const {choices}=level.inspect(s,key,seat);
  assert.equal(JSON.stringify(s),before);
  assert.ok(choices.some(([id])=>id===action),`${key}: ${action}`);
  return level.apply(s,{seat,key,action});
}
const rail=action=>[1,'rail',action];
const path=action=>[0,'path',action];
const spout=action=>[0,'spout',action];

test('012 伞沿偏左溅湿踏板，轨闩没开；排水后可再过',()=>{
  const s=level.initial();
  act(s,rail('left'));
  assert.match(act(s,path('step')),/湿|溅/);
  assert.equal(s.wet,true);
  act(s,rail('next'));
  assert.equal(s.cart,0);
  act(s,rail('right'));
  assert.equal(s.wet,false);
  act(s,path('step'));
  act(s,path('press'));
  act(s,rail('next'));
  act(s,rail('back'));
  assert.ok(s.latched);
  assert.equal(s.cart,0);
  assert.equal(s.crossed,1);
});

test('012 槽嘴错向能在已搭好伞槽时纠正，水斗装满后留位',()=>{
  const s=level.initial();
  for(const op of [rail('right'),path('step'),path('press'),rail('next'),path('step'),
    spout('ditch'),rail('next'),rail('left')])act(s,op);
  assert.match(act(s,spout('raise')),/泡/);
  assert.equal(s.done,false);
  assert.ok(s.raised);
  act(s,spout('bucket'));
  assert.ok(s.done);
  assert.deepEqual(level.inspect(s,'spout',0).choices,[]);
});

test('012 怡怡已在踏石上时翻错伞沿，踏板沉底不能锁闩',()=>{
  const s=level.initial();
  act(s,rail('right'));
  act(s,path('step'));
  act(s,rail('left'));
  assert.equal(s.wet,true);
  assert.ok(!level.inspect(s,'path',0).choices.some(([a])=>a==='press'));
  act(s,rail('right'));
  act(s,path('press'));
  assert.ok(s.latched);
});

test('012 升降短槽不改变短嘴方向，未转向时不误报通往右沟',()=>{
  const s=level.initial();
  for(const op of route.slice(0,5))act(s,op);
  act(s,spout('raise'));
  const result=act(s,spout('lower'));
  assert.equal(s.mouth,'');
  assert.equal(s.raised,false);
  assert.doesNotMatch(result,/右沟|左斗/);
  assert.match(result,/放低|落回/);
  for(const op of route.slice(5))act(s,op);
  assert.ok(s.done);
});

test('012 保持左低坡往返第二、三道，踏板随落水位置沉浮',()=>{
  const s=level.initial();
  for(const op of route.slice(0,8))act(s,op);
  assert.equal(s.wet,false);
  act(s,rail('back'));
  assert.equal(s.wet,true);
  assert.ok(s.latched);
  act(s,rail('next'));
  assert.equal(s.wet,false);
  act(s,spout('raise'));
  assert.ok(s.done);
});

test('012 分工、闲趣和逐次换角存档',()=>{
  let s=level.initial();
  assert.deepEqual(level.inspect(s,'rail',0).choices,[]);
  act(s,path('spin'));
  assert.match(act(s,rail('knock')),/鼓/);
  assert.ok(route.length>=9);
  for(const op of route){act(s,op);s=JSON.parse(JSON.stringify(s));}
  assert.ok(s.done);
  assert.equal(level.initial().crossed,0);
});

test('012 立体部件随推伞、换坡、停雨真实改变',async()=>{
  const {build}=await import('../levels/s012.mjs');
  const {root,update}=build({level}),s=level.initial();
  const frame=()=>update({s,time:3,dt:1,key:'rail',seat:1});
  frame();
  const cart=root.getObjectByName('伞车'),rain=root.getObjectByName('檐雨');
  const start=cart.position.z;
  assert.ok(rain.visible);
  const tags=new Set();
  root.traverse(p=>tags.add(p.userData.site+':'+p.userData.action));
  for(const [,key,action] of route){
    assert.ok(tags.has(`${key}:${action}`),`${key}:${action}`);
    const seat=key==='rail'?1:0;
    act(s,[seat,key,action]);frame();
  }
  assert.ok(cart.position.z<start);
  assert.equal(rain.visible,false);
});
