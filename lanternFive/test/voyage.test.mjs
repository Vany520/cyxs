import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,byId,number} from '../core/session.mjs';
import {names,newGift,play} from '../core/gifts.mjs';

const titles='窗台初见 换我托住你 两只小脚印 铃铛藏在书里 星屑分两袋 书脊上的捷径 书页绕钟行 一封暖信 错落的灯芯 最后一盏灯 露珠小径 为你撑伞 叶子渡口 并蒂花开 雨衣口袋 小猪睡中间 花房的镜子 风车堤岸 借一片荷叶 花冠下护苗'.split(' ');
const rewards='小影戏 滚轮书挡 脚印滚章 口袋书铃 砂漏坠 活字夹 翻页风标 留窗纸灯 袖珍望窗 折屏夜景 露珠扣 檐雨伞 叶脉小舟 并蒂窗坠 晴天兜 荞麦小枕 雾面镜 兜风别针 漂花杯 花冠风铃'.split(' ');
test('设计稿两章二十个标题、实景和互动纪念物一一对应',()=>{
  assert.deepEqual(levels.slice(0,20).map(l=>l.title),titles);
  assert.deepEqual(levels.slice(0,20).map(l=>names[l.id]),rewards);
  for(const {id,sites} of levels){
    assert.ok(sites.length>=3);assert.equal(new Set(sites.map(t=>t.key)).size,sites.length);
    const gift=newGift(id);assert.equal(play(gift,0,'bad-move'),false);
    assert.ok(play(gift,0));assert.ok(play(gift,1));assert.deepEqual(gift.turns,[1,1]);
  }
});
for(const [index,{title}] of levels.entries())test(`${number(index+1)} ${title} 两席互相接手、物证和独立收尾`,async()=>{
  const l=byId(index+1);assert.ok(l,`缺少 ${title}`);
  const {route}=await import(`../levels/l${number(l.id)}.mjs`),s=l.initial();
  assert.ok(route.length>=9);assert.ok(route.filter(([seat],i)=>i&&route[i-1][0]!==seat).length>=2);
  for(const actor of [0,1])assert.ok(route.filter(([seat])=>seat===actor).length>=2);
  for(const [seat,key,action] of route){
    const page=l.inspect(s,key,seat);assert.ok(page.clue&&page.text,`${key} 无物证`);
    assert.ok(page.choices.some(([name])=>name===action),`${key} ${action} ${JSON.stringify(page)}`);
    const before=structuredClone(s);l.apply(s,{key,seat,action:'bad-move'});assert.deepEqual(s,before);
    assert.equal(s.done,false);assert.ok(l.apply(s,{key,seat,action}));
  }
  assert.equal(s.done,true);assert.ok(l.letter);
});
test('两章的故事顺序允许跳过四条支线，分岔可以任意顺序汇合',async()=>{
  const {available,optional}=await import('../core/voyage.mjs');
  const sides=optional.filter(i=>i<=20);assert.deepEqual(sides,[2,3,15,19]);
  const opened=new Set(),can=id=>available(id,k=>opened.has(k));
  assert.ok(can(1)&&!can(2)&&!can(11));
  for(const id of [1,7,5,4,6,8,9,10,11,13,14,17,12,16,18,20]){
    if(id===6)assert.ok(!can(8));
    if(id===14)assert.ok(can(19));
    if(id===12)assert.ok(!can(20));
    assert.ok(can(id),String(id));opened.add(id);
  }
  assert.ok(sides.every(can));
});
