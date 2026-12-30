import test from 'node:test';
import assert from 'node:assert/strict';
import {paths,play,supply} from './runbook.mjs';

async function ready(id){
  const l=(await import('../domain.mjs')).openings[id-1],s=l.initial();
  supply(l).forEach(m=>play(l,s,m));
  return {s,act:(...m)=>play(l,s,m),finish:()=>paths[id].forEach(m=>play(l,s,m))};
}
test('换向柄联动；只有一组开关能凑出票面，出发还要车牌正确',async()=>{
  const {switches}=await import('../rules/station.mjs');
  const seen=new Set();
  for(let i=0;i<8;i++){
    let lights=7;
    for(const [j,a] of ['west','middle','east'].entries())if(i&(1<<j))lights=switches(lights,a);
    seen.add(lights);assert.equal(lights===5,i===7);
  }
  assert.equal(seen.size,8);
  const {s,act}=await ready(1);
  for(const k of ['west','middle','east'])act(0,'signal',k);
  act(1,'roll','depart');assert.ok(!s.arrived);
  act(1,'roll','turn');act(1,'roll','turn');act(1,'roll','depart');act(0,'car','unseal');
  assert.ok(s.file.ending&&!s.done);act(1,null,'~sign0');assert.ok(!s.done);
  assert.throws(()=>act(1,null,'~post'));act(0,null,'~sign0');act(1,null,'~post');assert.ok(s.done);
});
test('三舱连通，每一次水量守恒；最短七次，任何状态都可重来',async()=>{
  const {pour}=await import('../rules/glass.mjs');
  const queue=[['800',0]],seen=new Set(['800']);let shortest;
  for(const [v,n] of queue){
    if(v==='440')shortest=n;
    for(const pipe of ['ab','bc','ca']){
      const next=pour(v,pipe),parts=Array.from(next,Number);
      assert.equal(parts.reduce((a,b)=>a+b),8);assert.ok(parts.every((k,i)=>k>=0&&k<=[8,5,3][i]));
      if(!seen.has(next)){seen.add(next);queue.push([next,n+1])}
    }
  }
  assert.equal(shortest,7);
  const {act,s,finish}=await ready(2);
  act(1,'vent','prime');act(0,'tanks','ab');act(0,'gauge','clamp');assert.ok(!s.fixed);
  for(const v of seen){s.water=v;act(1,'vent','drain');assert.equal(s.water,'800')}
  finish();assert.ok(s.done);
});
test('风讯须有来有回。保留空拍和上次收听，重听不擦掉已确认的一端',async()=>{
  const {s,act}=await ready(3);
  act(0,'vane','gust');act(0,'vane','gust');act(0,'west','listen');
  for(const k of ['firm','firm','rest','soft','answer'])act(1,'east',k);
  assert.equal(s.phase,1);act(1,'east','erase');
  for(const k of ['soft','firm','rest','soft','answer','listen','listen'])act(1,'east',k);
  assert.equal(s.phase,3);assert.ok(!s.done);
  for(const k of ['soft','soft','firm','rest','answer'])act(0,'west',k);
  act(1,'receiver','release');assert.ok(s.done);
});
test('双面舞台，位置、形状、光距和滤片全部参与，只有一组完整重合',async()=>{
  const {aligned}=await import('../rules/theatre.mjs');
  let matches=0;
  for(let n=0;n<108;n++){
    const row={slide:n%3,pan:Math.floor(n/3)%3,depth:Math.floor(n/9)%3,flip:!!(Math.floor(n/27)%2),filter:n>=54};
    matches+=Number(aligned(row));
  }
  assert.equal(matches,1);
  const {s,act,finish}=await ready(4);act(1,'beam','fix');assert.ok(!s.fixed);
  finish();assert.ok(s.done);
});
test('发条邮车留着坏路位置；可以改路，更换桥位不必重写路线',async()=>{
  const {travel}=await import('../rules/town.mjs');
  assert.equal(travel('RUURRDRUU',1).success,true);
  assert.equal(travel('RUURRDRUU',0).success,false);
  assert.equal(travel('RUURRDRUU',0).at,6);
  assert.equal(travel('RUURRRDUU',1).success,false);
  let routes=[''];
  for(let n=0;n<9;n++){
    routes=routes.flatMap(r=>Array.from('UDLR',d=>r+d)).filter(r=>travel(r,1).trail.length===r.length+1);
  }
  assert.deepEqual(routes.filter(r=>travel(r,1).success),['RUURRDRUU']);
  const {s,act,finish}=await ready(5);
  act(0,'map','right');act(0,'map','up');act(0,'map','back');assert.equal(s.script,'R');
  act(0,'map','clear');assert.equal(s.script,'');finish();assert.ok(s.done);
  const retry=await ready(5);
  for(const step of paths[5].slice(0,-1))if(step[1]!=='bridge')retry.act(...step);
  assert.equal(retry.s.attempt.at,6);assert.equal(retry.s.delivered,false);
  retry.act(1,'bridge','pivot');retry.act(1,'motor','run');assert.ok(retry.s.delivered);
});
