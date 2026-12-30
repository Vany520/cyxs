import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {studio,eyeCamera} from './line-of-sight.mjs';
import {apply} from './operate.mjs';
import {prepare,routeOf,closeCase} from './walk.mjs';
import {evidence,sight} from '../view/evidence.mjs';
import {target} from '../../view/pick.mjs';

async function exit(id){
  const room=await studio(id,evidence),route=await routeOf(id);
  for(const move of [...prepare(room.level.story),...route])apply(room,move);
  const [seat,key]=route.at(-1);
  assert.ok(room.s.file.ending&&!room.s.done);
  // 第一幕实际渲染在未回信时已经打开了两扇门，但通关判定仍未完成。
  if(id===1)room.s.done=true;
  const ctx=room.draw(seat,key),box=room.root.getObjectByName(id===1?'昨天':'今天');
  const note=box.getObjectByName('明天的回信');
  room.s.done=false;
  return {ctx,room,note,box};
}
for(const id of [1,50])test(`第 ${id} 幕收尾时回正能看见并直接触到信箱里的回信`,async()=>{
  const {ctx,note,box}=await exit(id);
  assert.ok(note.visible&&box.visible);
  for(const size of [[1280,800],[390,844]]){
    const camera=eyeCamera(ctx,size,sight(ctx)),ray=new Raycaster();
    const p=note.getWorldPosition(new Vector3()).project(camera);
    assert.ok(Math.hypot(p.x,p.y)<.04,`信封偏离视线中心 ${p.toArray()}`);
    for(const [x,y] of [[0,0],[-.61,.31],[.61,.31],[-.61,-.31],[.61,-.31]]){
      const spot=note.localToWorld(new Vector3(x,y,.04)).project(camera);
      ray.setFromCamera(spot,camera);
      assert.deepEqual(target(ray,ctx.root),{key:ctx.key,action:'postcard'},`信封 ${x},${y} 处被挡`);
    }
  }
});
test('檐梯放下时送出信箱，换幕回访与减少动效均直接到位',async()=>{
  const {room,box,ctx}=await exit(50);
  const at=box.position.z;
  const draw=time=>{room.draw(ctx.seat,ctx.key,time);return box.position.z};
  room.s.file.ending=false;
  const from=draw(10);
  room.s.file.ending=true;
  assert.equal(draw(11),from);const middle=draw(11.19);
  assert.ok(from<middle&&middle<at);assert.equal(draw(11.84),at);
  room.s.file.ending=false;draw(12);room.s.file.ending=true;
  assert.equal(draw(12.2),from);assert.equal(draw(),at);
  assert.equal(draw(1),at);
});
test('同一幕内双印才投递，信封滑进投口，回访或减少动效不再演一次',async()=>{
  const {room,ctx,note,box}=await exit(1);
  const [left,right,post]=closeCase(1),marks=()=>box.children.filter(n=>n.name==='星印'&&n.visible).length;
  const draw=time=>room.draw(ctx.seat,ctx.key,time);
  const at=note.position.clone();
  apply(room,left);draw(11);assert.equal(marks(),1);
  apply(room,right);draw(12);assert.equal(marks(),2);
  apply(room,post);draw(13);assert.ok(note.visible);
  draw(13.37);assert.ok(note.visible&&note.position.z<at.z);
  draw(14);assert.ok(!note.visible);assert.equal(marks(),2);
  room.draw(ctx.seat,ctx.key);assert.ok(!note.visible);
  draw(5);assert.ok(!note.visible);
});
