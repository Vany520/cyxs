import {test} from 'node:test';
import assert from 'node:assert/strict';
import {level,route} from '../levels/l004.mjs';

function move(s,seat,key){
  return (...actions)=>actions.map(action=>{
    const snapshot=structuredClone(s);
    const page=level.inspect(s,key,seat);
    assert.deepEqual(s,snapshot);
    assert.ok(page.choices.some(([id])=>id===action),`${key} ${action} ${page.text}`);
    return level.apply(s,{seat,key,action});
  }).at(-1);
}

test('004 双面隔离，未点灯不泄露轮廓，错片可反向调，试绳不抽书',()=>{
  const s=level.initial();
  const paper=move(s,0,'sketch'),screen=move(s,1,'screen'),cords=move(s,1,'cord');
  assert.doesNotMatch(JSON.stringify(level.inspect(s,'screen',1)),/月牙|钟|圆形|方形/);
  assert.doesNotMatch(JSON.stringify(level.inspect(s,'sketch',0)),/绳|结|幕/);
  paper('send','light');
  screen('left','left','right');
  assert.equal(s.left,2);
  screen('left','left','fit2');
  cords('test1');
  assert.equal(s.row,0);
  assert.equal(s.probe,1);
  assert.equal(s.fit,2);
});

test('004 错排空钟能重选，错书不掉签，抽出钟舌前不能按，闲趣能来回传',()=>{
  const s=level.initial();
  const paper=move(s,0,'sketch'),screen=move(s,1,'screen');
  const cords=move(s,1,'cord'),books=move(s,0,'books');
  paper('pie','light','send');
  screen('plate','left','right','fit1','fit2');
  assert.equal(s.snack,2);
  cords('test1','pull','tag');
  assert.match(books('bell'),/空/);
  assert.equal(s.book,false);
  cords('release','test2','pull','tag');
  books('leaf');
  assert.ok(s.tag && !s.book);
  assert.equal(Math.abs(s.bump),2);
  const pulse=s.bump;
  books('leaf');
  assert.equal(s.bump,-pulse);
  books('bell');
  assert.equal(s.book,true);
  assert.ok(!level.inspect(s,'cord',1).choices.some(([id])=>id==='release'));
  cords('press');books('bolt');
  assert.equal(s.done,true);
});

test('004 轮换角色途中真实状态可序列化，拒绝错人，落定不可回滚',()=>{
  let s=level.initial();
  for(const [seat,key,action] of route){
    const before=structuredClone(s);
    level.apply(s,{seat:1-seat,key,action});
    assert.deepEqual(s,before);
    assert.ok(move(s,seat,key)(action));
    s=JSON.parse(JSON.stringify(s));
  }
  assert.ok(s.done);
  for(const [seat,key] of route)assert.equal(level.inspect(s,key,seat).choices.length,0);
});

test('004 柜后看不到封面或背墙，未点灯没有图案，所有主操作有实物',async()=>{
  const {build}=await import('../levels/s004.mjs');
  const v=build({level});
  const s=level.initial();
  v.update({s,time:0,dt:.1,seat:1,key:'screen'});
  for(const name of ['三行投影','柜前','书廊背墙'])assert.equal(v.root.getObjectByName(name).visible,false);
  for(const [seat,key,action] of route){
    v.update({s,time:1,dt:.1,seat,key});
    const targets=[];
    v.root.traverseVisible(n=>{if(n.userData.site===key)targets.push(n.userData.action)});
    assert.ok(targets.includes(action),`${key} ${action}`);
    assert.equal(v.root.getObjectByName('柜前').visible,seat===0);
    assert.equal(v.root.getObjectByName('柜背').visible,seat===1);
    move(s,seat,key)(action);
  }
  v.update({s,time:3,dt:1,seat:0,key:'books'});
  assert.ok(v.root.getObjectByName('夹层入口').visible);
});

test('004 月月出生能看见整面柜背，仅本地玩家走到远端受阻时剖低',async()=>{
  const {build}=await import('../levels/s004.mjs');
  const {root,update}=build({level});
  const s=level.initial(),players=level.spawn.map(([x,z],seat)=>({x,z,seat}));
  const visible=name=>root.getObjectByName(name).visible;
  const look=(seat,key='')=>update({s,time:1,dt:.1,seat,key,players});
  look(1);
  assert.ok(visible('活动书柜')&&visible('柜背')&&!visible('柜前')&&!visible('书廊背墙'));
  assert.ok(players[0].x<=-4.5&&players[1].x>=4.6);
  look(0);
  assert.ok(visible('活动书柜')&&visible('柜前')&&!visible('柜背')&&visible('书廊背墙'));
  for(const seat of [0,1]){
    const p=players[seat];
    p.z=seat?2:-2;p.x=4.72;look(seat);
    assert.ok(!visible('低剖面'));
    p.x=0;look(seat);
    assert.ok(visible('低剖面')&&!visible('活动书柜'));
    look(seat,seat?'screen':'sketch');
    assert.ok(!visible('低剖面')&&visible('活动书柜'));
    p.z=-p.z;look(seat);
    assert.ok(!visible('低剖面'));
  }
});
