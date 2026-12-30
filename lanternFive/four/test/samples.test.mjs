import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {levels,number} from '../core/session.mjs';
import {pickPoint} from '../../test/physical.mjs';
import {point} from '../../core/path.mjs';
import {scenes} from '../view/traces.mjs';

const displays=[[1280,800],[390,844],[320,568],[844,390]];
const samples=levels.filter(l=>![1,4,12].includes(l.id));
const nodes=root=>{
  const all=[];
  root.traverse(n=>{if(/^take[0-3]$/.test(n.userData.action))all.push(n)});
  return all;
};
function checkShape(g){
  const size=new Box3().setFromObject(g).getSize(new Vector3());
  assert.ok(size.length()>.32&&size.length()<1.7,`${g.name}: ${size.toArray()}`);
  assert.ok(Math.min(...size.toArray())>.012);
  let count=0;
  g.traverseVisible(node=>{
    if(node.isMesh)count+=(node.geometry.index||node.geometry.attributes.position).count/3;
  });
  assert.ok(count>10&&count<9000,`${g.name}: ${count} triangles`);
}
function checkRays(ctx,tag){
  for(const size of displays){
    const hit=pickPoint(ctx,tag,size);
    assert.ok(hit,`${ctx.level.id} ${tag.action} ${tag.key} ${size.join('x')}`);
  }
}
async function checkSite(level,attach){
  const {build}=await import(`../../levels/s${number(level.id)}.mjs`);
  const {root,update}=build({level}),s=level.initial();
  const sync=attach(root,level),[g,...rest]=nodes(root);
  assert.equal(rest.length,0);assert.ok(g,`第 ${level.id} 幕缺实物`);
  const {site:key,action}=g.userData,index=Number(action.at(-1));
  const item=level.story.finds[index];
  assert.equal(item.key,key);assert.equal(g.name,item.name);
  const t=level.sites.find(t=>t.key===key),seat=t.operator??t.seat??0;
  const players=level.spawn.map((at,i)=>({...point(at),item:'',seat:i}));
  Object.assign(players[seat],point(t.at),{item:key});
  const ctx={root,level,p:players[seat],s,players,time:10,dt:1,epoch:1,key,seat};
  update(ctx);sync(ctx);root.updateMatrixWorld(true);
  checkShape(g);checkRays(ctx,{key,action});
  assert.equal(level.apply(s,{key,seat,action}),`${item.name} · ${item.fact}`);
  sync(ctx);assert.equal(g.visible,false);
  sync({...ctx,s:level.initial()});assert.equal(g.visible,true);
}
test('三幕专门布置的八件物证必须在正确的物件上，多个接触面指向同一份证据',async()=>{
  const groups=[[1,[0,1,2,3]],[4,[2,3]],[12,[1,2]]];
  for(const [id,items] of groups){
    const level=levels[id-1],{build}=await import(id===1?'../levels/s001.mjs':`../../levels/s${number(id)}.mjs`);
    const {root}=build({level});scenes[id](root);
    const tags=nodes(root).map(n=>`${n.userData.site}:${n.userData.action}`);
    const expected=items.map(i=>`${level.story.finds[i].key}:take${i}`);
    assert.deepEqual([...new Set(tags)].sort(),expected.sort());
  }
});
test('其余四十七幕均有按剧情命名、可被近景射线点中、拾取后消失且可复位的模型',async t=>{
  const {placeSample}=await import('../view/samples.mjs');
  for(const level of samples)await t.test(`${number(level.id)} ${level.story.title}`,()=>checkSite(level,placeSample));
});
