import test from 'node:test';
import assert from 'node:assert/strict';
import {game,byId} from '../core/session.mjs';
import {cases} from '../story/index.mjs';
import {actor,gather,solveRow} from './walk.mjs';
import {secondLook,questionFor} from '../story/voices.mjs';

test('独自调查也能听到伙伴对材料的第二种看法；真人可主动提出对应问题',()=>{
  const lines=new Set();
  for(const c of cases){
    for(const index of [0,1,2,3]){
      const text=secondLook(c,index);
      assert.ok(text.length>=8&&text.length<65,`${c.id}:${index} ${text}`);
      assert.ok(!text.includes(c.truth));lines.add(text);
    }
    for(const seat of [0,1])assert.equal(questionFor(c,seat),c.jig.rows[seat].note.ask);
  }
  assert.equal(lines.size,200);
});

test('每一幕有两个互补的疑问和证据回应，材料不能充当两个印样的依据',()=>{
  const questions=new Set(),answers=new Set();
  for(const c of cases){
    const {rows}=c.jig;
    assert.deepEqual(rows.map(r=>r.note?.source).sort(),[2,3],`${c.id} ${c.title}`);
    for(const {note} of rows){
      assert.ok(note.ask.length>5&&note.reply.length>6,c.title);
      assert.ok(note.ask.length<50&&note.reply.length<70,c.title);
      assert.ok(note.ask.includes('？'),note.ask);
      questions.add(note.ask);answers.add(note.reply);
    }
  }
  assert.equal(questions.size,100);assert.equal(answers.size,100);
});
test('只把图照抄正确仍不生效，能补送物证，错证给出质疑且不丢摆法',()=>{
  const w=game.create(true),{step,case:c,state:s}=actor(game,w,byId(1));
  for(const m of [...gather(c),[0,null,'~make01'],[1,c.tool.key,'useKit']])step(m);
  for(const a of solveRow(c.jig,0))step([0,null,a]);
  assert.deepEqual(s.file.stamps,[false,false]);
  const current=s.file.rows[0];
  step([0,null,'~show'],false);step([0,null,'~send0'],false);
  step([1,null,'~send2']);assert.match(w.notice.text,/星孔描图纸/);
  assert.ok(!s.file.shared[1]);assert.equal(s.file.rows[0],current);
  step([1,null,'~send3']);assert.equal(s.file.shared[1],true);
  step([0,null,'~press']);assert.deepEqual(s.file.stamps,[true,false]);
  step([0,null,'~send2']);assert.ok(s.file.shared.every(Boolean));
  assert.deepEqual(w.thread,[]);
  for(const a of solveRow(c.jig,1))step([1,null,a]);
  assert.ok(s.file.stamps.every(Boolean));
});
test('两人同时交证可以独立落入对方一侧，不能越席重发',()=>{
  const w=game.create(true),level=byId(1),{step,send,case:c,state:s}=actor(game,w,level);
  for(const m of [...gather(c),[0,null,'~make01'],[1,c.tool.key,'useKit']])step(m);
  const rev=w.rev;
  for(const seat of [0,1])send(seat,{type:'act',rev,key:level.anchors[seat],action:`~send${seat+2}`});
  assert.equal(w.rev,rev+2);assert.deepEqual(s.file.shared,[true,true]);
  step([0,null,'~send2'],false);step([1,null,'~send3'],false);
});
test('两边同时压下最后一印，互不改动对方的图，不必重按',()=>{
  const w=game.create(true),level=byId(1),{step,send,case:c,state:s}=actor(game,w,level);
  for(const move of [...gather(c),[0,null,'~make01'],[1,c.tool.key,'useKit']])step(move);
  for(const seat of [0,1]){
    step([seat,null,`~send${seat+2}`]);
    for(const a of solveRow(c.jig,seat).slice(0,-1))step([seat,null,a]);
  }
  const rev=w.rev;
  for(const seat of [1,0])send(seat,{type:'act',rev,key:level.anchors[seat],action:'~press'});
  assert.deepEqual(s.file.stamps,[true,true]);assert.equal(w.rev,rev+2);
});

test('伙伴陆续取证时，可读完手里的新发现；旧机关反馈仍随状态刷新',()=>{
  const w=game.create(true),level=byId(1),{step,send,case:c}=actor(game,w,level);
  const first=step([0,'quilt','take2']);
  step([1,'paper','take3']);assert.equal(w.players[0].reaction,first);
  step([0,'steps','take1']);step([1,'lamp','take0']);
  assert.ok(w.players[0].reaction.includes(c.finds[1].fact));
  step([0,null,'~make01']);step([0,'steps','useKit']);step([1,'paper','front']);
  assert.equal(w.players[0].reaction,c.tool.effect);
  step([0,'steps','receive']);step([1,'paper','flip']);assert.equal(w.players[0].reaction,'');
  send(0,{type:'close'});assert.equal(w.players[0].reaction,'');
});
