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
function* actions(level,s,seats){
  for(const seat of seats){
    const fixed=station(s,{seat});
    for(const site of level.sites){
      const {key}=site;
      if(fixed&&key!==fixed||!exists(site,s)||!belongs(site,{seat}))continue;
      const {choices}=level.inspect(s,key,seat);
      for(const [action] of choices)yield {seat,key,action};
    }
  }
}
function graph(level,seats=[0,1]){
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
    for(const action of actions(level,s,seats)){
      const next={...s};
      assert.ok(level.apply(next,action),'动作后应有反馈');
      const child=find(next);
      if(child!==node)child.parents.push(node);
      edges++;
    }
  }
  return {nodes:queue,edges};
}
test('五十幕的主机关都要换手；绣星、纸船和灯影允许独自玩',t=>{
  let count=0,moves=0;
  for(const seat of [0,1]){
    const optional=[];
    for(const level of levels){
      const {nodes,edges}=graph(level,[seat]);
      count+=nodes.length;moves+=edges;
      assert.equal(nodes.some(n=>n.state.done),false,`${number(level.id)} 席 ${seat} 独自通关`);
      if(nodes.some(n=>level.stamped(n.state)))optional.push(level.id);
    }
    assert.deepEqual(optional,[1,12,16]);
  }
  t.diagnostic(`独立探索 ${count} 个单席状态，${moves} 个动作`);
});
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
