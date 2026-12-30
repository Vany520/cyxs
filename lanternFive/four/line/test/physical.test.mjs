import test from 'node:test';
import assert from 'node:assert/strict';
import {model,reach,lens} from './viewpoints.mjs';
import {play,walkthrough} from './runbook.mjs';

test('拨动一个真实手柄只移动这根杆，联动的是灯',async()=>{
  const {level,s,draw,root}=await model(1);
  for(const move of walkthrough(level).slice(0,8))play(level,s,move);
  const angles=()=>['west','middle','east'].map(id=>root.getObjectByName(id).rotation.x);
  draw(0,'signal');const before=angles();
  play(level,s,[0,'signal','west']);draw(0,'signal');
  assert.equal(s.lights,4);assert.notEqual(angles()[0],before[0]);
  assert.deepEqual(angles().slice(1),before.slice(1));
  for(let lights=0;lights<8;lights++){
    s.lights=lights;const ctx=draw(0,'signal');
    for(const lever of ['west','middle','east'])assert.ok(reach(ctx,lever,[320,720]),`${lights} ${lever}`);
  }
});
test('纸上邮车前后轴随车程转动，轮轴不能偏离车厢',async()=>{
  const {level,s,draw,root}=await model(5);
  const van=root.getObjectByName('末班邮差');
  draw(0,'map');
  const rear=van.getObjectByName('rear'),front=van.getObjectByName('front');
  const initial=rear.position.clone(),zero=rear.rotation.z;
  for(const move of walkthrough(level).slice(0,-1))play(level,s,move);
  draw(0,'map',24);
  assert.ok(s.delivered);assert.notEqual(rear.rotation.z,zero);
  assert.equal(rear.rotation.z,front.rotation.z);
  assert.deepEqual(rear.position,initial);assert.ok(initial.x<0&&front.position.x>0);
});
test('未对证和未到岗时，现场能解释原因且不会代替同伴执行',async()=>{
  const {level,s}=await model(1);
  const contact={key:'signal',action:'west'};
  assert.match(level.observation(s,contact,0),/夹|线路|图|纸/);
  for(const move of walkthrough(level).slice(0,8))play(level,s,move);
  assert.match(level.observation(s,contact,1),/怡怡/);
  assert.equal(level.apply(s,{...contact,seat:1}),'');
  assert.equal(s.lights,7);
});
for(const [i,early] of ['turn','prime','gust','slide','pivot'].entries()){
  test(`第 ${i+1} 幕可以先调试自己的设备，对证前仍不能开启终点`,async()=>{
    const {level,s}=await model(i+1);
    const [seat,key,a]=walkthrough(level).find(m=>m[2]===early);
    const n=level.story.finds.findIndex(f=>f.key===key);
    const allowed=who=>level.inspect(s,key,who).choices.some(([id])=>id===a);
    assert.equal(allowed(seat),false);
    play(level,s,[seat,key,`take${n}`]);
    assert.equal(allowed(1-seat),false);assert.equal(allowed(seat),true);
    play(level,s,[seat,key,a]);
    const lock=level.story.lock;
    assert.equal(level.apply(s,{seat:0,key:lock.key,action:lock.action}),'');
    assert.ok(!s.done&&!s.file.ending);
  });
}
test('竖屏能看到起点、终点和四个站的整张邮路，发车人也看得到运行中的车',async()=>{
  const {draw,root}=await model(5);
  const cam=lens(draw(0,'map'),[360,800]);
  const chart=root.getObjectByName('纸上的灯港');
  const extent=chart.position.clone();
  for(const x of [-2.36,2.36])for(const y of [-.4,3.2]){
    const pt=chart.localToWorld(extent.set(x,y,.18)).project(cam);
    assert.ok(Math.abs(pt.x)<.98&&pt.y<.75,pt.toArray());
  }
  assert.ok(root.getObjectByName('放车回显')?.getObjectByName('末班邮差'));
});
