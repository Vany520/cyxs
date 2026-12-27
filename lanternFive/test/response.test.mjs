import test from 'node:test';
import assert from 'node:assert/strict';
import * as sound from '../ui/foley.mjs';
import * as input from '../ui/controls.mjs';
import {game} from '../core/session.mjs';

test('跳跃单独有轻风、软踏、静音；不影响走路和落脚处的机关',()=>{
  for(const type of ['lift','land']){
    const event={type,floor:'boards',side:1};
    const air=sound.movementKey(event,'air'),soft=sound.movementKey(event,'soft');
    assert.equal(air,`${type}:boards:1`);assert.equal(sound.movementKey(event,'off'),'');
    const a=sound.sample(air,48000),b=sound.sample(soft,48000);
    assert.ok(b.length<a.length);assert.ok(Math.max(...b)<Math.max(...a)*.86);
    assert.equal(sound.movementKey({...event,type:'step'},'off'),'step:boards:1');
  }
});
test('新物件有各自的反馈，纸张、木柄、活字、波纹、灯芯与绞线可以分辨',()=>{
  const w=game.create(),clips=new Set();
  for(const [key,option] of [['quilt','stitchL'],['press','feed'],['press','print'],['type','rotate'],
    ['boat','leftBank'],['shade','lightUp'],['kite','unwind'],['kite','launch']]){
    const name=sound.cue(w,{name:'option',data:{key,option}});clips.add(name);
    assert.equal(name,sound.cue(w,{name:'canvas',data:{type:'act',key,action:option}}));
    const data=sound.sample(name,48000);
    assert.ok(Math.abs(data[0])+Math.abs(data.at(-1))<.001);
    let peak=0;for(const v of data)peak=Math.max(peak,Math.abs(v));
    assert.ok(peak>.018&&peak<.5,`${name} ${peak}`);
  }
  assert.equal(clips.size,8);
});
test('摇杆松手或中心轻微抖动不移动；慢推不突变，对角方向保持限速',()=>{
  for(const x of [0,.03,.09,.12])assert.deepEqual(input.steering(x,0),[0,0]);
  const values=[.14,.16,.24,.32,.49,.54].map(x=>input.steering(x,0)[0]);
  assert.ok(values[0]<.1&&values.every((value,i)=>!i||value>values[i-1]));
  assert.ok(Math.abs(Math.hypot(...input.steering(.78,-.64))-1)<.0001);
});
test('单人招手得到空闲伙伴回礼，不能打断读物、移动或替另一席招手',()=>{
  for(const online of [false,true]){
    const w=game.create(online),[a,b]=w.players;
    const wave=()=>game.input(w,0,{epoch:w.epoch,type:'wave'});
    b.item='paper';wave();assert.equal(b.gesture,0);b.item='';b.walking=true;
    wave();assert.equal(b.gesture,0);b.walking=false;wave();
    assert.ok(a.gesture>0);assert.equal(b.gesture>0,!online);
    assert.equal(w.rev,0);assert.equal(w.notes.length,0);
  }
});
