import test from 'node:test';
import assert from 'node:assert/strict';
import {game,byId,levels} from '../core/session.mjs';
import {levels as old} from '../../core/session.mjs';
import {trace} from '../../core/diary.mjs';
import {actor,prepare,routeOf,gather,closeCase,solveRow,exchange} from './walk.mjs';
import {caseAt} from '../story/index.mjs';

function play(id=1){
  const w=game.create(true);
  if(id!==1){
    game.input(w,0,{type:'visit',id,epoch:1});
    game.input(w,1,{type:'respond',yes:true,serial:w.request.serial,epoch:1});
  }
  return {w,...actor(game,w,byId(id))};
}
test('4.0 与旧版分开，同一处可由任一人先发现，不把机关控制权借给他人',()=>{
  assert.equal(old[0].title,'窗台初见');assert.equal(byId(1).title,'来自明天的信');
  const {state,step}=play();assert.ok(state.file);
  step([1,'lamp','take0']);assert.equal(state.file.found[0],1);
  step([0,'lamp','take0'],false);assert.equal(state.file.found[0],1);
  step([1,'lamp','middle'],false);assert.equal(state.lamp,'');
  step([1,'lamp','take3'],false);assert.equal(state.file.found[3],-1);
});
test('取证不能越过物品距离；错误组合或错误用处能恢复，漏证不能开印',()=>{
  const {state:s,step,send,w}=play();
  send(0,{type:'act',key:'lamp',action:'take0'});assert.equal(w.rev,0);
  step([0,null,'~make01'],false);assert.equal(w.rev,0);
  assert.match(step([0,'steps','chalk']),/拉手/);assert.equal(s.chalk,false);
  step([0,'lamp','take0']);step([0,'steps','take1']);step([1,'paper','take3']);
  step([1,null,'~make03']);assert.equal(s.file.maker,-1);
  step([0,null,'~make01']);assert.equal(s.file.maker,0);
  step([1,'lamp','useKit']);assert.equal(s.file.used,-1);
  step([1,'steps','useKit']);assert.equal(s.file.used,1);
  step([1,null,'~spin'],false);assert.equal(s.file.rows[1],'011');
  step([1,'quilt','take2']);step([1,null,'~spin']);step([1,null,'~clear']);
  assert.equal(s.file.rows[1],'011');assert.equal(s.done,false);
});
test('两面的操作互不代签，允许不用聊天；窗扇未扶稳不能登阶',async()=>{
  const {w,step,state:s,case:c}=play();
  for(const move of gather(c))step(move);
  step([0,null,'~make01']);step([1,'steps','useKit']);step([0,null,'~press']);
  assert.deepEqual(s.file.stamps,[false,false]);
  for(const move of exchange(c))step(move);
  for(const action of solveRow(c.jig,0))step([0,null,action]);
  step([0,null,'~press'],false);assert.deepEqual(s.file.stamps,[true,false]);
  const route=await routeOf(1);
  for(const move of route.slice(0,4))step(move);
  assert.equal(s.open,false);
  for(const action of solveRow(c.jig,1))step([1,null,action]);
  for(const move of route.slice(3,8))step(move);
  step([0,'steps','short']);assert.equal(s.climb,0);
  for(const move of route.slice(8))step(move);
  assert.ok(s.file.ending);assert.equal(s.done,false);assert.ok(!w.gifts[1]);
  step([0,null,'~sign0']);step([0,null,'~post'],false);assert.ok(!s.done);
  step([1,null,'~sign0']);step([1,null,'~post']);assert.ok(w.gifts[1]);
  assert.ok(s.done);assert.equal(w.thread.length,0);
});
test('同一版本两侧同时落笔可以合并；旧场景、未授权命令和非法片段不能落笔',()=>{
  const {step,send,w,state:s,case:c}=play(4);
  for(const move of prepare(c).slice(0,6))step(move);
  const rev=w.rev;
  for(const seat of [0,1])send(seat,{type:'act',rev,key:byId(4).anchors[seat],action:'~piece1'});
  assert.equal(w.rev,rev+2);assert.deepEqual(s.file.rows,['1','1']);
  for(const action of ['~piece4','~piece1','~sign0','~post','~spin','~__proto__'])step([0,null,action],false);
  send(0,{type:'act',epoch:w.epoch-1,key:byId(4).anchors[0],action:'~piece0'});
  assert.equal(w.rev,rev+2);
});
test('五十幕都不能只照旧机关通关',async()=>{
  for(const l of levels){
    const {step,state,w}=play(l.id);
    for(const move of await routeOf(l.id))step(move,false);
    assert.equal(state.done,false,l.title);assert.ok(!w.gifts[l.id],l.title);
  }
});
for(const l of levels)test(`双人调查 / ${l.id} ${caseAt(l.id).title}`,async()=>{
  const {step,case:c,state,w,send}=play(l.id);
  for(const move of prepare(c))step(move);
  assert.deepEqual(state.file.stamps,[true,true]);assert.equal(state.done,false);
  for(const move of [...await routeOf(l.id),...closeCase(l.id)])step(move);
  assert.ok(state.done);assert.ok(w.gifts[l.id]);assert.ok(trace(w).length>=15);
  const before=JSON.stringify(state);step([0,null,'~clear'],false);assert.equal(before,JSON.stringify(state));
  send(1,{type:'replay'});send(0,{type:'respond',yes:true,serial:w.request.serial});
  assert.deepEqual(w.states[l.id],l.initial());assert.ok(w.gifts[l.id]);
});
