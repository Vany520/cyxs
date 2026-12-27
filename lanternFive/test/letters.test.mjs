import test from 'node:test';
import assert from 'node:assert/strict';
import {game,byId,levels,number} from '../core/session.mjs';
import {walks as routes} from './letter-points.mjs';

function journey(online=false){
  const w=game.create(online);
  const cmd=(seat,order)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...order});
  function wait(){for(let i=0;i<150;i++)game.tick(w,1/30)}
  function visit(id){
    cmd(0,id?{type:'visit',id}:{type:'replay'});
    if(w.request)cmd(1,{type:'respond',serial:w.request.serial,yes:true});
  }
  function use([seat,key,action]){
    if(w.players[seat].item!==key){cmd(seat,{type:'go',key});wait()}
    assert.equal(w.players[seat].item,key,`${w.current} ${key} 要能靠近`);
    const rev=w.rev;cmd(seat,{type:'act',key,action,rev});cmd(seat,{type:'act',key,action,rev});
    assert.equal(w.rev,rev+1,`${w.current} ${key} ${action}`);
  }
  function jump(seat,x,z){cmd(seat,{type:'point',x,z});wait();cmd(seat,{type:'jump'});wait()}
  return {w,cmd,use,visit,jump};
}
const onlyMain=({imprint,...core})=>core;
for(const online of [false,true])test(`${online?'两席':'单人'}全部回信与主线独立，先通关也能发现，不会重复领或重播`,async()=>{
  const {w,visit,use,cmd}=journey(online);
  for(const level of levels){
    const {id}=level,{route}=await import(`../levels/l${number(id)}.mjs`);
    visit(id);const s=w.states[id],extra=routes[id];
    if(online)route.forEach(use);
    if(s.aboard){cmd(0,{type:'home'});assert.ok(s.done&&!s.aboard)}
    const snapshot=structuredClone(onlyMain(s)),gifts=structuredClone(w.gifts);
    extra.forEach(use);assert.deepEqual(onlyMain(s),snapshot);assert.deepEqual(w.gifts,gifts);
    assert.equal(w.notes.filter(n=>n.id===id).length,1);
    assert.equal(w.notes.at(-1).text,level.letter);
    const [seat,key]=extra.at(-1);use([seat,key,'reprise']);extra.forEach(use);
    assert.equal(w.notes.filter(n=>n.id===id).length,1);
    if(!online)route.forEach(use);
    assert.ok(w.gifts[id]&&s.done);
  }
  visit(1);assert.equal(w.notes.length,levels.length);assert.equal(w.states[1].imprint,5);
  visit();assert.equal(w.notes.length,levels.length-1);assert.equal(w.states[1].imprint,0);
  assert.equal(Object.keys(w.gifts).length,levels.length);
});
test('所有小谜题的每个中间状态都能独立完成，主线通关前后都不需要重置场景',()=>{
  for(const level of levels)for(const done of [false,true]){
    const states=new Set([0]),good=new Set(),parents=new Map();
    for(const imprint of states){
      const base={...level.initial(),imprint,done};
      if(level.stamped(base)){good.add(imprint);continue}
      for(const {key} of level.sites.filter(t=>t.extra))for(const seat of [0,1]){
        for(const [action] of level.inspect(base,key,seat).choices){
          const s={...base};assert.ok(level.apply(s,{key,seat,action}));
          assert.deepEqual(onlyMain(s),onlyMain(base));states.add(s.imprint);
          if(!parents.has(s.imprint))parents.set(s.imprint,new Set());
          parents.get(s.imprint).add(imprint);
        }
      }
    }
    for(const target of good)for(const prev of parents.get(target)||[])good.add(prev);
    assert.deepEqual(good,states,`${level.title} ${done}`);
  }
});
test('毯纹与水岸可用真实跳跃代替触碰；普通地面、空中重按没有额外效果',()=>{
  const {w,jump,visit}=journey();jump(0,-1.12,1.2);assert.equal(w.rev,0);
  jump(0,-2.38,1.29);assert.equal(w.states[1].imprint,3);
  jump(1,2.38,1.29);assert.equal(w.notes.length,1);jump(0,-2.38,1.29);assert.equal(w.rev,2);
  visit(12);jump(1,2.5,3.1);jump(0,.4,3.8);
  assert.equal(w.notes.length,2);assert.equal(w.states[12].crossed,0);
});
test('船搁浅可推回、灯影按错可以重试、放线过长能收线、不同角色不能代按绞轮',()=>{
  const {w,use,visit,cmd}=journey(true);
  visit(12);use([0,'boat','leftBank']);assert.equal(w.notes.length,0);
  routes[12].forEach(use);assert.equal(w.notes.length,1);
  visit(16);use(routes[16][0]);use([1,'shade','moonKey']);routes[16].slice(1).forEach(use);
  assert.equal(w.notes.length,2);visit(20);
  for(let i=0;i<3;i++)use(routes[20][0]);
  cmd(0,{type:'act',key:'kite',action:'launch'});assert.equal(w.rev,3);
  use(routes[20].at(-1));assert.equal(w.notes.length,2);use([0,'kite','windIn']);use(routes[20].at(-1));
  assert.equal(w.notes.length,3);
});
test('有新站点仍可从两席到达，物证不改机关；同版本的双面动作只记一次',()=>{
  const {w,visit,use,cmd}=journey(true);visit(4);
  assert.ok(byId(4).sites.some(t=>t.key==='type'));
  use([1,'type','rotate']);cmd(1,{type:'peek'});
  assert.equal(w.notes.length,1);assert.equal(w.states[4].imprint,1);
  use([0,'press','feed']);use([0,'press','print']);assert.equal(w.notes.length,1);
  use([1,'type','rotate']);use([0,'press','print']);assert.equal(w.notes.length,2);
  assert.ok(!w.states[4].light&&!w.gifts[4]);
});
