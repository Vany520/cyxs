import test from 'node:test';
import assert from 'node:assert/strict';
import {runtime} from './runtime.cjs';
import {memento} from '../memento.mjs';
import {town} from '../rules/town.mjs';

test('旧相册识别旧信，新相册五封新信并且只推荐下一站',async()=>{
  const [base,env]=await Promise.all([runtime(false),runtime(true)]);
  const w=env.game.create(false);
  for(const {id,letter,story} of env.levels.slice(0,5)){
    assert.ok(env.isLetter({id,text:letter}));
    assert.equal(env.letterInfo(id).title,story.keepsake[1]);
    assert.ok(!base.isLetter({id,text:letter}));
    w.gifts[id]=env.newGift(id);
    assert.deepEqual(env.paths(w),[id+1]);
  }
  assert.equal(env.nearRoutes({...w,current:3}).length,0);
  w.gifts[6]=env.newGift(6);assert.deepEqual(env.paths(w),[7,8]);
});
test('五件纪念物两位都可动手，画面回应双方动作，无旧版残句',async()=>{
  const env=await runtime();
  for(const id of [1,2,3,4,5]){
    const g=env.newGift(id);
    for(const seat of [0,1]){
      const [before,,[[key]]]=memento(g,seat);
      assert.equal(env.play(g,seat,key),true,`${id} ${key}`);
      const [after,words]=memento(g,seat);
      assert.notEqual(after,before);assert.doesNotMatch(words,/百叶|书挡|脚印|砂山|undefined/);
    }
    assert.deepEqual(g.turns,[1,1]);
  }
});
test('发条车首步撞墙的提示不会出现第零格',()=>{
  const s={...town.initial(),script:'L',wound:3};
  town.apply(s,'run');
  assert.match(town.panel(s,'map')[0],/车库/);
});
