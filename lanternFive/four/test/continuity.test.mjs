import test from 'node:test';
import assert from 'node:assert/strict';
import esbuild from 'esbuild';
import {fileURLToPath} from 'node:url';
import {levels,game,byId} from '../core/session.mjs';
import {actor,closeCase,routeOf,prepare,solveRow,exchange} from './walk.mjs';
import {codaText} from '../core/folio.mjs';
import {publisher,receive} from '../../link/wire.mjs';
import {sessionBinding} from '../binding.cjs';

// 和本机启动器使用同一个装配规则，检查从存档重放时确实走 4.0 的白名单。
async function memory(){
  const root=fileURLToPath(new URL('../../core/',import.meta.url));
  const {outputFiles}=await esbuild.build({stdin:{resolveDir:root,contents:`
    export {readTrip,saveTrip} from './checkpoint.mjs';export {game,levels,byId} from './session.mjs';`},
    plugins:[sessionBinding()],bundle:true,write:false,platform:'node',format:'esm'});
  return import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));
}
const json=value=>JSON.parse(JSON.stringify(value));
test('单人途中、五十幕整程存档重新演算，核对手账归属、收尾和防伪',async()=>{
  const v=await memory();assert.equal(v.levels[0].title,'来自明天的信');
  const w=v.game.create();
  for(const l of v.levels){
    if(l.id!==1)v.game.input(w,0,{type:'visit',epoch:w.epoch,id:l.id});
    const {step}=actor(v.game,w,l);
    for(const move of prepare(l.story)){
      step(move);
      if(l.id===1&&move[2]==='~spin'){
        const loaded=v.readTrip(json(v.saveTrip(w,1)),false);
        assert.deepEqual(loaded.world.states,w.states);assert.equal(loaded.seat,1);
      }
    }
    const choices=l.id===50?[0,1]:[0,0];
    for(const move of [...await routeOf(l.id),...closeCase(l.id,choices)])step(move);
  }
  assert.equal(Object.keys(w.gifts).length,50);
  const saved=v.saveTrip(w,1),restored=v.readTrip(json(saved),false);
  assert.deepEqual(restored.world.states,w.states);assert.deepEqual(restored.world.gifts,w.gifts);
  assert.deepEqual(restored.world.visited,w.visited);
  assert.ok(saved.steps.length<3000);assert.ok(Buffer.byteLength(JSON.stringify(saved))<100000);
  assert.throws(()=>v.readTrip({...saved,steps:[[1,1,'paper','~post']]},false));
  assert.throws(()=>v.readTrip({...saved,steps:[[1,0,'lamp','~make01']]},false));
  assert.throws(()=>v.readTrip({...saved,steps:[[1,0,'lamp','take3']]},false));
  console.log('50 幕回放',saved.steps.length,'步',Buffer.byteLength(JSON.stringify(saved)),'字节');
});
test('双人交替分享，恢复原席，可选择的四种结尾都由两人本人决定',async()=>{
  const v=await memory();const endings=new Set();
  for(const a of [0,1])for(const b of [0,1]){
    const w=v.game.create(true),send=(seat,cmd)=>v.game.input(w,seat,{epoch:w.epoch,...cmd});
    send(0,{type:'visit',id:50});send(1,{type:'respond',serial:w.request.serial,yes:true});
    const {state,step}=actor(v.game,w,v.byId(50));
    const moves=prepare(v.byId(50).story);
    for(const m of moves.slice(0,6))step(m);
    step(moves[7]);assert.deepEqual(state.file.shared,[false,true]);
    for(const m of [moves[6],...moves.slice(8),...await routeOf(50)])step(m);
    assert.equal(state.done,false);
    step([0,null,`~sign${a}`]);step([0,null,'~post'],false);assert.equal(state.done,false);
    const next=v.readTrip(v.saveTrip(w,1),true);
    const other=actor(v.game,next.world,v.byId(50));
    other.step([1,null,`~sign${b}`]);other.step([1,null,'~post']);
    assert.ok(other.state.done);assert.deepEqual(other.state.file.signed,[a,b]);
    endings.add(codaText(50,other.state.file.signed));
  }
  assert.equal(endings.size,4);
});
test('两边任意顺序验印，记忆不会因去别处而丢失，伙伴能收到增量',()=>{
  const w=game.create(),pack=publisher();let client=receive(null,json(pack(w,true)));
  const {step,state,send}=actor(game,w,byId(1));
  for(const m of prepare(levels[0].story).slice(0,6))step(m);
  step(exchange(levels[0].story)[0]);
  for(const a of solveRow(levels[0].story.jig,1))step([1,null,a]);
  assert.deepEqual(state.file.stamps,[false,true]);
  client=receive(client,json(pack(w)));assert.deepEqual(client.states[1].file,state.file);
  send(0,{type:'visit',id:12});send(0,{type:'visit',id:1});
  assert.deepEqual(w.states[1].file,client.states[1].file);
});
