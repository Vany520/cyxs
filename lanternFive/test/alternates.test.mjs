import assert from 'node:assert/strict';
import test from 'node:test';
import {byId,number} from '../core/session.mjs';
import {collection} from '../core/souvenirs.mjs';
import {player} from '../core/motion.mjs';
import {point} from '../core/path.mjs';
import {pickPoint} from './physical.mjs';

// 按同一个实物上同时可做的动作分组。即使两种接手方式同名，也分别从各自站位验证。
function alternatives(level){
  const queue=[level.initial()],seen=new Set(),frames=new Map();
  for(const s of queue){
    const stamp=JSON.stringify(s);
    if(seen.has(stamp)||s.done)continue;
    seen.add(stamp);
    for(const site of level.sites)for(const seat of site.seat==null?[0,1]:[site.seat]){
      const {key}=site,actions=level.inspect(s,key,seat).choices.map(choice=>choice[0]);
      if(!actions.length)continue;
      const name=[key,seat,...actions].join(':');
      if(!frames.has(name))frames.set(name,{s,site,seat,actions});
      if(site.extra&&s.imprint&&actions.includes('reprise'))continue;
      for(const action of actions){
        const next={...s};level.apply(next,{seat,key,action});
        if(!seen.has(JSON.stringify(next)))queue.push(next);
      }
    }
  }
  return [...frames.values()];
}
for(const id of Object.keys(collection).map(Number)){
  test(`${number(id)} 首次出现的各组操作都能直接点击，包括调整与撤回`,async t=>{
    const {build}=await import(`../levels/s${number(id)}.mjs`),level=byId(id);
    const view=build({level}),root=view.root,players=[player(level,0),player(level,1)];
    const failures=[],covered=new Set();
    for(const {s,site,seat,actions} of alternatives(level)){
      const p=players[seat],key=site.key;
      Object.assign(p,point(site.at),{item:key});
      if(id>20)view.update({s,seat,key,players,time:0,dt:1,epoch:1});
      view.update({s,seat,key,players,time:2,dt:1,epoch:1});root.updateMatrixWorld(true);
      for(const action of actions){
        covered.add(`${key}:${action}`);
        const pos=pickPoint({level,s,p,root},{key,action},[390,844]);
        if(!pos)failures.push({key,action,seat});
      }
    }
    t.diagnostic(`检查 ${covered.size} 种触碰`);
    assert.deepEqual(failures,[]);
  });
}
