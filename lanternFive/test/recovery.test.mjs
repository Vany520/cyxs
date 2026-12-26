import assert from 'node:assert/strict';
import {test} from 'node:test';
import {levels,number} from '../core/session.mjs';
import {exists,station,belongs} from '../core/motion.mjs';

// 只折叠动画次数；伞下是否转过圈会改变下一次敲伞的反馈，单独保留。
const counters={12:['spin','knock'],16:['pats','tries'],20:['pull']};
const maxStates=30000;
function signature(id,s){
  for(const name of counters[id]||[])s[name]=Number(!!s[name]);
  return JSON.stringify(s);
}
function* actions(level,s){
  for(const seat of [0,1]){
    const fixed=station(s,{seat});
    for(const site of level.sites){
      const {key}=site;
      if(fixed&&key!==fixed||!exists(site,s)||!belongs(site,{seat}))continue;
      const {choices}=level.inspect(s,key,seat);
      for(const [action] of choices)yield {seat,key,action};
    }
  }
}
function graph(level){
  const nodes=new Map(),queue=[];
  function find(s){
    const key=signature(level.id,s);
    if(nodes.has(key))return nodes.get(key);
    const node={state:s,parents:[],winnable:s.done};
    queue.push(node);nodes.set(key,node);
    assert.ok(queue.length<=maxStates,'需核对是否新增了未归一化的动画计数');
    return node;
  }
  find(level.initial());
  let edges=0;
  for(const node of queue){
    const s=Object.freeze(node.state);
    if(s.done)continue;
    for(const action of actions(level,s)){
      const next={...s};
      assert.ok(level.apply(next,action),'动作后应有反馈');
      const child=find(next);
      if(child!==node)child.parents.push(node);
      edges++;
    }
  }
  return {nodes:queue,edges};
}
for(const level of levels){
  test(`${number(level.id)} 所有可达机关状态仍有解，不需要重玩`,t=>{
    const {nodes,edges}=graph(level);
    const queue=nodes.filter(n=>n.winnable);
    t.diagnostic(`${nodes.length} 个状态，${edges} 次动作，${queue.length} 个达成状态`);
    assert.ok(queue.length>0);
    for(const node of queue){
      for(const prev of node.parents){
        if(prev.winnable)continue;
        prev.winnable=true;queue.push(prev);
      }
    }
    const stuck=nodes.filter(n=>!n.winnable);
    assert.equal(stuck.length,0,JSON.stringify(stuck[0]?.state));
  });
}
