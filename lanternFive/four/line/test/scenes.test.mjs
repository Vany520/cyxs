import test from 'node:test';
import assert from 'node:assert/strict';
import {BackSide,Box3,Vector3} from 'three';
import {devices,model,assess} from './viewpoints.mjs';
import {openings} from '../domain.mjs';

for(const l of openings)for(const size of devices){
  test(`${l.id} · ${l.place} · ${size[0]} 首人称触碰取证和机关`,async()=>{
    const scene=await model(l.id),{root}=scene;
    const {problems}=assess(scene,size);
    assert.deepEqual(problems,[]);
    assert.equal(root.getObjectByName('天际')?.material.side,BackSide);
    const extent=new Box3().setFromObject(root).getSize(new Vector3());
    assert.ok(extent.toArray().every(Number.isFinite));
    const ids=new Set();root.traverse(n=>{if(n.userData.casting)ids.add(n.userData.casting)});
    assert.ok(ids.has(['signal','valve','horn','objective','van'][l.id-1]));
  });
}
