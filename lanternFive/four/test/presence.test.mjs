import assert from 'node:assert/strict';
import test from 'node:test';
import {game,byId} from '../core/session.mjs';
import {gap,space} from '../../core/path.mjs';
import {sideBySide} from '../view/stance.mjs';

test('在同一扇百叶前取证时两人不叠在一起，也不能代替同伴踩上悬空台阶',()=>{
  const w=game.create(true),level=byId(1),room=space(level);
  for(const key of ['lamp','paper','steps']){
    for(const seat of [0,1])game.input(w,seat,{type:'go',key,epoch:w.epoch});
    for(let i=0;i<100;i++)game.tick(w,.05);
    assert.ok(w.players.every(p=>p.item===key));
    const site=level.sites.find(t=>t.key===key),colleague=w.players[1-site.operator];
    const pose={...colleague,y:key==='steps'?1.03:0};
    const other=sideBySide({id:1,players:w.players,s:w.states[1]},colleague.seat,()=>pose);
    assert.ok(room.free(other));assert.ok(gap(pose,other)>1);
    assert.equal(other.y??0,0);assert.ok(Number.isFinite(other.face));
    assert.equal(sideBySide({id:1,players:w.players},site.operator,()=>pose),undefined);
  }
});
test('双人同行、同框照和自由行走时不抢角色的演出动作',()=>{
  const {players}=game.create();const frame={id:1,players};
  assert.equal(sideBySide(frame,1),undefined);
  players[1].item='lamp';
  for(const key of ['arrangement','pair'])assert.equal(sideBySide({...frame,[key]:{}},1),undefined);
});
