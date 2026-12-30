import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../core/session.mjs';
import {Raycaster} from 'three';
import {target} from '../../view/pick.mjs';
import {sight,evidence} from '../view/evidence.mjs';
import {prepare,routeOf} from './walk.mjs';
import {studio,eyeCamera} from './line-of-sight.mjs';
import {audit,apply} from './operate.mjs';

const expectedSteps=526;
const breezy=[
  {id:20,action:'test',point:[827,279],screen:[1280,800]},
  {id:44,action:'hook',point:[354,324],screen:[390,844]}
];
for(const {id,action,point:[x,y],screen} of breezy){
  test(`${id} 风起时仍摸得到固定的${id===20?'风口':'布耳'}`,async()=>{
    const room=await studio(id,evidence),route=await routeOf(id);
    const index=route.findIndex(move=>move[2]===action),[seat,key]=route[index];
    for(const move of [...prepare(room.level.story),...route.slice(0,index)])apply(room,move);
    const ctx=room.go(seat,key),camera=eyeCamera(ctx,screen,sight(ctx)),ray=new Raycaster();
    ray.setFromCamera({x:2*x/screen[0]-1,y:1-2*y/screen[1]},camera);
    const span=4.7,samples=108;
    for(let i=0;i<=samples;i++){
      room.draw(seat,key,i*span/samples);
      assert.equal(target(ray,room.root)?.action,action,`${id} 第 ${i} 帧`);
    }
  });
}
for(const size of [[1280,800],[390,844]]){
  test(`五十幕主机关从眼高可转头直接操作 ${size.join('x')}`,async()=>{
    const checks=[];
    for(const {id} of levels)checks.push(...await audit(id,size));
    assert.equal(checks.length,expectedSteps);
    assert.deepEqual(checks.filter(r=>!r.spot),[]);
  });
}
