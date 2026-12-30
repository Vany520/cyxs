import assert from 'node:assert/strict';
import test from 'node:test';
import {simulator} from '../core/session.mjs';
import {playMoves,startPlay} from '../../core/play.mjs';

const step=1/30;
async function timer(){
  const {paced}=await import('../core/pace.mjs');
  let now=0;
  const engine=paced(simulator,()=>now);
  const tick=(room,ms)=>{now+=ms;engine.tick(room,step)};
  return {engine,tick};
}
test('约 47ms 一帧的双人房，轻抛 1.27 秒后伸手应能接住面包',async()=>{
  const {engine,tick}=await timer(),w=engine.create();
  w.current=2;tick(w,47);
  w.pair={serial:1,by:0,phase:'active',action:'play'};startPlay(w);
  const choose=(seat,step)=>playMoves.choose({w},w.players[seat],{slot:0,step,serial:1});
  choose(0,0);
  for(let i=0;i<27;i++)tick(w,47);
  choose(1,1);
  assert.equal(w.pair.play.score,1);
  assert.equal(w.pair.play.last.text,'接住了！');
});
test('每间房独立计时，挂起与断线不追帧，也不会改变存档内容',async()=>{
  const {engine,tick}=await timer(),a=engine.create(),b=engine.create();
  const keys=Object.keys(a);tick(a,100);tick(b,4);tick(a,44);tick(b,6);
  assert.ok(Math.abs(a.elapsed-step-.048)<.0001);
  assert.ok(Math.abs(b.elapsed-step-.05)<.0001);
  engine.suspend(a);const at=a.elapsed;
  tick(a,21000);assert.ok(Math.abs(a.elapsed-at-step)<.0001);
  tick(a,7400);assert.ok(a.elapsed-at<=step*3);
  assert.deepEqual(Object.keys(a),keys);
});
