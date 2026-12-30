import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {byId} from '../core/session.mjs';
import * as lens from '../view/eyes.mjs';

test('第一人称贴近同伴时让出纸面，分开、登高或切换全景后恢复同伴',()=>{
  const models=[new T.Group(),new T.Group()];
  for(const model of models)new T.Group().add(model);
  const ctx={models,firstPerson:true,p:{seat:0}};
  const at=new T.Vector3(2.81,1.415,-1.2),friend=models[1].parent;
  friend.position.set(2.81,0,-1.2);
  const shown=()=>{lens.frameActors(ctx,at);return models.map(m=>m.visible)};
  assert.deepEqual(shown(),[false,false]);
  friend.position.x+=.48;assert.deepEqual(shown(),[false,false]);
  friend.position.x+=.73;assert.deepEqual(shown(),[false,true]);
  friend.position.set(2.81,2.18,-1.2);assert.deepEqual(shown(),[false,true]);
  ctx.p.seat=1;models[0].parent.position.set(1,0,0);assert.deepEqual(shown(),[true,false]);
  ctx.firstPerson=false;assert.deepEqual(shown(),[true,true]);
  assert.deepEqual(at.toArray(),[2.81,1.415,-1.2]);
});

test('把器具拖至远角时，袖口不离腕，袖根始终延至画面外',async()=>{
  const {fitSleeve}=await import('../view/grip.mjs');
  const hand=new T.Group(),sleeve=new T.Group();hand.add(sleeve);
  for(const aspect of [390/844,1280/800,568/320]){
    const camera=new T.PerspectiveCamera(79,aspect,.022,140);
    camera.position.set(-1,2,6);camera.rotation.set(.38,-1.61,0,'YXZ');camera.updateMatrixWorld();
    for(const x of [-.89,0,.89])for(const y of [-.81,.1,.81]){
      const ray=new T.Raycaster();ray.setFromCamera({x,y},camera);
      ray.ray.at(.21,hand.position);hand.quaternion.copy(camera.quaternion);hand.rotateZ(.41);hand.scale.setScalar(.025);
      fitSleeve(camera,sleeve,x);
      const wrist=hand.localToWorld(new T.Vector3(0,-.14,0));
      assert.ok(sleeve.localToWorld(new T.Vector3(0,.5,0)).distanceTo(wrist)<1e-5);
      const edge=sleeve.localToWorld(new T.Vector3(0,-.5,0)).project(camera);
      assert.ok(edge.y< -1.15&&edge.z>0&&edge.z<1);
    }
  }
});
test('相机能跨过背面并完整复位；第一人称每席独立，抬头不能翻倒',async()=>{
  const {look}=await import('../view/eyes.mjs');
  const a=look(),b=look();
  a.drag(0,1e4);assert.ok(a.pitch>0&&a.pitch<Math.PI/2);
  a.drag(Math.PI/a.speed,0);assert.ok(Math.cos(a.yaw)<-.999);
  a.drag(Math.PI/a.speed,0);assert.ok(Math.cos(a.yaw)>.999);
  assert.equal(b.yaw,0);a.reset();assert.equal(a.yaw,0);
});
test('第一人称在角色眼高，对准各幕物件；镜头不篡改世界坐标',async()=>{
  const {aim,eyes}=await import('../view/eyes.mjs');
  const camera=new T.PerspectiveCamera(60,1,.03,140),front=new T.Vector3();
  for(let id=1;id<=50;id++)for(const site of byId(id).sites){
    const p={x:site.at[0],z:site.at[1],seat:0,hop:0},at=eyes(p,0),d=new T.Vector3(...site.focus).sub(at);
    const ray=aim(at,site.focus);
    camera.rotation.set(-ray.pitch,ray.yaw,0,'YXZ');camera.getWorldDirection(front);
    assert.ok(front.dot(d.normalize())>.9,`${id} ${site.key}`);
    assert.equal(at.x,site.at[0]);assert.equal(at.z,site.at[1]);assert.ok(at.y>1.3&&at.y<1.6);
  }
});
