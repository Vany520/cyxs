import assert from 'node:assert/strict';
import test from 'node:test';
import {space,point} from '../core/path.mjs';
import {game,levels,simulator} from '../core/session.mjs';

const frames=180,hz=30;
const routes=new Map();
for(const level of levels){
  const {route}=await import(`../levels/l${String(level.id).padStart(3,'0')}.mjs`);
  routes.set(level.id,route);
}
function cmd(w,seat,data){game.input(w,seat,{epoch:w.epoch,rev:w.rev,...data})}
function visit(w,id){
  if(w.current===id)return;
  cmd(w,0,{type:'visit',id});
  if(w.online)cmd(w,1,{type:'respond',yes:true,serial:w.request.serial});
  assert.equal(w.current,id);
}
function go(w,seat,key){
  const p=w.players[seat];
  cmd(w,seat,{type:'go',key});
  for(let j=0;j<frames&&!p.item;j++)game.tick(w,1/hz);
  assert.equal(p.item,key,`${w.current} ${seat} 无法走到 ${key}`);
}
function play(w,[seat,key,action]){
  if(w.players[seat].item!==key)go(w,seat,key);
  const rev=w.rev;
  cmd(w,seat,{type:'act',key,action,rev});
  cmd(w,seat,{type:'act',key,action,rev});
  assert.equal(w.rev,rev+1,`${w.current} ${seat} ${key} ${action}`);
}
function returnFor(w,[seat,key,action]){
  const {epoch,current:id}=w,snapshot=structuredClone(w.states[id]);
  visit(w,id===1?2:1);visit(w,id);
  go(w,seat,key);
  // 已回到同一机关，手边的动作仍可用，但离开前发出的请求必须失效。
  cmd(w,seat,{type:'act',epoch,key,action});
  assert.equal(w.rev,0,`${id} ${key} 不应接收离开前的动作`);
  assert.deepEqual(w.states[id],snapshot,`${id} ${key} 回访不改变机关`);
}

test('全部片段的出生点、所有站点可两两绕行，角色不穿模',()=>{
  for(const level of levels){
    const area=space(level);
    const points=[...level.spawn,...level.sites.map(t=>t.at)].map(point);
    for(const a of points)for(const b of points)assert.ok(area.route(a,b),`${level.id} ${JSON.stringify([a,b])}`);
    for(const site of level.sites){
      const w=game.create();visit(w,level.id);
      go(w,site.seat??0,site.key);
      if(site.seat==null)go(w,1,site.key);
    }
  }
});
for(const online of [false,true]){
  test(`${online?'双席':'单机'}在每一步开始前换幕再回来，仍可续解全部机关`,t=>{
    const w=game.create(online);
    let count=0;
    for(const {id} of levels){
      visit(w,id);
      for(const step of routes.get(id)){
        returnFor(w,step);play(w,step);count++;
      }
      assert.ok(w.states[id].done&&w.gifts[id],`第 ${id} 幕回访后完成`);
    }
    assert.equal(Object.keys(w.gifts).length,levels.length);
    t.diagnostic(`完成 ${count} 次中途换幕、回访及过期输入检查`);
  });
  test(`${online?'双席':'单机'}逐一走近 ${levels.length} 个实景，发奖，重玩后可再通过`,()=>{
    const w=online?simulator.create():game.create();
    assert.equal(w.online,online);
    for(const level of levels){
      visit(w,level.id);
      const route=routes.get(level.id);
      assert.ok(route.length>=9);
      for(const step of route)play(w,step);
      assert.ok(w.states[level.id].done&&w.gifts[level.id]);
      cmd(w,0,{type:'toy',id:level.id});cmd(w,1,{type:'toy',id:level.id});
      assert.deepEqual(w.gifts[level.id].turns,[1,1]);
      cmd(w,0,{type:'replay'});
      if(online)cmd(w,1,{type:'respond',yes:true,serial:w.request.serial});
      assert.deepEqual(w.states[level.id],level.initial());
      for(const step of route)play(w,step);
      assert.ok(w.states[level.id].done);
      assert.deepEqual(w.gifts[level.id].turns,[1,1]);
    }
    assert.deepEqual(Object.keys(w.gifts),levels.map(l=>String(l.id)));
  });
}
