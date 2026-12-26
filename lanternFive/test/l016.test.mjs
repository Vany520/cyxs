import test from 'node:test';
import assert from 'node:assert/strict';
import {level,route} from '../levels/l016.mjs';
import {space,point} from '../core/path.mjs';

test('016 豆袋托起后随持有者走动转身，放回被窝后不再跟随',async()=>{
  const {build}=await import('../levels/s016.mjs');
  const scene=build({level}),s=level.initial(),pig=scene.root.getObjectByName('豆袋猪');
  for(const op of route.slice(0,7))act(s,op);
  scene.carry(s,{x:2,y:0,z:3,face:0});
  assert.ok(pig.position.z>3&&Math.abs(pig.position.x-2)<.1);
  scene.carry(s,{x:0,y:0,z:1,face:Math.PI});assert.ok(pig.position.z<1);
  act(s,[0,'pig','middle']);scene.update({s,time:1,dt:1});
  scene.carry(s,{x:2,y:0,z:3,face:0});assert.equal(pig.position.x,0);
});

test('016 床脚、床侧与竹篮间均可通行',()=>{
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
const pig=action=>[0,'pig',action];
const seam=action=>[1,'seam',action];
const core=action=>[1,'core',action];
const wood=action=>[0,'wood',action];

test('016 压夹子侧无法抻平，压右角后才张口；窄缝塞不进枕芯',()=>{
  const s=level.initial();
  act(s,pig('left'));
  act(s,seam('head'));
  assert.ok(!s.flat);
  act(s,pig('right'));
  act(s,seam('head'));
  assert.ok(s.flat);
  act(s,core('heavy'));
  assert.match(act(s,seam('outer')),/窄|缝/);
  assert.ok(!s.filled);
});

test('016 轻枕换撑失败不掉小猪，抽芯再塞，排气后才能抽舵',()=>{
  const s=level.initial();
  for(const op of [pig('right'),seam('head'),core('light'),seam('inner'),seam('vent')])act(s,op);
  assert.match(act(s,pig('lift')),/浮|翘/);
  assert.equal(s.pig,'right');
  act(s,seam('remove'));
  assert.ok(s.flat);
  act(s,core('heavy'));
  act(s,seam('inner'));
  act(s,pig('lift'));
  assert.equal(s.pig,'right');
  act(s,seam('vent'));
  act(s,pig('lift'));
  act(s,wood('up'));
  assert.ok(!s.free);
  act(s,wood('slide'));
  assert.ok(s.free&&!s.done);
  act(s,pig('middle'));
  assert.ok(s.done);
});

test('016 豆袋移走后再抽芯，失去支撑的右角卷回，重新压角能通关',()=>{
  for(const position of ['middle','left']){
    const s=level.initial();
    for(const op of route.slice(0,7))act(s,op);
    act(s,pig('middle'));
    if(position==='left')act(s,pig('left'));
    const result=act(s,seam('remove'));
    assert.equal(s.flat,false);
    assert.equal(s.filled,false);
    assert.equal(s.vented,false);
    assert.equal(s.pig,position);
    assert.match(result,/卷/);
    for(const op of [pig('right'),seam('head'),...route.slice(4)])act(s,op);
    assert.ok(s.done);
  }
});

test('016 角色分工、枕头问答和逐次换角存档',()=>{
  let s=level.initial();
  assert.deepEqual(level.inspect(s,'pig',1).choices,[]);
  act(s,seam('ask'));
  assert.match(act(s,pig('pat')),/中间/);
  assert.ok(route.length>=9);
  for(const op of route){act(s,op);s=JSON.parse(JSON.stringify(s));}
  assert.ok(s.done);
  assert.deepEqual(level.inspect(s,'wood',0).choices,[]);
  assert.equal(level.initial().free,false);
});

test('016 床角、枕芯和风舵都可直接点，玩偶与木柄移位',async()=>{
  const {build}=await import('../levels/s016.mjs');
  const {root,update}=build({level}),s=level.initial();
  const frame=(key='pig')=>update({s,time:3,dt:1,key,seat:level.sites.find(v=>v.key===key).seat});
  frame();
  const pig=root.getObjectByName('豆袋猪'),wood=root.getObjectByName('风舵');
  const start=wood.position.z;
  for(const op of route){
    const [,key,action]=op;
    frame(key);
    const tags=new Set();
    root.traverseVisible(p=>tags.add(p.userData.site+':'+p.userData.action));
    assert.ok(tags.has(`${key}:${action}`),`${key}:${action}`);
    act(s,op);frame();
    if(action==='right')assert.ok(pig.position.x>0);
  }
  assert.ok(wood.position.z>start);
  assert.equal(pig.position.x,0);
});
