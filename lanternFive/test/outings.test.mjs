import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,game,simulator} from '../core/session.mjs';
import {space} from '../core/path.mjs';
import {outings} from '../core/outings.mjs';
import {choices,lane} from '../core/play.mjs';
import {readTrip,saveTrip} from '../core/checkpoint.mjs';
import {publisher} from '../link/wire.mjs';

const send=(w,seat,cmd)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd});
const tick=(w,n=1)=>{for(let i=0;i<n;i++)game.tick(w,1/30)};
function start(w,id,by=0){
  if(w.current!==id){
    send(w,by,{type:'visit',id});
    if(w.online)send(w,1-by,{type:'respond',serial:w.request.serial,yes:true});
  }
  send(w,by,{type:'invite',action:'play'});
  if(w.online)send(w,1-by,{type:'answer',serial:w.offer.serial,yes:true});
  for(let i=0;i<170&&w.pair?.phase==='meeting';i++)tick(w);
  assert.ok(w.pair?.play,`${id} 要能会合`);return w.pair.play;
}
function pick(w,slot,as=w.pair.play.turn){
  const {serial,play:g}=w.pair;
  send(w,as,{type:'choose',slot,serial,step:g.step});
}
function decision(w,g){
  if(g.type==='aim')while(lane(g,w.elapsed)!==g.target)tick(w,2);
  if(g.type==='catch'&&g.phase==='flight')tick(w,36);
  if(g.type==='race')return g.target;
  if(g.type==='echo'&&g.phase==='copy')return g.pattern[g.index];
  if(g.type==='balance')return 0;
  return choices(g).findIndex(v=>v);
}
test('50 项生活互动双方能从各自出生点走到，不能提前领章或用旧操作重复得分',()=>{
  assert.equal(new Set(Object.values(outings).map(g=>g.title)).size,50);
  assert.equal(new Set(Object.values(outings).map(g=>g.type)).size,10);
  const w=simulator.create(),initial=structuredClone(w.states);
  for(const level of levels){
    const {id}=level,area=space(level),g=start(w,id,id%2);
    assert.ok(w.players.every(area.free));assert.ok(area.clear(...w.players));
    assert.equal(g.type,outings[id].type);assert.equal(w.played[id],undefined);
    pick(w,-1);pick(w,0,1-g.turn);assert.equal(g.step,0);
    const seats=new Set();
    for(let i=0;!g.done&&i<18;i++){
      tick(w,24);const slot=decision(w,g),step=g.step;seats.add(g.turn);
      pick(w,slot);assert.equal(g.step,step+1,`${id} / ${g.type} ${g.phase} ${slot}`);
      send(w,g.turn,{type:'choose',slot,serial:w.pair.serial,step});assert.equal(g.step,step+1);
    }
    assert.ok(g.done,`${id} 应完成`);assert.equal(seats.size,2);assert.equal(w.played[id].rounds,1);
    pick(w,0);assert.equal(w.played[id].rounds,1);
    send(w,0,{type:'release',serial:w.pair.serial});assert.equal(w.rev,0);
  }
  assert.deepEqual(w.states,initial);assert.deepEqual(w.gifts,{});assert.deepEqual(w.notes,[]);
  assert.deepEqual(readTrip(saveTrip(w,0),true).world.played,w.played);
});
test('藏找和枕头仗只在两人选好后揭晓；主动结束和断线销毁谜底',()=>{
  for(const id of [1,4,12,22,47]){
    const a=simulator.create(),b=simulator.create();start(a,id);start(b,id);pick(a,0);pick(b,1);
    assert.deepEqual(publisher()(a,true),publisher()(b,true));
    assert.deepEqual(saveTrip(a,1),saveTrip(b,1));
    tick(a,25);pick(a,0);assert.ok(a.pair.play.step===2);
    game.suspend(a);assert.equal(a.pair,null);assert.deepEqual(a.played,{});
  }
});
test('手慢接空可重试，瞄错、走错道、回声按错均保留重新回应的机会',()=>{
  const w=game.create(),g=start(w,2);pick(w,0);tick(w,140);assert.equal(g.phase,'ready');
  pick(w,0);tick(w,5);pick(w,0);assert.equal(g.score,0);
  const aim=start(w,9);while(lane(aim,w.elapsed)===aim.target)tick(w,4);
  pick(w,0);assert.equal(aim.score,0);
  const race=start(w,3);pick(w,(race.target+1)%3);assert.equal(race.score,0);
  const echo=start(w,7);for(const slot of [0,2,1,1]){pick(w,slot);tick(w,25)}
  assert.equal(echo.index,0);assert.equal(echo.done,false);
});
test('配重翻倒后，双方要重新放满四次才会获得印记',()=>{
  const w=simulator.create(),g=start(w,5);
  for(const slot of [1,0,1])pick(w,slot);
  assert.equal(g.last.text,'翻倒了！');assert.equal(g.score,0);assert.equal(g.tilt,0);
  pick(w,0);pick(w,0);
  assert.equal(g.done,false);assert.equal(g.score,2);assert.equal(w.played[5],undefined);
  pick(w,1);pick(w,1);
  assert.equal(g.done,true);assert.equal(w.played[5].rounds,1);
});
