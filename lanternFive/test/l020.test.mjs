import test from 'node:test';
import assert from 'node:assert/strict';
import { level, route } from '../levels/l020.mjs';
import { Raycaster, Vector3 } from 'three';
import { nearC, wideC } from './points-c.mjs';
import { viewCamera } from '../view/camera.mjs';
import { target } from '../view/pick.mjs';

function play(s, [seat, key, action]) {
  const copy = structuredClone(s);
  const page = level.inspect(s, key, seat);
  assert.deepEqual(s, copy);
  assert.ok(page.text && page.choices.some(([id]) => id === action), `${key}:${action} ${page.text}`);
  const result = level.apply(s, { seat, key, action });
  assert.ok(result);
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
  return result;
}

function deny(s, [seat,key,action]) {
  const before = structuredClone(s);
  assert.ok(!level.inspect(s,key,seat).choices.some(([id]) => id === action));
  level.apply(s, { seat,key,action });
  assert.deepEqual(s,before);
}

function until(action) {
  const s = level.initial();
  for (const step of route) {
    play(s,step);
    if (step[2] === action) return s;
  }
  assert.fail(action);
}

test('020 两侧各有物证与操作，换角存续，完成后不可重复启闸', () => {
  let s = level.initial();
  for (const step of route) {
    assert.equal(s.done,false);
    const [seat,key,action] = step;
    deny(s,[1-seat,key,action]);
    deny(s,[seat,key,'unknown']);
    play(s,step);
    s = JSON.parse(JSON.stringify(s));
  }
  assert.equal(s.done,true);
  for (const step of route) deny(s,step);
  assert.equal(level.initial().done,false);
});

test('低档磕坎、高档卷叶，中档穿口后可收回，托住后才允许接盘', () => {
  const s = level.initial();
  assert.match(play(s,[0,'rack','push']),/坎/);
  play(s,[0,'rack','high']);
  assert.match(play(s,[0,'rack','push']),/蜷/);
  play(s,[0,'rack','middle']);
  play(s,[0,'rack','push']);
  deny(s,[1,'socket','turn']);
  play(s,[0,'rack','back']);
  play(s,[0,'rack','push']);
  play(s,[0,'rack','release']);
  assert.match(play(s,[1,'socket','plant']),/跷/);
  deny(s,[1,'socket','brake']);
  play(s,[1,'socket','turn']);
  play(s,[1,'socket','plant']);
  play(s,[1,'socket','brake']);
  assert.equal(s.open,true);
});

test('绳结只在外侧可量，草茎传给塔内；单边错收能退，两结等高但偏离石坎也不能登篮', () => {
  const s = until('brake');
  assert.match(level.inspect(s,'basket',0).text,/池.*低/);
  assert.doesNotMatch(level.inspect(s,'winch',1).text,/池.*低/);
  assert.match(play(s,[0,'basket','board']),/斜/);
  play(s,[0,'basket','markPool']);
  assert.match(level.inspect(s,'winch',1).text,/池.*草茎/);
  play(s,[1,'winch','sea']);
  play(s,[1,'winch','pool']);
  play(s,[1,'winch','pool']);
  assert.match(play(s,[0,'basket','board']),/高/);
  play(s,[1,'winch','slackSea']);
  play(s,[1,'winch','slackPool']);
  play(s,[0,'basket','board']);
  assert.equal(s.aboard,true);
  deny(s,[1,'winch','pool']);
  play(s,[0,'basket','exit']);
  assert.equal(s.aboard,false);
});

test('空篮能接回翻面的落叶，落叶不影响主机关，塔顶花冠按叠压次序展开', () => {
  const s = until('brake');
  play(s,[0,'basket','leaf']);
  play(s,[1,'winch','catch']);
  assert.equal(s.leaf,2);
  deny(s,[1,'winch','haul']);
  const top = until('haul');
  assert.match(play(top,[1,'winch','lowerPetal']),/压/);
  assert.equal(top.done,false);
  play(top,[0,'basket','upperPetal']);
  play(top,[1,'winch','lowerPetal']);
  assert.equal(top.done,true);
});

test('塔内短把不泄露档位，绳到尽头会回弹，不改变绳长',()=>{
  const s=until('brake');
  const moves=()=>level.inspect(s,'winch',1).choices.map(([id])=>id);
  const both=['sea','slackSea','pool','slackPool'];
  assert.deepEqual(moves(),both);
  assert.match(play(s,[1,'winch','slackPool']),/弹/);
  assert.equal(s.pool,-1);
  play(s,[1,'winch','sea']);
  assert.deepEqual(moves(),both);
  assert.match(play(s,[1,'winch','sea']),/弹/);
  assert.equal(s.sea,1);
});

