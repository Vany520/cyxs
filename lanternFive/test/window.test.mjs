import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {build} from '../levels/s001.mjs';
import {levels,game} from '../core/session.mjs';
import {newGift,play} from '../core/gifts.mjs';
import {target,interact} from '../view/pick.mjs';
import {viewCamera} from '../view/camera.mjs';

test('回到拱窗只出现已获得的挂件，重访不复制，两种屏幕能点中实物',()=>{
  const {root,update}=build({}),w=game.create(),level=levels[0];
  const ctx={level,p:w.players[0],s:w.states[1],root,gifts:w.gifts};
  const draw=()=>{update({...ctx,time:0,players:w.players});root.updateMatrixWorld(true)};
  draw();assert.equal(interact(ctx,{gift:4}),null);
  for(const {id} of levels){
    w.gifts[id]=newGift(id);draw();draw();
    const hooks=[];root.traverseVisible(n=>{if(n.userData.gift)hooks.push(n)});
    assert.equal(hooks.length,Math.min(5,Object.keys(w.gifts).length));
    assert.equal(hooks.length,new Set(hooks.map(n=>n.userData.gift)).size);
    for(const [clientWidth,clientHeight] of [[1280,800],[390,844]]){
      const rig=viewCamera({clientWidth,clientHeight},{});rig.resize();rig.track(ctx,1);
      for(const node of hooks){
        const gift=node.userData.gift,point=node.getWorldPosition(new Vector3());
        const ndc=point.clone().project(rig.camera);
        assert.ok(Math.abs(ndc.x)<.96&&Math.abs(ndc.y)<.96);
        const ray=new Raycaster(rig.camera.position,point.sub(rig.camera.position).normalize());
        assert.deepEqual(target(ray,root),{gift},String(gift));
        assert.deepEqual(interact(ctx,{gift}),{type:'gift',id:gift});
      }
    }
  }
  for(const {id} of levels){
    assert.ok(play(w.gifts[4],0,`pin:${id}`));draw();
    const wire=[];root.traverseVisible(n=>{if(n.userData.gift)wire.push(n.userData.gift)});
    assert.equal(wire.length,5);assert.ok(wire.includes(id));
  }
});
test('塞纸、撑伞、顶枕、拉绳后小物件随同一个礼物变形，不修改机关',()=>{
  const {root,update}=build({}),w=game.create(),s=w.states[1],before=structuredClone(s);
  const draw=()=>update({s,gifts:w.gifts,time:1,dt:.1});
  for(const id of [1,4,12,16,20])w.gifts[id]=newGift(id);
  draw();const plug=root.getObjectByName('书铃纸团'),umbrella=root.getObjectByName('挂伞布');
  assert.equal(plug.visible,false);const closed=umbrella.scale.x;
  for(const [id,seat,move] of [[4,1,'paper'],[12,0,'open'],[16,0,'press'],[16,1,'lift'],[20,0,'pull']]){
    assert.ok(play(w.gifts[id],seat,move));
  }
  draw();assert.equal(plug.visible,true);assert.ok(umbrella.scale.x>closed);
  assert.ok(root.getObjectByName('荞麦小山').visible);assert.ok(root.getObjectByName('风铃花冠').scale.x>1);
  assert.deepEqual(s,before);
});
