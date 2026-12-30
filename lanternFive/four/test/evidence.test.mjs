import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../core/session.mjs';
import {studio,sources,eyeCamera,pickEye} from './line-of-sight.mjs';
import {Raycaster,Vector3} from 'three';
import {target} from '../../view/pick.mjs';

const sizes=[[1280,800],[390,844]];
test('第 12 幕雨滴不会抢走泥印的触点，取完物证仍可踩踏石',async()=>{
  const {evidence,sight}=await import('../view/evidence.mjs');
  const room=await studio(12,evidence),key='path',seat=0;
  const ctx=room.go(seat,key),camera=eyeCamera(ctx,sizes[1],sight(ctx)),ray=new Raycaster();
  const [w,h]=sizes[1],x=137,y=438;
  ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera);
  for(const expected of ['take2','step']){
    for(let i=0;i<=24;i++){
      room.draw(seat,key,i/24);
      assert.equal(target(ray,room.root)?.action,expected,`雨幕第 ${i} 帧`);
    }
    if(expected==='take2')room.level.apply(room.s,{seat,key,action:expected});
  }
});
test('首幕信封飘动时，衬纸的同一落点始终可拾取',async()=>{
  const {evidence,sight}=await import('../view/evidence.mjs');
  const room=await studio(1,evidence),goal={key:'steps',action:'take1'},ray=new Raycaster();
  for(const seat of [0,1])for(const size of sizes){
    const ctx=room.go(seat,goal.key),camera=eyeCamera(ctx,size,sight(ctx));
    const nodes=sources(ctx.root,goal),pt=pickEye(ctx,goal,{size,camera,nodes});
    assert.ok(pt);
    ray.setFromCamera({x:2*pt.x/size[0]-1,y:1-2*pt.y/size[1]},camera);
    for(let i=0;i<17;i++){
      room.draw(seat,goal.key,i/8);
      assert.equal(target(ray,room.root)?.action,goal.action);
    }
  }
});
test('第 27 幕短麻刷跟随船舷起伏，两席在完整一轮浮动中都能伸手取下',async()=>{
  const {evidence,sight}=await import('../view/evidence.mjs');
  const scene=await studio(27,evidence),key='stern';
  for(const seat of [0,1]){
    scene.go(seat,key);
    const samples=[];
    for(let i=0;i<=16;i++){
      const ctx=scene.draw(seat,key,i/8);
      const [brush]=sources(ctx.root,{key,action:'take1'});
      samples.push(brush.getWorldPosition(new Vector3()).y);
      assert.equal(examine(ctx,1,sight),undefined);
    }
    assert.ok(Math.max(...samples)-Math.min(...samples)>.12);
  }
});
test('第 27 幕瞄准刷柄以后，船还在晃也能抓住固定带',async()=>{
  const {evidence,sight}=await import('../view/evidence.mjs');
  const scene=await studio(27,evidence),goal={key:'stern',action:'take1'},ray=new Raycaster();
  for(const seat of [0,1])for(const size of sizes){
    const initial=scene.go(seat,goal.key),nodes=sources(scene.root,goal);
    const photo=eyeCamera(initial,size,sight(initial));
    const spot=pickEye(initial,goal,{size,camera:photo,nodes});assert.ok(spot);
    for(const entry of [0,.47,1.43]){
      const ctx=scene.draw(seat,goal.key,entry),camera=eyeCamera(ctx,size,sight(ctx));
      ray.setFromCamera({x:2*spot.x/size[0]-1,y:1-2*spot.y/size[1]},camera);
      for(let i=0;i<=16;i++){
        scene.draw(seat,goal.key,i/8);
        assert.equal(target(ray,scene.root)?.action,goal.action,`${seat} ${size} ${entry} ${i}`);
      }
    }
  }
});
function examine(ctx,i,sight){
  const {level,p,root}=ctx,f=level.story.finds[i];
  const goal={key:f.key,action:`take${i}`},nodes=sources(root,goal);
  const tag=`${level.id}-${i} ${f.name} ${p.seat}`;
  if(!nodes.length)return `${tag} 缺物件`;
  for(const size of sizes){
    const camera=eyeCamera(ctx,size,sight(ctx));
    if(!pickEye(ctx,goal,{size,camera,nodes}))return `${tag} ${size} 被遮挡`;
  }
}
test('五十幕四份物证：两席实际走到现场后，眼高相机能直接触及，收取后不再出现',async()=>{
  const {evidence,sight}=await import('../view/evidence.mjs');
  const issues=[];
  for(const level of levels){
    const scene=await studio(level.id,evidence);
    for(const [i,{key}] of level.story.finds.entries()){
      for(const seat of [0,1]){
        const error=examine(scene.go(seat,key),i,sight);
        if(error)issues.push(error);
      }
      const action=`take${i}`;
      level.apply(scene.s,{key,action,seat:1});scene.draw(1,key);
      if(sources(scene.root,{key,action}).length)issues.push(`${level.id} ${i} 仍可重复获取`);
    }
  }
  assert.deepEqual(issues,[]);
});
