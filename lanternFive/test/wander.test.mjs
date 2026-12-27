import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Color} from 'three';
import {byId,number} from '../core/session.mjs';
import {space} from '../core/path.mjs';
import {player} from '../core/motion.mjs';

async function visit(id){
  const level=byId(id),{build}=await import(`../levels/s${number(id)}.mjs`);
  const {root,update}=build({level}),players=[0,1].map(n=>player(level,n));
  const s=level.initial(),area=space(level);
  const draw=(time,more={})=>update({s,time,players,dt:.12,key:'',epoch:1,...more});
  const find=name=>root.getObjectsByProperty('name',name);
  draw(0);return {players,s,draw,find,area};
}
const step=(seat=0,type='step')=>({type,seat,side:seat});
test('桶堆、城垛、潮礁不能穿过，仍走得到旁边的机关',()=>{
  for(const [id,x,z] of [[23,5.677,-3.42],[25,5.54,3.827],[25,6.2,-1.582],[29,6.196,1.1]]){
    const level=byId(id),area=space(level);
    for(const d of [-1,1])assert.equal(area.free({x:d*x,z}),false);
    for(const site of level.sites)assert.ok(area.route(player(level,0),{x:site.at[0],z:site.at[1]}));
  }
});
test('沙印按真实脚步生成，双席可辨，潮闸开启才起浪，回访与减弱动效不重放',async()=>{
  const {players,s,draw,find}=await visit(24),[marks]=find('沙印'),[foam]=find('抹去脚印的浪边');
  assert.ok(marks?.isInstancedMesh&&foam);
  draw(1,{events:[step(0),step(1,'land')]});assert.equal(marks.count,3);
  const a=new Color(),b=new Color();marks.getColorAt(0,a);marks.getColorAt(1,b);
  assert.ok(!a.equals(b));assert.equal(foam.visible,false);
  players[0].item='weir';draw(2,{events:[step()]});assert.equal(marks.count,3);
  s.tide=2;draw(3);draw(3.35);assert.equal(foam.visible,true);
  draw(6);assert.equal(marks.count,0);assert.equal(foam.visible,false);
  draw(7,{events:[step(1)]});assert.equal(marks.count,1);
  draw(7.1,{epoch:2});assert.ok(!marks.visible&&!foam.visible);
  draw(8,{calm:true,events:[step(1)]});assert.ok(!marks.visible&&!foam.visible);
});
test('浅湾沙印池有上限，礁洞落水波纹独立消退',async()=>{
  for(const id of [25,26]){
    const {draw,find}=await visit(id),[marks]=find('沙印');assert.ok(marks);
    for(let j=0;j<80;j++)draw(1+j/60,{events:[step(1,'land')]});
    assert.ok(marks.count>2&&marks.count<=32);draw(32);assert.ok(!marks.visible);
  }
  for(const id of [22,29]){
    const {draw,find}=await visit(id),rings=find('潮石涟漪');assert.equal(rings.length,2);
    draw(1,{events:[step(0,'land'),step(1)]});assert.equal(rings[0].visible,true);assert.ok(!rings[1].visible);
    draw(2);assert.ok(rings.every(n=>!n.visible));
  }
});
test('环线有两个能到达的灯脚，不用抢拍，同灯不误判成两人接力',async()=>{
  for(const id of [32,33,34,35,37,39,40]){
    const {players,s,draw,find,area}=await visit(id),state=structuredClone(s);
    const lights=find('踏灯'),[paper]=find('环线彩纸');
    const front=lights.filter(n=>n.position.z>0&&area.free(n.position));
    assert.ok(front.length>=2,`第 ${id} 关`);assert.ok(!paper.visible);
    const move=(seat,i)=>{const {x,z}=front.at(i).position;Object.assign(players[seat],{x,z})};
    move(0,0);move(1,0);draw(1);assert.ok(front[0].visible&&!paper.visible);
    move(1,-1);draw(5);draw(5.25);assert.ok(paper.visible,`第 ${id} 关`);
    draw(9);assert.ok(!paper.visible);draw(10);assert.ok(!paper.visible);
    move(1,0);draw(11);move(1,-1);draw(12);draw(12.2);assert.ok(paper.visible);
    draw(13,{calm:true});assert.ok(!paper.visible);assert.deepEqual(s,state);
  }
});
test('两侧布巷分别给任一席让路，特写不遮挡，收起后能再穿行',async()=>{
  for(const id of [42,47]){
    const {players,draw,find,area}=await visit(id),curtains=find('让路的门帘');
    assert.equal(curtains.length,2);
    for(const [i,n] of curtains.entries()){
      const {x,z}=n.position;assert.ok(area.free({x,z}));
      Object.assign(players[1-i],{x,z});
    }
    draw(1);draw(1.5);assert.ok(curtains.every(n=>n.scale.x<.4));
    players.forEach(p=>{p.z=4});draw(3);draw(4);assert.ok(curtains.every(n=>n.scale.x>.9));
    draw(5,{key:'loop'});assert.ok(curtains.every(n=>!n.visible));
    draw(6,{calm:true});assert.ok(curtains.every(n=>n.visible));
  }
});
