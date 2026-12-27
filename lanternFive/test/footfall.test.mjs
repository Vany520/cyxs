import {test} from 'node:test';
import assert from 'node:assert/strict';
import {game} from '../core/session.mjs';
import * as foley from '../ui/foley.mjs';
import {footfalls,underfoot} from '../view/footfalls.mjs';
import {Group} from 'three';
import {contact} from '../view/contact.mjs';

function trip(online=false){
  const w=game.create(online),events=[],follow=footfalls();
  const read=()=>events.push(...follow(online?structuredClone(w):w));
  const send=(type,extra={})=>game.input(w,extra.seat||0,{epoch:w.epoch,type,...extra});
  function tick(n){for(let i=0;i<n;i++){game.tick(w,1/30);read()}}
  read();return {w,events,follow,read,send,tick};
}

test('跳跃与招手按键不再预先借用菜单金属音',()=>{
  const w=game.create();
  for(const name of ['jump','interact','wave','home','rest'])assert.equal(foley.cue(w,{name}),'');
});
for(const online of [false,true])test(`${online?'联机快照':'本地'}：离地、触地各一次，重复输入、移动和静止帧不加音`,()=>{
  const {send,tick,read,events}=trip(online);
  send('jump');tick(3);send('jump');read();send('move',{x:1,z:0});tick(14);
  assert.deepEqual(events.map(e=>e.type),['lift']);
  send('move',{x:0,z:0});tick(10);read();read();
  assert.deepEqual(events.map(e=>e.type),['lift','land']);
  assert.ok(events.every(e=>e.seat===0&&e.floor==='rug'));
  send('jump',{seat:1});tick(20);
  assert.deepEqual(events.slice(2).map(e=>[e.type,e.seat]),[['lift',1],['land',1]]);
});

test('坐下、回到起点、重玩、进特写、房间重连不产生假落地；真落地可再次跳',()=>{
  for(const type of ['rest','home','replay','detail','reconnect']){
    const {w,send,tick,events,follow}=trip();
    send('jump');tick(3);
    if(type==='detail')Object.assign(w.players[0],{hop:0,item:'lamp'});
    else if(type==='reconnect'){game.suspend(w);follow.reset()}
    else send(type);
    tick(25);assert.deepEqual(events.map(e=>e.type),['lift'],type);
    if(type==='detail'){send('jump');tick(4);assert.equal(events.length,1);send('close')}
    send('jump');tick(25);assert.deepEqual(events.slice(1).map(e=>e.type),['lift','land']);
  }
});
test('脚步按实际位移轮换，遇墙停止；重置不补播',()=>{
  const {send,tick,events}=trip();send('move',{x:1,z:0});tick(47);
  assert.ok(events.length>=4&&events.length<=7);
  assert.ok(events.every((e,i)=>e.type==='step'&&(!i||e.side!==events[i-1].side)));
  assert.equal(events[0].floor,'rug');assert.equal(events.at(-1).floor,'boards');
  const count=events.length;tick(60);send('home');tick(1);assert.equal(events.length,count);
});
test('脚下的实物决定音色：方毯、圆毯、浅水、雨石和海堤',()=>{
  const cases=[[1,0,1,'rug'],[1,-3.6,1,'boards'],[4,-4.5,1,'boards'],[16,2.7,1,'rug'],
    [16,3,3,'boards'],[12,1.51,3.4,'water'],[12,3,3,'wet'],[20,0,0,'stone'],
    [22,1,-1,'wet'],[24,-2,0,'sand'],[28,-3,1,'boards'],[32,0,0,'stone'],[37,2,1,'boards'],[49,2,1,'tile']];
  for(const [id,x,z,expected] of cases)assert.equal(underfoot(id,{x,z}),expected);
});

function measure(samples){
  let peak=0,energy=0,high=0,last=0;
  for(const v of samples){peak=Math.max(peak,Math.abs(v));energy+=v*v;high+=(v-last)**2;last=v}
  return {peak,rms:Math.sqrt(energy/samples.length),edge:Math.sqrt(high/energy)};
}
test('五章全部地面都能触发落地回弹及短时碎屑，减少动效不残留',()=>{
  const root=new Group(),pivot=new Group(),step=contact(root,0);
  for(const floor of ['rug','boards','wet','water','stone','sand','tile']){
    const events=[{type:'land',floor,seat:0}];
    assert.ok(step({time:1,events},pivot,false)>0);
    assert.ok(root.children[0].visible);assert.ok(root.children[0].instanceColor.array.every(Number.isFinite));
    step({time:1.1,events:[],calm:true},pivot,false);assert.equal(root.children[0].visible,false);
  }
});
test('拟音无爆点或硬切：轻脚步低于落地声，起跳不含原先的尖锐高次敲击',()=>{
  for(const rate of [44100,48000])for(const floor of ['rug','boards','wet','water','stone','sand','tile']){
    const stats={};
    for(const type of ['lift','land','step']){
      const data=foley.sample(`${type}:${floor}:0`,rate);
      assert.ok(Math.abs(data[0])<.0001&&Math.abs(data.at(-1))<.0001);
      const info=stats[type]=measure(data);
      assert.ok(info.peak>.026&&info.peak<.5,`${type} ${floor}: ${info.peak}`);
      assert.ok(data.length/rate>.08&&data.length/rate<.48);
    }
    assert.ok(stats.lift.edge<.165,`${floor} ${stats.lift.edge}`);
    assert.ok(stats.step.rms<stats.land.rms*.7);
    assert.ok(stats.lift.rms<.09&&stats.land.rms<.1);
  }
});
