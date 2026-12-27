import test from 'node:test';
import assert from 'node:assert/strict';
import {game,byId,levels,number} from '../core/session.mjs';
import {saveTrip,readTrip} from '../core/checkpoint.mjs';
import {point} from '../core/path.mjs';
import {siteAt} from '../core/motion.mjs';

const send=(w,seat,cmd)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd});
const pass=(w,n=40)=>{for(let i=0;i<n;i++)game.tick(w,1/30)};
const copy=w=>JSON.parse(JSON.stringify(w));
function step(w,[seat,key,action]){
  const site=siteAt(byId(w.current),key,w.states[w.current]);
  Object.assign(w.players[seat],point(site.at),{item:key});
  send(w,seat,{type:'peek'});send(w,seat,{type:'act',key,action});
}
test('50 幕旅程可还原机关、物证、重玩过的礼物、印章和抵达的顺序',async()=>{
  const w=game.create();
  for(const level of levels){
    const {id}=level,{route}=await import(`../levels/l${number(id)}.mjs`);
    if(id!==1)send(w,0,{type:'visit',id});
    for(const move of route)step(w,move);
    assert.equal(w.states[id].done,true,`${id}`);
  }
  send(w,0,{type:'toy',id:4,action:'pin:31'});send(w,0,{type:'toy',id:1,action:'rock'});
  send(w,1,{type:'toy',id:1,action:'paper'});send(w,1,{type:'replay'});
  const record=copy(saveTrip(w,1)),{world:next,seat}=readTrip(record,false);
  assert.equal(seat,1);assert.equal(next.current,50);assert.equal(next.visited.length,50);
  assert.deepEqual(next.states,w.states);assert.deepEqual(next.notes,w.notes);assert.deepEqual(next.gifts,w.gifts);
  assert.deepEqual(readTrip(copy(saveTrip(next,seat)),false).world.states,w.states);
  assert.ok(Buffer.byteLength(JSON.stringify(record))<96000);
});
test('共同回忆不包含普通聊天、即时状态或未揭晓的出拳，留信仅收信人能标已读',async()=>{
  const w=game.create(true),{route}=await import('../levels/l001.mjs');
  for(const move of route)step(w,move);
  send(w,0,{type:'toy',id:1,action:'scissors'});send(w,1,{type:'chat',text:'临时消息'});
  send(w,0,{type:'letter',text:'下次一起去海边。'});assert.equal(w.mail.length,1);
  send(w,0,{type:'openLetter',seq:1});assert.equal(w.mail[0].opened,false);
  send(w,1,{type:'openLetter',seq:1});assert.equal(w.mail[0].opened,true);
  send(w,1,{type:'invite',action:'hug'});send(w,0,{type:'answer',yes:true,serial:w.offer.serial});pass(w,100);
  const record=saveTrip(w,1),text=JSON.stringify(record);assert.doesNotMatch(text,/临时消息|scissors|token/);
  const {world:next}=readTrip(copy(record),true);assert.deepEqual(next.mail,w.mail);
  assert.equal(next.elapsed,Math.floor(w.elapsed));assert.deepEqual(next.thread,[]);assert.equal(next.pair,null);
  assert.ok(next.firsts.hug);assert.equal(next.gifts[1].hands[0],'');assert.equal(next.online,true);
  assert.throws(()=>readTrip(record,false));
});
test('存档不接受伪造机关、越界关卡、脚本字段或未经校验的记录',()=>{
  const w=game.create();step(w,[0,'steps','receive']);pass(w);
  const data=saveTrip(w,0);
  for(const change of [{current:51},{version:999},{seat:'0'},{steps:[[1,0,'steps','bolt']]},
    {steps:[[1,1,'steps','receive']]},{firsts:{'<script>':{id:1}}},{steps:Array(20000).fill([1])},
    {mail:[{seq:1,seat:1,id:1,text:'字'.repeat(241),opened:false}]}]){
    assert.throws(()=>readTrip({...copy(data),...change},false));
  }
  const restored=readTrip({...copy(data),states:{1:{paper:'<img src=x>'}}},false);
  assert.deepEqual(restored.world.states,w.states);assert.equal(restored.world.current,1);
});
