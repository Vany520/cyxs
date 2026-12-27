import test from 'node:test';
import assert from 'node:assert/strict';
import {available,chapters,echo,nearRoutes,optional,paths,perChapter} from '../core/voyage.mjs';

test('从卧室出发的每种剧情组合都能接到结尾，任意一条小径都不是主线的先决条件',t=>{
  const total=chapters.length*perChapter,queue=[{}],seen=new Set(['']);
  for(const gifts of queue){
    const id=Object.keys(gifts).join();
    const next=paths({gifts});
    if(!gifts[total])assert.ok(next.some(i=>!optional.includes(i)),id);
    else assert.ok(next.every(i=>optional.includes(i)),id);
    if(!next.length)assert.equal(Object.keys(gifts).length,total);
    for(const i of next){
      assert.equal(gifts[i],undefined);assert.ok(available(i,k=>gifts[k]));
      const value={...gifts,[i]:true},key=Object.keys(value).join();
      if(!seen.has(key)){seen.add(key);queue.push(value)}
    }
  }
  t.diagnostic(`沿信实际可达 ${seen.size} 个完成集合`);
});
test('近路必须走过才在回访时出现，外廊不越过花梯进入育苗层',()=>{
  const gifts={1:true,10:true,11:true,13:true};
  assert.deepEqual(nearRoutes({current:1,gifts}),[]);
  gifts[3]=true;assert.deepEqual(nearRoutes({current:1,gifts}),[3]);
  gifts[19]=true;assert.deepEqual(nearRoutes({current:19,gifts}),[11]);
  gifts[14]=true;assert.deepEqual(nearRoutes({current:19,gifts}),[11,17]);
  gifts[15]=true;assert.deepEqual(nearRoutes({current:15,gifts}),[13]);
});
test('热板和纸模、苗盘和挡风的先后不同，交接的实物记录不同',()=>{
  const line=(current,ids)=>echo({gifts:Object.fromEntries(ids.map(i=>[i,{}]))},current);
  assert.match(line(8,[5]),/板还热/);assert.match(line(8,[6]),/纸模/);
  assert.equal(line(8,[6,5]),line(8,[5,6]));
  assert.match(line(20,[18]),/空篮/);assert.match(line(20,[17]),/苗盘/);
  assert.match(line(20,[17,18]),/长了/);assert.match(line(1,[10]),/影子/);
});
test('新三章的回访读取经过的支线、双人取景选择和箱内外圈，不提前揭晓后续',()=>{
  const w={gifts:{25:true},states:{44:{}}};
  assert.match(echo(w,28),/浮牌/);assert.doesNotMatch(echo(w,28),/弯道/);
  w.gifts[26]=true;assert.match(echo(w,28),/弯道/);
  w.gifts[40]=true;assert.match(echo(w,40),/月月.*航图/);
  w.gifts[44]=true;w.states[44].printed=true;assert.match(echo(w,44),/窗景/);
  w.states[44].people=true;assert.match(echo(w,44),/剪影/);
  w.gifts[50]=true;assert.match(echo(w,50),/外圈/);assert.doesNotMatch(echo(w,50),/寄出|寄件人/);
});
