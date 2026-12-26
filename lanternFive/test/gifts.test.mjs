import test from 'node:test';
import assert from 'node:assert/strict';
import {newGift,play} from '../core/gifts.mjs';

test('两只纸手都就位才翻百叶，下一轮不沿用旧拳',()=>{
  const toy=newGift(1);
  play(toy,0,'rock');play(toy,0,'paper');
  assert.equal(toy.result,'');assert.deepEqual(toy.turns,[1,0]);
  play(toy,1,'scissors');assert.equal(toy.result,'怡怡赢了');
  play(toy,1,'paper');assert.equal(toy.result,'');
  play(toy,0,'paper');assert.equal(toy.result,'平手');
});

test('纸团能闷铃，手账可以移动书铃书签',()=>{
  const g=newGift(4);play(g,0,'ring');assert.ok(g.rang);
  play(g,1,'paper');play(g,0,'ring');assert.ok(!g.rang);
  play(g,1,'paper');play(g,0,'ring');assert.ok(g.rang);
  play(g,1,'pin:12');assert.equal(g.page,12);
  play(g,1,'pin:99');assert.equal(g.page,12);
});

test('撑开的伞能换边倒水，收伞停水，枕头手印和风铃有先后',()=>{
  const rain=newGift(12);play(rain,1,'left');assert.equal(rain.stream,'');
  play(rain,0,'open');play(rain,1,'left');assert.equal(rain.stream,'left');
  play(rain,1,'right');assert.equal(rain.stream,'right');
  play(rain,0,'open');assert.equal(rain.stream,'');
  const bean=newGift(16);play(bean,1,'lift');assert.equal(bean.shape,'flat');
  play(bean,0,'press');assert.equal(bean.shape,'print');
  play(bean,1,'lift');assert.equal(bean.shape,'hill');
  const flower=newGift(20);play(flower,1,'release');assert.equal(flower.spins,0);
  play(flower,0,'pull');play(flower,1,'release');assert.equal(flower.spins,1);
  assert.equal(play(flower,0,'unknown'),false);
});
