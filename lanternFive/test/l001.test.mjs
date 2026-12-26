import {test} from 'node:test';
import assert from 'node:assert/strict';
import {level,route} from '../levels/l001.mjs';

function play(s,...moves){
  return moves.map(([seat,key,action])=>{
    const before=structuredClone(s);
    const page=level.inspect(s,key,seat);
    assert.deepEqual(s,before);
    assert.ok(page.choices.some(([id])=>id===action),`${key} ${action} ${page.text}`);
    const message=level.apply(s,{seat,key,action});
    assert.ok(message);
    assert.deepEqual(s,JSON.parse(JSON.stringify(s)));
    return message;
  }).at(-1);
}

test('001 前后顺序可换，反纸与错灯能独立纠正，开扣后灯座自锁',()=>{
  const s=level.initial();
  play(s,[1,'paper','reverse'],[0,'steps','receive'],[0,'lamp','near']);
  assert.match(play(s,[1,'paper','open']),/铆钉|光点/);
  play(s,[0,'lamp','middle']);
  assert.match(play(s,[1,'paper','open']),/重影|缺角/);
  play(s,[1,'paper','flip'],[1,'paper','open']);
  assert.ok(s.open);
  assert.equal(level.inspect(s,'lamp',0).choices.length,0);
  assert.equal(s.done,false);
});

test('001 先踩高影无效，短影踩稳后不掉落，保留划痕与闲趣',()=>{
  const s=level.initial();
  play(s,[0,'fog','circle'],[1,'fog','ears'],[0,'steps','receive'],[0,'steps','chalk']);
  play(s,[0,'lamp','middle'],[1,'paper','front'],[1,'paper','open']);
  play(s,[1,'paper','upper'],[1,'paper','lower']);
  assert.match(play(s,[0,'steps','long']),/高|长|够/);
  play(s,[0,'steps','short']);
  assert.equal(s.climb,1);
  assert.ok(!level.inspect(s,'paper',1).choices.some(([id])=>id==='lower'));
  assert.match(play(s,[0,'steps','long']),/低|平|矮/);
  play(s,[1,'paper','upper'],[0,'steps','long'],[0,'steps','bolt']);
  assert.ok(s.done && s.chalk && s.fog==='ears');
});

test('001 接到来信才有针眼，灰上留粉踩稳，独立灯点不会被合批',async()=>{
  const {build}=await import('../levels/s001.mjs');
  const s=level.initial(),v=build({level});
  play(s,[0,'lamp','near'],[1,'paper','reverse']);
  const draw=()=>v.update({s,key:'paper',seat:1,time:1,dt:1});
  draw();
  const pins=v.root.getObjectByName('两处针眼');
  assert.equal(pins.visible,false);
  play(s,[0,'steps','receive']);draw();
  assert.ok(pins.visible);
  assert.equal(pins.children.length,2);
  const gap=()=>pins.children[1].position.x-pins.children[0].position.x;
  const near=gap();
  assert.ok(v.root.getObjectByName('描图纸面').scale.y<0);
  play(s,[1,'paper','flip'],[0,'lamp','middle']);draw();
  assert.ok(near>gap() && gap()>0);
  assert.ok(v.root.getObjectByName('描图纸面').scale.y>0);
  play(s,[1,'paper','open'],[1,'paper','lower']);
  assert.match(play(s,[0,'steps','short']),/滑/);
  assert.equal(s.climb,0);
  play(s,[0,'steps','chalk'],[0,'steps','short']);
  assert.equal(s.climb,1);
});

test('001 只允许指定角色操作，完成后不能再改纸和门',()=>{
  const s=level.initial();
  for(const [seat,key,action] of route){
    const before=structuredClone(s);
    level.apply(s,{seat:1-seat,key,action});
    assert.deepEqual(s,before);
    play(s,[seat,key,action]);
  }
  assert.equal(s.done,true);
  for(const [seat,key] of route)assert.equal(level.inspect(s,key,seat).choices.length,0);
});

test('001 灯窝、纸、两扇叶片、影阶、门销都可直接点，开门后信已收好',async()=>{
  const {build}=await import('../levels/s001.mjs');
  const v=build({level});
  const s=level.initial();
  for(const [seat,key,action] of route){
    v.update({s,time:1,dt:.1,seat,key});
    const targets=[];
    v.root.traverseVisible(n=>{if(n.userData.site===key)targets.push(n.userData.action)});
    assert.ok(targets.includes(action),`${key} ${action}`);
    play(s,[seat,key,action]);
  }
  v.update({s,time:2,dt:1,seat:0,key:'steps'});
  assert.ok(!v.root.getObjectByName('明天的来信').visible);
  assert.ok(v.root.getObjectByName('左门扇').rotation.y>1);
});
