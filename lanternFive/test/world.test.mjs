import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from '../core/world.mjs';
import {space} from '../core/path.mjs';

const front={key:'front',name:'扉页',seat:0,at:[0,1.6],focus:[0,1,0],peer:'back'};
const back={key:'back',name:'画纸',seat:1,at:[0,-1.6],focus:[0,1,0],peer:'front'};
const sample={id:1,spawn:[[-1,2],[1,2]],size:[10,8],sites:[front,back],blocks:[[0,0,4,1.8]],
  initial:()=>({open:false,done:false}),
  inspect:(s,key)=>({text:key==='front'?'纸面':'纸背',choices:s.done?[]:[['read','翻开']],clue:s.open?'有一只钟':'一抹铜绿'}),
  apply(s,{seat}){
    if(seat===0)s.open=true;
    else if(s.open)s.done=true;
    return s.done?'两枚印':'半枚印';
  }};
const sim=engine([sample,{...sample,id:4}]);
function send(w,seat,cmd){sim.input(w,seat,{epoch:w.epoch,rev:w.rev,...cmd})}
function go(w,seat,key){
  send(w,seat,{type:'go',key});
  for(let j=0;j<80;j++)sim.tick(w,1/30);
  assert.equal(w.players[seat].item,key);
}
function act(w,seat,key){send(w,seat,{type:'act',key,action:'read'})}
function solve(w){go(w,0,'front');act(w,0,'front');go(w,1,'back');act(w,1,'back')}

test('站点与地面绕障，卡住和极端坐标不穿柜',()=>{
  const area=space(sample);
  const points=area.route({x:0,z:2},{x:0,z:-2});
  assert.ok(points.length>=3);
  assert.equal(area.route({x:0,z:2},{x:0,z:0}),null);
  assert.equal(area.free({x:0,z:Infinity}),false);
  assert.equal(area.free({x:'1',z:0}),false);
  const p={x:0,z:2};
  area.slide(p,{x:0,z:-4});
  assert.equal(p.z,2);
});

test('未发现无笔记，观察不会自动写出未来状态，同一来源去重',()=>{
  const w=sim.create();assert.deepEqual(w.notes,[]);
  send(w,0,{type:'peek'});assert.deepEqual(w.notes,[]);
  go(w,0,'front');send(w,0,{type:'peek'});send(w,0,{type:'peek'});
  assert.equal(w.notes.length,1);assert.equal(w.notes[0].text,'一抹铜绿');
  act(w,0,'front');assert.equal(w.notes[0].text,'一抹铜绿');
  send(w,0,{type:'peek'});assert.equal(w.notes.at(-1).text,'有一只钟');
  assert.equal(w.notes.at(-1).seat,0);
});

test('再看一次回到当前物件状态，不抹掉笔记或推动机关',()=>{
  const w=sim.create(),p=w.players[0];go(w,0,'front');act(w,0,'front');
  assert.equal(p.reaction,'半枚印');
  send(w,0,{type:'peek'});assert.equal(p.reaction,'有一只钟');
  send(w,0,{type:'peek'});assert.equal(p.reaction,'');
  assert.equal(w.notes.length,1);assert.equal(w.rev,1);assert.equal(p.item,'front');
  send(w,0,{type:'peek'});assert.equal(p.reaction,'有一只钟');
  assert.equal(w.notes.length,1);
});

test('按角色、站位、动作及版本校验，不能远程代解或重放',()=>{
  const w=sim.create(true);
  act(w,0,'front');send(w,1,{type:'go',key:'front'});
  assert.equal(w.states[1].open,false);assert.equal(w.players[1].path.length,0);
  go(w,0,'front');send(w,0,{type:'act',key:'front',action:'bogus'});
  send(w,0,{type:'act',key:'back',action:'read'});
  assert.equal(w.states[1].open,false);
  const rev=w.rev;act(w,0,'front');go(w,1,'back');
  send(w,1,{type:'act',key:'back',action:'read',rev});
  assert.equal(w.states[1].done,false);
  send(w,1,{type:'move',x:1,z:0});act(w,1,'back');
  assert.equal(w.states[1].done,false);
});

test('片段切换保留中途成果，重玩不撤销纪念物，礼物只在解开后可玩',()=>{
  const w=sim.create();
  send(w,1,{type:'toy',id:1});assert.deepEqual(w.gifts,{});
  go(w,0,'front');act(w,0,'front');send(w,0,{type:'visit',id:4});
  assert.equal(w.current,4);assert.equal(w.states[4].open,false);
  send(w,0,{type:'visit',id:1});assert.equal(w.states[1].open,true);
  go(w,1,'back');act(w,1,'back');assert.ok(w.states[1].done);
  send(w,0,{type:'toy',id:1});send(w,1,{type:'toy',id:1});
  const gift=structuredClone(w.gifts[1]);assert.deepEqual(gift.turns,[1,1]);
  send(w,0,{type:'replay'});assert.equal(w.states[1].open,false);
  solve(w);assert.deepEqual(w.gifts[1],gift);assert.deepEqual(Object.keys(w.gifts),['1']);
});

test('换关需两席同意；断线、拒绝、过期确认和旧关动作不触发换关',()=>{
  const w=sim.create(true);const epoch=w.epoch;
  send(w,0,{type:'visit',id:4});assert.equal(w.current,1);
  const first=w.request.serial;
  send(w,0,{type:'respond',yes:true,serial:first});assert.equal(w.current,1);
  sim.suspend(w);assert.equal(w.request,null);
  send(w,1,{type:'respond',yes:true,serial:first});assert.equal(w.current,1);
  send(w,0,{type:'visit',id:4});send(w,1,{type:'respond',yes:false,serial:w.request.serial});
  assert.equal(w.request,null);assert.equal(w.current,1);
  send(w,0,{type:'visit',id:4});send(w,1,{type:'respond',yes:true,serial:first});
  assert.equal(w.current,1);send(w,1,{type:'respond',yes:true,serial:w.request.serial});
  assert.equal(w.current,4);assert.ok(w.epoch>epoch);
  send(w,0,{type:'visit',id:1,epoch});assert.equal(w.current,4);
  send(w,1,{type:'replay'});assert.equal(w.request.type,'replay');
  send(w,1,{type:'respond',serial:w.request.serial,yes:false});assert.equal(w.request,null);
});

test('非法输入与旁观动作不能污染世界，不共享两间房的数据',()=>{
  const w=sim.create(),other=sim.create();
  for(const cmd of [null,{}, {type:'toString'},{type:'visit',id:'__proto__'},{type:'go',key:3},
    {type:'point',x:NaN,z:0},{type:'move',x:Infinity,z:1}])sim.input(w,0,cmd);
  assert.deepEqual(w,other);solve(w);assert.ok(!other.states[1].done);
  assert.deepEqual(other.gifts,{});
});
