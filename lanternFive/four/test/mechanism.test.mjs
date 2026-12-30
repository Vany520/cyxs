import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../core/session.mjs';
import {applyPlate,plateActions} from '../core/plates.mjs';
import {solveRow} from './walk.mjs';

test('五类 3D 装置有立体控制点，能从两面的每一种合法布局走到压印',async()=>{
  const {machine}=await import('../view/machine.mjs');
  for(const {story:c,initial} of levels){
    const {file}=initial();
    file.found=[0,1,0,1];file.used=1;file.maker=1;file.shared=[true,true];
    for(const seat of [0,1])for(const action of solveRow(c.jig,seat)){
      const available=plateActions(c,file,seat).map(([tag])=>tag);
      assert.ok(available.includes(action));
      const root=machine({c,file,seat});
      const found=new Set();
      root.traverseVisible(n=>{
        if(n.userData.trigger)found.add('~'+n.userData.trigger);
        if(n.isMesh)assert.ok(n.geometry.attributes.position.array.every(Number.isFinite));
      });
      assert.ok(found.has(action),`${c.id} ${seat} ${action}: ${[...found].join(' ')}`);
      applyPlate(c,file,{seat,action});
    }
    assert.deepEqual(file.stamps,[true,true]);
  }
});
