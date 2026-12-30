import assert from 'node:assert/strict';
import test from 'node:test';
import {game,levels} from '../core/session.mjs';
import {isDesk,isField} from '../core/room.mjs';
import {actor,prepare,routeOf,closeCase} from './walk.mjs';
import {marginalia} from '../story/margins.mjs';

test('合印后的两份页边问句，出自真正能在这处操作的角色',async()=>{
  const lines=new Set();
  for(const level of levels){
    const route=await routeOf(level.id);
    for(const seat of [0,1]){
      const {key,ask}=marginalia(level.id,seat);
      const site=level.sites.find(t=>t.key===key);
      assert.equal(site.operator,seat,`${level.id} ${site.name} ${ask}`);
      assert.ok(route.some(([owner,place])=>owner===seat&&place===key),`${level.id} ${key}`);
      assert.ok(ask.endsWith('？')&&ask.length>10&&ask.length<=45,`${level.id} ${ask}`);
      assert.ok(!ask.includes(level.story.truth));lines.add(ask);
    }
  }
  assert.equal(lines.size,levels.length*2);
});
test('先试房间本身，再补调查和交接，原来的努力保留，五十幕可以继续',async()=>{
  for(const l of levels){
    const w=game.create();
    if(l.id>1)game.input(w,0,{type:'visit',epoch:w.epoch,id:l.id});
    const {step,state:s}=actor(game,w,l),c=l.story,route=await routeOf(l.id);
    const index=route.findIndex(([,key,action])=>key===c.lock.key&&action===c.lock.action);
    assert.ok(index>=0,c.title);
    for(const move of route.slice(0,index))step(move);
    const before=structuredClone(s);
    assert.ok(step(route[index]).includes(c.lock.reason),c.title);
    assert.deepEqual(s,before,c.title);
    for(const move of [...prepare(c),...route.slice(index),...closeCase(l.id)])step(move);
    assert.ok(s.done,c.title);
  }
});
test('书房背灯未开时没有可接手机关，亮灯后才需要伙伴',()=>{
  const level=levels[3],s=level.initial();
  const active=()=>level.inspect(s,'screen',1).choices.some(([a])=>!isField(a)&&!isDesk(a));
  assert.equal(active(),false);
  level.apply(s,{key:'sketch',seat:0,action:'light'});
  assert.equal(active(),true);
});
