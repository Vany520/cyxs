import assert from 'node:assert/strict';
import {test} from 'node:test';
import {run,finish,playOne} from './play.mjs';
import {choices,solution,device,preview} from '../core/devices.mjs';
import {level} from '../core/book.mjs';
import {taskAt} from '../core/game.mjs';

function replay(n,side,option){
  const g=run(n),second=[],choice=level(n).rounds[0].tasks[side].puzzle;
  g.decide=(p,i)=>{
    if(p===choice)return [choices[option],'call'];
    if(g.s.stage===1){
      const task=taskAt(g.s,i).task;
      second.push([i,p.label,solution(task.puzzle,device())]);
    }
  };
  finish(g);
  const placed=g.s.places.find(place=>place.i===side&&place.stage===0);
  assert.equal(placed.choice,option);assert.equal(g.s.falls,0);
  return second;
}
for(const [n,side] of [[60,1],[89,0],[90,1],[92,1],[93,0],[95,0],[98,1],[99,0]]){
  test(`${n} ${level(n).name} 分支持续影响下一段解法`,()=>{
    const first=level(n).rounds[0].tasks[side].puzzle;
    const legal=first.options.flatMap((o,i)=>o.road?[i]:[]);assert.equal(legal.length,2);
    const [left,right]=legal.map(option=>replay(n,side,option));
    const cmds=data=>data.map(([seat,,plan])=>[seat,plan]);
    assert.notDeepEqual(cmds(left),cmds(right));
    assert.notDeepEqual(left.map(v=>v[1]),right.map(v=>v[1]));
  });
}
function lead(n,route){
  const g=run(n),i=level(n).rounds[0].lead,other=1-i;
  const p=taskAt(g.s,i).task.puzzle;
  assert.equal(p.kind,'duet');g.reach(i);
  g.press(i,'two');assert.ok(g.s.devices[i].error);assert.deepEqual(g.s.devices[i].moves,[]);
  const notes=p.patterns[route];
  notes.forEach(j=>g.press(i,choices[j]));
  assert.deepEqual(g.events.filter(([key])=>key.startsWith('tone')).map(([key])=>key),notes.map(j=>'tone'+j));
  g.press(i);assert.equal(g.s.places[0].choice,route);g.tick(1200);playOne(g,other);
  const response=taskAt(g.s,other).task.puzzle,keys=solution(response,device());
  assert.ok(preview(response,device()).text);finish(g);return keys;
}
for(const n of [54,84])test(`${n} 领奏可选择两种乐句，错音不丢当前进度，回奏与领奏相配`,()=>{
  assert.notDeepEqual(lead(n,0),lead(n,1));
});
