import assert from 'node:assert/strict';
import {test} from 'node:test';
import {lobby} from '../server/lobby.mjs';
import {version} from '../core/rules.mjs';

function setup(){
  let t=1,n=1000000;
  const store={issue:()=>String(n++),close:()=>{},best:()=>true};
  const api=lobby(store,()=>t);
  const create=(data={})=>api.entry({version,op:'create',id:'open-window',nick:'   怡怡 ',...data});
  const a=create();
  const join=(nick='月月')=>api.entry({version,op:'join',room:a.room,nick});
  const b=join(),pair=b.view.pair;
  const cmd=(seat,op,payload={})=>api.input(seat,{round:1,op,pair,...payload});
  const tick=ms=>{t+=ms;api.tick()};
  const view=seat=>api.snapshot(seat);
  const confirm=()=>{cmd(a,'confirm');cmd(b,'confirm')};
  const ready=()=>{confirm();cmd(a,'loaded');cmd(b,'loaded')};
  return {api,tick,create,join,a,b,cmd,view,confirm,ready};
}
test('配对隔离、候选争抢、昵称过滤和两人加载门槛',()=>{
  const {a,b,view,cmd,join,tick}=setup();
  assert.ok(!view(b).s&&!view(b).chat);assert.equal(view(a).pair,view(b).pair);
  assert.throws(()=>join(),/pending/);assert.deepEqual(view(a).names,['怡怡','月月']);
  cmd(a,'confirm',{pair:'old'});cmd(b,'confirm');assert.equal(view(a).mode,'pair');
  cmd(a,'confirm');assert.equal(view(b).mode,'load');assert.throws(()=>join(),/full/);
  cmd(a,'loaded');tick(325);assert.equal(view(b).s.t,0);
  cmd(b,'loaded');tick(100);assert.ok(view(a).s.t>0);
  assert.ok(!JSON.stringify(view(a)).includes(b.key));
});
test('错房、非原席、旧代、旧轮次都不能驱动已锁定的角色',()=>{
  const {a,b,api,create,cmd,view,ready,tick}=setup();ready();const other=create();
  assert.throws(()=>view({...a,room:other.room}),/expired/);
  assert.throws(()=>api.entry({op:'resume',version,...{room:a.room,key:'bad'}}),/expired/);
  cmd(b,'input',{round:0,seq:999,act:'jump'});tick(75);assert.ok(view(a).s.cats[1].on);
  api.disconnect(b);const frozen=view(a).s.t;tick(1750);assert.equal(view(a).s.t,frozen);
  const next=api.entry({op:'resume',version,room:a.room,key:b.key});
  assert.notEqual(next.key,b.key);assert.throws(()=>cmd(b,'continue'),/expired/);
  cmd(next,'loaded');cmd(next,'continue');tick(93);assert.equal(view(a).s.t,frozen);
  cmd(a,'continue');tick(100);assert.ok(view(next).s.t>frozen);
});
test('可拒绝、超时、重新申请；已锁席退出关闭整房',()=>{
  const {a,b,cmd,join,tick,view}=setup();
  cmd(a,'reject');assert.throws(()=>view(b),/expired/);
  const next=join('  ');assert.equal(view(a).names[1],'旅人乙');
  for(let n=0;n<32;n++){cmd(a,'beat');tick(1000)}
  assert.throws(()=>view(next),/expired/);
  const last=join('夜邮');const pair=view(last).pair;
  cmd(a,'confirm',{pair});cmd(last,'confirm',{pair});cmd(last,'quit');
  assert.throws(()=>view(a),/missing/);assert.throws(()=>join(),/missing/);
});
test('房间时限 120 秒、聊天不冻住另一侧、限长与纯文本',()=>{
  const {a,b,cmd,view,tick,ready,api}=setup();ready();
  cmd(a,'chat',{text:'<b>一\u0000起</b>'});cmd(b,'input',{seq:1,x:.72,z:0});
  const x=view(b).s.cats[1].x;tick(200);assert.notEqual(view(a).s.cats[1].x,x);
  assert.equal(view(b).chat[0].text,'<b>一 起</b>');
  cmd(a,'chat',{text:'a'.repeat(161)});assert.equal(view(a).chat.length,1);
  api.disconnect(a);tick(119900);assert.equal(view(b).mode,'away');tick(110);assert.throws(()=>view(b),/missing/);
});
test('版本、关卡、房号校验，掉线后不补位',()=>{
  const {a,b,api,join,create,ready}=setup();
  assert.throws(()=>create({id:1}),/level/);
  assert.throws(()=>create({id:'unknown'}),/level/);assert.throws(()=>create({version:'old'}),/version/);
  assert.throws(()=>api.entry({version,op:'join',room:'111111'}),/badcode/);
  ready();api.disconnect(b);assert.throws(()=>join('月月'),/full/);
});
test('确认前房主刷新，必须重新核对候选，旧的同意不得延续',()=>{
  const {a,b,cmd,view,api,join}=setup();cmd(a,'confirm');
  const next=api.entry({op:'resume',version,room:a.room,key:a.key});
  assert.equal(view(next).mode,'waiting');assert.throws(()=>cmd(b,'confirm'),/expired/);
  assert.deepEqual(view(join()).accepted,[false,false]);
});
test('切后台的旧请求晚到，不得再次冻住已经回来并确认的搭档',()=>{
  const {a,b,cmd,ready,view}=setup();ready();
  cmd(a,'away',{mark:1});cmd(a,'back',{mark:2});cmd(a,'loaded');cmd(b,'continue');cmd(a,'continue');
  cmd(a,'away',{mark:1});assert.equal(view(a).mode,'play');
});
