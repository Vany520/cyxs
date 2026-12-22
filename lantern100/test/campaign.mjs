import assert from 'node:assert/strict';
import {test} from 'node:test';
import {levels,level,exists,seats} from '../core/book.mjs';
import {items,paths} from '../core/format.mjs';
import {objective,ghost,score,taskAt,FPS} from '../core/game.mjs';
import {solution,device,choices} from '../core/devices.mjs';
import {run,finish,playOne} from './play.mjs';
import {boat} from './river.mjs';
import {branchX,gates} from '../../river.mjs';

test('百关连续，十章不换皮约束，旧事件不会抢新关号',()=>{
  assert.equal(levels.length,100);assert.equal(new Set(levels.map(l=>l.id)).size,100);
  assert.equal(new Set(levels.map(l=>l.kind)).size,22);assert.equal(new Set(levels.map(l=>l.line)).size,100);
  assert.equal(new Set(levels.map(l=>l.name)).size,100);assert.ok(!exists(101));
  assert.ok(levels.filter(l=>l.kind==='牵引').length<=10);
  for(let ch=0;ch<10;ch++){
    const page=levels.filter(l=>l.ch===ch),types=new Set(page.map(l=>l.kind));
    assert.equal(page.length,10);assert.ok(types.size>=5);
    for(const kind of types)assert.ok(page.filter(l=>kind===l.kind).length<=2,kind);
  }
  levels.forEach((l,i)=>{
    assert.equal(l.index,i+1);assert.equal(level(l.id),l);assert.match(l.id,/^[a-z-]+$/);
    assert.notEqual(l.kind,levels[i-1]?.kind,l.name);assert.ok(l.rank>=1&&l.rank<=5);
    assert.equal(ghost(run(l.id).s),l.index>=80);assert.equal(!!run(l.id).s.boat,l.index===28);
    assert.equal(l.event==='spin',l.index===38);assert.equal(l.event==='farewell',l.index===78);
    assert.equal(l.event==='windowKnock',l.index===79);assert.equal(l.event==='reunion',l.index===100);
    assert.equal(l.rounds.some(r=>r.trail.includes('bounce')),l.index===35);
  });
  assert.equal(level(51).name,'门铃醒了');assert.equal(level(100).name,'这次，碰到了');
});
function checkDevice(p,title){
  if(!p)return;
  if(p.kind==='reply'){[p.fallback,...p.options].forEach(q=>checkDevice(q,title));return}
  if(p.route)assert.ok(p.route.every(index=>index<4&&p.lanes[index]),title+' 落点未配置');
  const plan=solution(p,device());
  assert.equal(plan.at(-1),'call',title+JSON.stringify(p));
  assert.ok(plan.length>1,title+' 初始即解 '+p.kind);
  if(p.kind==='fork')for(const {road} of p.options)if(road)assert.ok(paths[road]);
}
test('任务携带物、谜题求解、路径、首尾数据完整',()=>{
  for(const l of levels){
    assert.ok(l.event==='boat'||l.rounds.length);
    for(const r of l.rounds){
      assert.ok(r.length>5.1);assert.ok(r.lead>=0&&r.lead<3);
      for(const i of seats){
        const t=r.tasks[i];assert.ok(t.title);assert.ok(!t.item||items[t.item],l.name);
        assert.ok(paths[r.trail[i]],l.name);checkDevice(t.puzzle,l.name);
      }
    }
  }
});
function alone(id,i){
  const g=run(id);
  for(let n=0;n<12;n++){
    const job=objective(g.s,i);if(job.kind==='wait')break;
    playOne(g,i);
  }
  g.tick(4*FPS);assert.equal(g.s.won,false);assert.equal(g.s.stage,0);assert.equal(g.s.open[i],0);
  assert.equal(g.s.cats[i].pad,0);assert.equal(g.s.cats[1-i].pad,0);
}
function replay(l,i){
  if(l.event==='boat')return boat(run(l.id),i?1:-1);
  alone(l.id,i);
  const g=finish(run(l.id),i),{s,events}=g;
  assert.equal(s.falls,0,`${l.name} 意外失足`);assert.equal(ghost(s),l.index>=80&&l.index<100);
  for(const who of seats){
    assert.equal(s.cats[who].pad,l.rounds.length);assert.equal(s.open[who],l.rounds.length);
    assert.equal(events.filter(([e,k])=>e==='bridge'&&k===who).length,l.rounds.length);
  }
  assert.equal(events.filter(([e])=>e==='toss').length,l.index===38?1:0);
  assert.equal(events.filter(([e])=>e==='win').length,1);
  assert.equal(score(s)[1],l.rounds.length*2);return g;
}
for(const l of levels)test(`${l.index} ${l.name} 双起手回放与缺席验证`,()=>{
  for(const i of seats)replay(l,i);
});
test('水上邮差：一人停桨不出发；两条支流漏门只退本门',()=>{
  for(const i of seats){
    const g=run(28),dir=i?1:-1;
    for(let j=0;j<20;j++){g.press(i,'row');g.tick(53)}
    assert.equal(g.s.boat.d,0);
    Object.assign(g.s.boat,{visit:2,d:gates[2].d-.001,x:branchX(gates[2].d,dir)+dir*2.351,fork:dir,
      last:[g.s.t,g.s.t],speed:6,turn:0,angle:0});g.s.found=3;g.tick(1);
    const b=g.s.boat;assert.equal(b.visit,2);assert.equal(g.s.found,3);
    assert.equal(b.x,branchX(b.d,dir));boat(g,dir);
  }
});
test('两人航标一致时顺着共同意愿分流，分歧时允许船头决定，不用重划',()=>{
  for(const x of [-1,1])for(const same of [true,false]){
    const g=run(28),b=g.s.boat;
    Object.assign(b,{visit:2,d:36.999,x:2.15+x,speed:5,last:[g.s.t,g.s.t]});
    const wish=x===1?'left':'right';g.press(0,wish);g.press(1,same?wish:x===1?'right':'left');
    const held=b.x;g.tick();assert.equal(b.fork,same?-x:x);assert.ok(Math.abs(b.x-held)<.2);
    g.tick(90);assert.equal(b.fork,same?-x:x);assert.ok(b.d>=37);
  }
});
test('两岸分离时冲刺和跳跃不能越过一侧边界',()=>{
  for(const l of levels.filter(l=>l.plane!=='together')){
    const g=run(l.id);
    g.input[0].x=1;g.input[1].x=-1;g.tick(9);g.press(0,'dash');g.press(1,'jump');
    for(let n=0;n<98;n++){g.tick();assert.ok(g.s.cats[1].x-g.s.cats[0].x>1.6,l.name)}
  }
});
test('每个可走分支都能从起点走到终点，错误分支不能放行',()=>{
  for(const l of levels){
    for(const [stage,r] of l.rounds.entries())for(const seat of seats){
      const puzzle=r.tasks[seat].puzzle;if(puzzle?.kind!=='fork')continue;
      puzzle.options.forEach(({road},idx)=>{
        const g=run(l.id);
        g.decide=(p,i)=>{
          if(p!==puzzle||i!==seat)return;
          if(!road){
            g.press(i,choices[idx]);g.press(i);assert.equal(g.s.open[1-i],stage);
            assert.ok(g.s.devices[i].error);g.press(i,'undo');return;
          }
          return [choices[idx],'call'];
        };
        finish(g);assert.equal(g.s.falls,0,l.name+' '+idx);
        if(road)assert.equal(g.s.places.find(v=>v.i===seat&&v.stage===stage).road,road);
      });
    }
  }
});
