import assert from 'node:assert/strict';
import test from 'node:test';
import {byId} from '../core/session.mjs';
import {belongs} from '../../core/motion.mjs';

for(const [id,left,right] of [[28,'port','starboard'],[43,'long','short']]){
  test(`第 ${id} 幕两席都能接近，但机关画法仍按各自原本的朝向`,async()=>{
    const level=byId(id),{setPiece}=await import('../levels/studio.mjs');
    const sides={};
    const observe=(_,site)=>{sides[site.key]=site.seat};
    const parts=Object.fromEntries(level.sites.map(t=>[t.key,observe]));
    setPiece(level,()=>{},{parts});
    assert.deepEqual([sides[left],sides[right]],[0,1]);
    for(const t of level.sites.filter(t=>[left,right].includes(t.key))){
      assert.ok(belongs(t,{seat:0})&&belongs(t,{seat:1}));
    }
  });
}