test('登篮后不再兜叶；离开特写仍留在篮内，主动下篮才恢复站位',async()=>{
  const {build}=await import('../levels/s020.mjs');
  const {root,pose,update}=build();
  const s=until('brake'),player={seat:0,item:''};
  const knob=root.getObjectsByProperty('name','摇把').at(-1);
  update({s,time:0});
  const rest=knob.rotation.z;
  play(s,[0,'basket','leaf']);
  play(s,[1,'winch','pool']);
  update({s,time:.1});
  update({s,time:.32});
  assert.notEqual(knob.rotation.z,rest);
  update({s,time:2});
  assert.equal(knob.rotation.z,rest);
  play(s,[0,'basket','board']);
  deny(s,[1,'winch','catch']);
  assert.ok(pose(s,player).y>0);
  play(s,[0,'basket','exit']);
  assert.ok(!pose(s,player));
});

const targets=wideC[20];
function pick(root,point){
  const eye=new Vector3(0,8,14);
  const ray=new Raycaster(eye,new Vector3(...point).sub(eye).normalize());
  const meshes=[];
  root.traverseVisible(n=>{if(n.isMesh)meshes.push(n)});
  let node=ray.intersectObjects(meshes,false)[0]?.object;
  while(node&&!node.userData.site)node=node.parent;
  return node?.userData.site;
}

test('四站可从主视角点击；苗盘、绳结、吊篮乘员、花冠跟随玩法状态',async()=>{
  const {build}=await import('../levels/s020.mjs');
  const {root,update,pose}=build({level});
  const draw=s=>{update({s,time:2,seat:0,key:'',dt:.016});root.updateMatrixWorld(true)};
  const obj=name=>root.getObjectByName(name);
  draw(level.initial());
  for(const site of level.sites)assert.equal(pick(root,targets[site.key]),site.key,site.key);
  const x=obj('苗盘').position.x;
  draw(until('brake'));
  assert.ok(obj('苗盘').position.x>x);
  assert.ok(obj('池结').position.y<obj('海结').position.y);
  draw(until('pool'));
  assert.equal(obj('池结').position.y,obj('海结').position.y);
  const top=until('haul');
  draw(top);
  assert.ok(pose(top,{seat:0,item:'basket'}).y>2);
  assert.ok(pose(top,{seat:0,item:''}).y>2);
  assert.ok(!pose(top,{seat:1,item:''}));
  const closed=obj('海瓣').rotation.z;
  draw(until('lowerPetal'));
  assert.notEqual(obj('海瓣').rotation.z,closed);
  root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
});

test('入座后点苗盘抬起；临海水波按帧变化',async()=>{
  const {build}=await import('../levels/s020.mjs');
  const {root,update}=build();
  const s=until('plant');
  update({s,key:'socket',time:3});
  assert.equal(root.getObjectByName('苗盘').userData.action,'lift');
  play(s,[1,'socket','lift']);
  update({s,key:'socket',time:6});
  assert.equal(root.getObjectByName('苗盘').userData.action,'turn');
  assert.equal(root.getObjectByName('潮水').material.uniforms.clock.value,6);
});

test('苗盘移开、吊篮升高后，宽屏和窄屏仍能点固定部件返回特写',async()=>{
  const {build}=await import('../levels/s020.mjs');
  const {root,update}=build();
  for(const [clientWidth,clientHeight] of [[1280,800],[844,390],[390,844],[320,660]]){
    const rig=viewCamera({clientWidth,clientHeight},{hidden:true}),s=level.initial();
    rig.resize();
    for(const step of route){
      const [seat,key,action]=step,[x,z]=level.spawn[seat];
      update({s,time:2});root.updateMatrixWorld(true);
      rig.track({level,p:{seat,item:'',x,z}},1);
      const point=new Vector3(...targets[key]),origin=rig.camera.position;
      const hit=target(new Raycaster(origin,point.clone().sub(origin).normalize()),root);
      const ndc=point.project(rig.camera),label=`${clientWidth} ${key}:${action}`;
      assert.equal(hit?.key,key,label);
      assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1,label);
      play(s,step);
    }
  }
});

test('每一步都能从公共特写相机点到实体零件',async()=>{
  const {build}=await import('../levels/s020.mjs');
  const {root,update}=build({level}),s=level.initial();
  const rig=viewCamera({clientWidth:1280,clientHeight:800},{getBoundingClientRect:()=>({left:865})});
  rig.resize();
  const missed=[];
  for(const [i,step] of route.entries()){
    const [seat,key,action]=step;
    update({s,seat,key,time:2,dt:.016});root.updateMatrixWorld(true);
    rig.track({level,p:{seat,item:key}},1);
    const point=new Vector3(...nearC[20][i]),origin=rig.camera.position;
    const hit=target(new Raycaster(origin,point.clone().sub(origin).normalize()),root);
    const ndc=point.project(rig.camera);
    if(hit?.key!==key||hit.action!==action||Math.abs(ndc.y)>1||Math.abs(ndc.x)>1){
      missed.push({action,hit,ndc});
    }
    play(s,step);
  }
  assert.deepEqual(missed,[]);
});
