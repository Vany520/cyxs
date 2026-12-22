import assert from 'node:assert/strict';
import {test} from 'node:test';
import {run,finish} from './play.mjs';
import {boat} from './river.mjs';
import {FPS} from '../core/game.mjs';
import {level,levels} from '../core/book.mjs';
import {version} from '../core/rules.mjs';
import {lobby} from '../server/lobby.mjs';

function start({n=1,failure=0}={}){
  let time=0;
  const writes=[],seq=[0,0];
  const store={issue:()=> '1000000',close(){},best(score){writes.push(structuredClone(score));if(writes.length<=failure)throw Error('offline')}};
  const api=lobby(store,()=>time);
  const a=api.entry({version,op:'create',id:level(n).id,nick:'甲'});
  const b=api.entry({version,op:'join',room:a.room,nick:'乙'});
  const view=()=>api.snapshot(a),seats=[a,b];
  const send=(i,op,extra={})=>api.input(seats[i],{round:view().round,op,...extra});
  const input=(i,act)=>send(i,'input',{seq:++seq[i],act});
  const both=op=>{send(0,op);send(1,op)};
  function wait(ms){
    let rest=ms;
    while(rest>0){
      const step=Math.min(rest,100);time+=step;rest-=step;api.tick();
      if(ms>1000)both('beat');
    }
  }
  function advance(target){
    for(let i=0;i<500&&!view().s.won&&view().s.t<target;i++){
      const left=target-view().s.t;
      wait(left>2?Math.min(65,Math.floor((left-1)*1000/FPS)):1);
    }
    if(!view().s.won)assert.equal(view().s.t,target);
  }
  function play(){
    const scene=run(view().s.id),g=scene.s.boat?boat(scene,-1):finish(scene);
    for(const [at,i,act] of g.trace){advance(at);input(i,act)}
    advance(g.s.t);assert.equal(view().mode,'won');return g.s;
  }
  for(const i of [0,1])send(i,'confirm',{pair:b.view.pair});
  send(0,'loaded');wait(3000);assert.equal(view().s.t,0);send(1,'loaded');
  return {send,both,input,play,view,writes,wait,api,seats};
}
test('服务端主线单调计时：相同输入，暂停、支线与重连重叠不加秒也不补跑',()=>{
  const plain=start(),stop=start();const base=plain.play();
  stop.both('quest');stop.send(1,'turn',{tile:1});const tiles=stop.view().side.tiles.slice();
  stop.wait(30000);stop.send(0,'pause',{value:true});stop.wait(1100);
  stop.api.disconnect(stop.seats[1]);stop.wait(2300);stop.send(1,'back');stop.send(1,'loaded');stop.both('continue');
  assert.equal(stop.view().mode,'pause');stop.send(0,'pause',{value:false});assert.equal(stop.view().mode,'side');
  assert.deepEqual(stop.view().side.tiles,tiles);stop.send(1,'return');assert.equal(stop.view().s.t,0);
  stop.send(0,'chat',{text:'开始'});stop.send(0,'quest');stop.play();
  const expected=Math.round(base.finishAt*1000/FPS);
  assert.equal(plain.view().ms,expected);assert.equal(stop.view().ms,expected);
  assert.deepEqual(stop.writes,plain.writes);assert.equal(stop.view().record,'saved');
  assert.equal(stop.writes.length,1);assert.deepEqual(stop.writes[0].names,['甲','乙']);
});
test('写榜失败不阻止换关，之前一轮的同一结算标识继续重试',()=>{
  const r=start({failure:2});r.play();assert.equal(r.view().record,'pending');r.both('next');
  assert.equal(r.view().round,2);assert.equal(r.view().s.id,level(2).id);r.both('loaded');r.wait(8000);
  assert.equal(r.writes.length,3);assert.deepEqual(r.writes[0],r.writes[2]);
  assert.equal(r.view().previous.at(-1).state,'saved');assert.equal(r.view().record,undefined);
});
test('只重试三次，仍失败后保留通关和失败提示，绝不伪造已提交',()=>{
  const r=start({failure:10});r.play();r.wait(13500);assert.equal(r.writes.length,4);
  assert.equal(r.view().record,'failed');assert.equal(r.view().mode,'won');
  r.send(0,'next');r.send(1,'again');assert.equal(r.view().mode,'won');r.send(0,'again');
  assert.equal(r.view().round,2);assert.equal(r.view().ms,null);assert.equal(r.view().mode,'load');
});
test('关房后进程内继续重试，重放和退出都不能重复提交',()=>{
  const r=start({failure:1});r.play();const a=r.seats[0];r.send(0,'quit');
  assert.throws(()=>r.api.snapshot(a),/missing/);for(let j=0;j<50;j++)r.wait(100);
  assert.equal(r.writes.length,2);assert.deepEqual(r.writes[0],r.writes[1]);
});
for(const n of [50,99,100])test(`${n} 的在线双人过关、下一关和结束边界`,()=>{
  const r=start({n});r.play();r.send(0,'next');assert.equal(r.view().mode,'won');r.send(1,'next');
  if(n===100){assert.equal(r.view().mode,'won');assert.equal(r.view().round,1);return}
  assert.equal(r.view().s.id,level(n+1).id);assert.equal(r.view().mode,'load');
});
test('同房 100 关连续换关，按实际输入对照单人终态，逐关确认、计时和记榜',()=>{
  const r=start(),room=r.seats[0].room;
  for(const l of levels){
    if(l.index!==1){
      r.send(0,'next');assert.equal(r.view().mode,'won');r.send(1,'next');
      assert.equal(r.view().mode,'load');assert.equal(r.view().ms,null);r.both('loaded');
    }
    assert.equal(r.view().id,l.id);assert.equal(r.view().s.t,0);assert.equal(r.view().round,l.index);
    const end=r.play(),result=r.writes.at(-1);
    assert.equal(r.view().s.t,end.t);assert.deepEqual(r.view().s.open,end.open);
    assert.equal(r.writes.length,l.index);assert.equal(result.room,room);assert.equal(result.level,l.id);
    assert.equal(result.ms,Math.round((end.finishAt??end.t)*1000/FPS));assert.equal(result.round,l.index);
  }
  r.both('next');assert.equal(r.view().mode,'won');assert.equal(r.view().round,100);
});
