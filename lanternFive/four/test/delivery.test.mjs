import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {landsOn} from '../view/delivery.mjs';
import {studio} from './line-of-sight.mjs';
import {evidence} from '../view/evidence.mjs';

test('从门前两侧看，拓印纸只认长短两道鞋灰，不认齿轮、门边、横销和地板',async()=>{
  const room=await studio(1,evidence),ctx=room.go(0,'steps');
  const valid=[[2.93,.52,-4.51],[4.34,1.02,-4.51]];
  const invalid=[[2.717,2.97,-4.4],[2.49,1.85,-4.64],[3.61,2.13,-4.22],[3.81,.01,-3.24]];
  for(const x of [2.49,4.64]){
    const from=new Vector3(x,1.41,-1.02);
    const drop=to=>landsOn(ctx,new Raycaster(from,new Vector3(...to).sub(from).normalize()),'steps');
    for(const to of valid)assert.equal(drop(to),true,`${x} -> ${to}`);
    for(const to of invalid)assert.equal(drop(to),false,`${x} -> ${to}`);
  }
});
