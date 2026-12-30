import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {openFile} from '../core/folio.mjs';
import {caseAt} from '../story/index.mjs';

const parts=[['globe','bib','socket','buckle','sole'],['insignia','satchel','socket','buckle','sole']];
const exercise=`
import {Vector3} from 'three';
import {character} from '../../../lantern100/cast/index.js';
import {tailor} from '../atelier/tailor.mjs';
const at=node=>node.getWorldPosition(new Vector3());
window.exercise=seat=>{
  const actor=character(seat,false,false),seen=new Set();
  const pose=tailor(actor.root,seat),body=actor.root.getObjectByName('Torso');
  actor.root.traverse(n=>{if(n.userData.casting)seen.add(n.userData.casting)});
  const socket=body.getObjectByName('Tail_socket'),gaps=[];
  for(const mode of ['Idle','Run','Jump','Carry','Reunion'])for(let i=0;i<32;i++){
    const t=i/16;actor.pose(t,mode);actor.root.rotation.y=t;
    pose.animate(t,mode==='Run',false);
    gaps.push(at(actor.tail).distanceTo(at(socket)));
  }
  actor.dispose();return {seen:[...seen],x:actor.tail.position.x,gap:Math.max(...gaps)};
};`;
test('两位角色带有实际造型件，尾孔与尾根在各姿势下均重合',async()=>{
  const js=await build({stdin:{contents:exercise,resolveDir:resolve(import.meta.dirname)},bundle:true,write:false});
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();await page.addScriptTag({content:js.outputFiles[0].text});
    for(const seat of [0,1]){
      const {seen,x,gap}=await page.evaluate(i=>window.exercise(i),seat);
      for(const id of parts[seat])assert.ok(seen.includes(id),id);
      assert.equal(x,0);assert.ok(gap<1e-6);
    }
  }finally{await browser.close()}
});
test('取证、装配、递证和落印只触发本席一次；切关或读档不补演',async()=>{
  const {events}=await import('../atelier/acting.mjs'),read=events(0);
  const file=openFile(caseAt(1)),frame={s:{file},id:1,epoch:3};
  assert.equal(read(frame),undefined);
  file.found[0]=1;assert.equal(read(frame),undefined);
  file.found[1]=0;assert.equal(read(frame),'Gather');assert.equal(read(frame),undefined);
  file.maker=0;assert.equal(read(frame),'Join');
  file.used=0;assert.equal(read(frame),'Apply');
  file.shared[0]=true;assert.equal(read(frame),'Give');
  file.stamps[0]=true;assert.equal(read(frame),'Stamp');
  file.signed[0]=1;assert.equal(read(frame),'Seal');
  file.signed[0]=0;frame.epoch++;assert.equal(read(frame),undefined);
  frame.id=2;assert.equal(read(frame),undefined);
});
