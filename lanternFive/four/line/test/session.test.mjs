import test from 'node:test';
import assert from 'node:assert/strict';
import {runtime} from './runtime.cjs';
import {walkthrough,titles} from './runbook.mjs';
import {closeCase,routeOf,prepare,actor} from '../../test/walk.mjs';

const fresh=()=>runtime(true);
const act=(game,w,seat,cmd)=>game.input(w,seat,{rev:w.rev,epoch:w.epoch,...cmd});
function travel(game,w,id){
  if(w.current===id)return;
  act(game,w,0,{type:'visit',id});
  if(w.online)act(game,w,1,{type:'respond',yes:true,serial:w.request.serial});
  assert.equal(w.current,id);
}
function action({game,byId},w,[seat,key,action]){
  const rev=w.rev;
  if(key){
    act(game,w,seat,{type:'go',key});
    for(let n=0;n<200&&w.players[seat].path.length;n++)game.tick(w,.05);
    assert.equal(w.players[seat].item,key);
  }else key=byId(w.current).anchors[seat];
  act(game,w,seat,{type:'act',key,action});
  assert.equal(w.rev,rev+1,`${w.current} ${seat} ${key} ${action}`);
}
test('4.1 只替换开场五幕；4.0 房间和旧章节不被覆盖',async()=>{
  const [next,base]=await Promise.all([fresh(),runtime(false)]);
  assert.equal(base.port,19644);assert.equal(next.port,19646);
  assert.equal(next.levels.length,50);assert.notEqual(next.edition,base.edition);
  assert.deepEqual(next.levels.slice(0,5).map(l=>l.title),titles);
  for(const [k,t] of next.levels.entries()){
    assert.equal(next.caseAt(t.id).title,t.title);
    if(k>=5){assert.equal(base.byId(t.id).title,t.title);continue}
    const c=t.story;
    for(const seat of [0,1])assert.ok(t.sites.some(v=>v.key===next.marginalia(t.id,seat).key&&v.operator===seat));
    for(const n of [0,1,2,3])assert.ok(next.secondLook(c,n).length>6);
    assert.notEqual(next.clipping(t.id).text,base.clipping(t.id).text);
    assert.notEqual(next.reverseNote(t.id),base.reverseNote(t.id));
    assert.notEqual(next.names[t.id],base.names[t.id]);
  }
});
for(const online of [false,true])test(`${online?'同房':'单人'}：逐个事件回放、逐幕收信、直达第六幕`,async()=>{
  const env=await fresh(),{game,levels,readTrip,saveTrip,departures}=env,w=game.create(online);
  for(const level of levels.slice(0,5)){
    const id=level.id;travel(game,w,id);
    const extra=level.sites.find(t=>t.extra);
    for(const m of [[1,extra.key,'souvenir'],...walkthrough(level,!online)]){
      action(env,w,m);
      const restored=readTrip(saveTrip(w,0),online).world;
      assert.deepEqual(restored.states[id],w.states[id]);
      assert.ok(restored.notes.some(n=>n.text===level.letter));
    }
    assert.ok(w.states[id].done&&w.gifts[id]);assert.equal(departures(w)[0],id+1);
  }
  travel(game,w,6);assert.equal(levels[5].title,'镜中铅字');
});
async function finishPrior(env,w,level){
  const {step}=actor(env.game,w,level);
  const steps=[...prepare(level.story),...await routeOf(level.id),...closeCase(level.id)];
  for(const move of steps)step(move);
  assert.ok(w.states[level.id].done,level.title);
}
test('4.0 的首关存档在旧版读回，新版不能把它误当新首关',async()=>{
  const [game40,game41]=await Promise.all([runtime(false),fresh()]);
  const w=game40.game.create(false);
  await finishPrior(game40,w,game40.levels[0]);
  const data=game40.saveTrip(w,0);
  assert.deepEqual(game40.readTrip(data,false).world.states[1],w.states[1]);
  assert.throws(()=>game41.readTrip(data,false));
});
for(const online of [false,true])test(`4.1 ${online?'两席':'单人'}从 1 到 50 幕完成、整段存读和奖励保留`,async()=>{
  const env=await fresh(),{game,levels,saveTrip,readTrip}=env,w=game.create(online);
  for(const level of levels){
    const id=level.id;travel(game,w,id);
    if(id<=5)for(const move of walkthrough(level))action(env,w,move);
    else await finishPrior(env,w,level);
    assert.ok(w.states[id].done&&w.gifts[id],level.title);
  }
  const data=saveTrip(w,1),restored=readTrip(data,online);
  assert.equal(restored.seat,1);assert.equal(restored.world.current,50);
  assert.deepEqual(restored.world.states,w.states);assert.deepEqual(restored.world.gifts,w.gifts);
  assert.equal(Object.keys(restored.world.gifts).length,50);
});
