import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Box3,Vector3} from 'three';
import {levels} from '../core/session.mjs';

test('每幕都有成套立体环境：背面、侧方、顶部及 Sculta 实体，五十处主景独立命名',async()=>{
  const {environment}=await import('../levels/panorama.mjs');
  const titles=new Set();
  for(const level of levels.slice(1)){
    const root=new Group(),walls=new Set();let count=0;
    const tick=environment(root,level);
    tick({time:1,calm:false,s:level.initial(),level});
    const subject=root.getObjectByName('环景');assert.ok(subject,level.id);
    subject.traverse(n=>{
      if(n.userData.wall)walls.add(n.userData.wall);
      if(n.userData.casting)count++;
      if(n.isMesh)assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),level.place);
    });
    const span=new Box3().setFromObject(subject).getSize(new Vector3());
    assert.ok(count>=2&&span.y>5&&span.z>10&&span.x>13,level.place);
    assert.ok(['south','east','west'].every(k=>walls.has(k)),level.place);
    assert.ok(subject.userData.landmark,level.place);titles.add(subject.userData.landmark);
  }
  assert.equal(titles.size,49);
});
