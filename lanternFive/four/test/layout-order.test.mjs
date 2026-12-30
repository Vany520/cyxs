import assert from 'node:assert/strict';
import test from 'node:test';
import {cases} from '../story/index.mjs';

test('四件齐全时，材料分布覆盖六种位置；收取顺序不会重新洗牌',async()=>{
  const {contents}=await import('../ui/order.mjs');
  const positions=new Set();
  for(const {id} of cases){
    const list=contents(id,[0,1,0,1]);
    assert.deepEqual([...list].sort(),[0,1,2,3]);
    assert.deepEqual(contents(id,[1,0,1,0]),list);
    assert.deepEqual(contents(id,[-1,0,1,-1]),list.filter(i=>[1,2].includes(i)));
    positions.add([list.indexOf(0),list.indexOf(1)].sort().join(''));
  }
  assert.equal(positions.size,6);
});
test('递给对面的证据上下错开：两席答案有四种位置组合，且重开不变',async()=>{
  const {offer}=await import('../ui/order.mjs');
  const pairs=cases.map(c=>[0,1].map(seat=>{
    const list=offer(c.id,seat);
    assert.deepEqual(offer(c.id,seat),list);assert.deepEqual([...list].sort(),[2,3]);
    return list.indexOf(c.jig.rows[1-seat].note.source);
  }).join(''));
  for(const position of ['00','01','10','11'])assert.ok(pairs.filter(pair=>pair===position).length>=7,position);
});
