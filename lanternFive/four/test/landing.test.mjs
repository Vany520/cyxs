import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {immersion} from '../view/perspective.mjs';
import {eyes} from '../view/eyes.mjs';
import {byId} from '../core/session.mjs';
import {build} from '../levels/s001.mjs';

const level=byId(1),seat=0,place=level.sites.find(t=>t.key==='steps');
const {pose}=build({});
const tick=1/60,tolerance=.00001;
function fixture(t){
  const rig={camera:new PerspectiveCamera(),get yaw(){return 0}};
  const game={classList:{contains:k=>k==='firstPerson'}};
  const old={location:globalThis.location,document:globalThis.document};
  globalThis.location={hash:'#eyes'};
  globalThis.document={getElementById:key=>key==='game'?game:null};
  t.after(()=>{Object.assign(globalThis,old)});
  immersion(rig);
  const root=new Group(),box=new Group(),letter=new Group();
  root.add(box);box.add(letter);box.name='昨天';letter.name='明天的回信';
  letter.position.set(3.62,1.83,-5.207);
  const p={x:place.at[0],z:place.at[1],item:place.key,seat,hop:0};
  const s={climb:2,file:{ending:false,found:[0,1,0,1]}};
  const high=pose(s,p),parent=new Group(),head=new Group();
  parent.add(head);parent.position.copy(high);
  const track=(time,calm=false)=>{
    rig.track({p,s,root,level,models:[head],time,calm},tick);
    return {at:rig.camera.position.clone(),dir:rig.camera.getWorldDirection(new Vector3())};
  };
  const unlock=()=>{s.file.ending=true;s.done=true};
  return {rig,parent,track,unlock,p,high,letter};
}
test('第二级踏板切到第一人称，用实际落脚点而非尚未停稳的角色位置',t=>{
  const {track,parent,high,p}=fixture(t);
  parent.position.x-=.61;parent.position.y-=.22;
  const {at,dir}=track(0),goal=new Vector3(4.259,2.044,-4.208);
  assert.ok(at.distanceTo(eyes({...p,...high},high.y))<tolerance);
  assert.ok(dir.dot(goal.sub(at).normalize())>.9999);
});
test('下阶途中拖动只接管转头，移动不瞬移，也不抢回视线',t=>{
  const {track,unlock,rig,p,parent}=fixture(t);
  track(0);unlock();track(tick);
  parent.position.set(p.x,0,p.z);
  const before=track(.15);rig.drag(-126,-38);const next=track(.15+tick),end=track(1);
  assert.ok(before.at.distanceTo(next.at)<.2);
  assert.ok(before.dir.distanceTo(next.dir)>.3);
  assert.ok(end.dir.distanceTo(next.dir)<tolerance);
  assert.ok(end.at.distanceTo(eyes(p))<tolerance);
});
test('减少动效时一步落到地面，后续模型缓动不会带走准心',t=>{
  const {track,unlock,parent,p,letter}=fixture(t);
  track(0,true);unlock();const first=track(tick,true);
  parent.position.set(p.x,0,p.z);const settled=track(.5,true);
  assert.ok(first.at.distanceTo(eyes(p))<tolerance);
  assert.ok(settled.at.distanceTo(first.at)<tolerance);
  assert.ok(settled.dir.dot(letter.position.clone().sub(settled.at).normalize())>.9999);
});
