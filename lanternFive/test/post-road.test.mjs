import assert from 'node:assert/strict';
import test from 'node:test';
import {Raycaster,Vector3} from 'three';
import {levels,number} from '../core/session.mjs';
import {paths,nearRoutes,optional} from '../core/voyage.mjs';
import {player} from '../core/motion.mjs';
import {newGift} from '../core/gifts.mjs';
import {viewCamera} from '../view/camera.mjs';
import {target,interact} from '../view/pick.mjs';
import {postRoad,mailSpot} from '../levels/post-road.mjs';
import {roads} from '../core/post-roads.mjs';

test('信里只出现沿信出发的目的地和解锁的近路，不挤掉尚未经过的主路',()=>{
  const gifts={},w={current:1,gifts};
  assert.deepEqual(roads(w),[]);
  for(const l of levels){
    w.current=l.id;gifts[l.id]={id:l.id};
    const next=paths(w),actual=roads(w),near=nearRoutes(w);
    assert.equal(new Set(actual).size,actual.length);
    assert.ok(!actual.includes(w.current));
    const main=next.filter(i=>!optional.includes(i));
    if(main.length)assert.ok(actual.includes(main[0]));
    for(const id of near)assert.ok(actual.includes(id));
    for(const id of actual)assert.ok(next.includes(id)||near.includes(id)||!next.length&&id===1);
  }
  assert.deepEqual(roads(w),[1]);
});
test('自由选到末幕不会越过汇合，已打通的低滩近路可以双向走',()=>{
  const w={current:50,gifts:{50:{}}};
  assert.deepEqual(roads(w),[1]);
  Object.assign(w,{current:22,gifts:{20:{},21:{},22:{}}});
  assert.ok(roads(w).includes(23));assert.ok(!roads(w).includes(27));
  w.gifts[23]={};assert.ok(roads(w).includes(27));
  w.current=23;assert.ok(roads(w).includes(22));
});
function probe(ctx,spot,[width,height]){
  const view=viewCamera({clientWidth:width,clientHeight:height});view.resize();view.track(ctx,1);
  const ndc=new Vector3(...spot).project(view.camera);
  assert.ok(Math.abs(ndc.x)<.98&&Math.abs(ndc.y)<.95);
  const ray=new Raycaster();ray.setFromCamera(ndc,view.camera);
  const hit=target(ray,ctx.root);
  assert.deepEqual(hit&&interact(ctx,hit),{type:'roads'},`${ctx.level.id} 席 ${ctx.p.seat} ${width}`);
}
test('五十封来信仅通关后可见，不挡特写，两个视角和四个屏宽都能点到',async()=>{
  for(const level of levels){
    const {id}=level,{build}=await import(`../levels/s${number(id)}.mjs`);
    const {route}=await import(`../levels/l${number(id)}.mjs`);
    const {root,update}=build({level}),s=level.initial(),post=postRoad(root,id);
    const players=[0,1].map(n=>player(level,n)),gifts={[id]:newGift(id)};
    const frame={s,epoch:1,time:1,key:'',players,gifts,seat:0};
    post(frame);const mail=root.getObjectByName('沿途来信');assert.equal(mail.visible,false);
    for(const [seat,key,action] of route)level.apply(s,{seat,key,action});
    post({...frame,key:route.at(-1)[1]});assert.equal(mail.visible,false);
    for(const p of players){
      frame.seat=p.seat;frame.time+=2;update(frame);post(frame);root.updateMatrixWorld(true);
      assert.ok(mail.visible);
      const spot=mailSpot(id,p.seat),ctx={level,s,p,gifts,root};
      for(const size of [[1280,800],[390,844],[320,568],[844,390]])probe(ctx,spot,size);
    }
  }
});
