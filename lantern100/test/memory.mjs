import assert from 'node:assert/strict';
import {test} from 'node:test';
import {levels} from '../core/book.mjs';
import {mode,begin,advance,play} from '../server/run.mjs';
import {practice} from '../ui/solo.js';

function start(n=1){
  const r={locked:true,round:0,chat:[],chatId:0,players:[{said:[]},{said:[]}],code:'1000000',store:{best(){}}};
  begin(r,levels[n-1].id,0);
  const time=ms=>advance(r,r.clock+ms);
  const send=(i,op,data={})=>play(r,i,{op,round:1,...data});
  send(0,'loaded');time(1000);assert.equal(r.elapsed,0);send(1,'loaded');return {r,time,send};
}
test('邀约、聊天、拒绝仍累计主线有效时间。只在双方接受后冻结，返回不补帧',()=>{
  const {r,time,send}=start();send(0,'quest');time(5000);
  assert.equal(r.offer,0);assert.equal(mode(r),'play');send(0,'quest');assert.equal(mode(r),'play');
  send(0,'chat',{text:'等我'});send(1,'dismiss');time(5000);assert.equal(r.elapsed,10000);assert.equal(r.offer,null);
  send(1,'quest');send(0,'quest');assert.equal(mode(r),'side');
  const before=structuredClone(r.s);send(1,'input',{seq:1,act:'jump'});time(30000);
  assert.deepEqual(r.s,before);assert.equal(r.elapsed,10000);send(1,'return');
  assert.equal(mode(r),'play');time(100);assert.equal(r.elapsed,10100);assert.ok(r.s.t-before.t<=13);
});
test('支线暂停、离线与恢复只冻结一次，不能越权转动搭档的拼图片',()=>{
  const {r,send,time}=start(84);send(0,'quest');send(1,'quest');send(0,'turn',{tile:0});
  const snapshot=structuredClone(r.side);send(0,'turn',{tile:1});send(1,'turn',{tile:39});assert.deepEqual(r.side,snapshot);
  send(1,'pause',{value:true});time(2200);assert.equal(mode(r),'pause');send(0,'turn',{tile:0});
  r.recover=true;time(7300);assert.equal(mode(r),'away');r.recover=false;time(1800);
  send(1,'pause',{value:false});assert.equal(mode(r),'side');assert.deepEqual(r.side,snapshot);
  time(30000);assert.equal(r.elapsed,0);send(0,'return');time(250);assert.equal(r.elapsed,250);
});
test('百关支线都可以两边分工解开并立即恢复主线，不能二次邀约',()=>{
  for(const l of levels){
    const {r,send,time}=start(l.index);send(1,'quest');send(0,'quest');
    const tiles=r.side.tiles.slice();assert.ok(tiles.every(n=>n>=1&&n<=3));
    tiles.forEach((n,tile)=>{for(let k=n;k<4;k++)send(tile%2,'turn',{tile})});
    assert.equal(mode(r),'play');assert.ok(r.memory);assert.equal(r.s.won,false);time(25);assert.equal(r.elapsed,25);
    send(0,'quest');assert.equal(r.offer,null);
  }
});
test('练习中也可独自拼完，跳过支线不阻止到下一关',()=>{
  let v;const session=practice('open-window',value=>v=value,()=>{});session.begin();
  session.send('quest');assert.equal(v.mode,'side');session.tick(.17);assert.equal(v.s.t,0);
  v.side.tiles.slice().forEach((n,tile)=>{for(let k=n;k<4;k++)session.send('turn',{tile})});
  assert.equal(v.mode,'play');assert.ok(v.memory);session.tick(.12);assert.ok(v.s.t>0);
  session.send('again');assert.ok(!v.memory);session.send('quest');session.send('return');assert.equal(v.mode,'play');
});
test('两席留言仅限结算轮，长度受限，保留文字不混入聊天',()=>{
  const {r,send}=start();send(0,'note',{text:'未通关'});assert.deepEqual(r.notes,['','']);
  r.s.won=true;send(0,'note',{text:'\u0000 我们回家吧 '});send(1,'note',{text:'<em>好</em>'});
  send(0,'note',{text:'多'.repeat(81)});
  assert.deepEqual(r.notes,['我们回家吧','<em>好</em>']);assert.deepEqual(r.chat,[]);
  send(0,'next');send(1,'next');assert.equal(r.round,2);assert.deepEqual(r.notes,['','']);
  send(0,'note',{text:'旧轮次'});assert.deepEqual(r.notes,['','']);
});
