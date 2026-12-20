import assert from 'node:assert/strict';
import {action,restartRun,signal,tickRun,objective,sideQuest,riddleFor,solve} from '../game.mjs';
import {levels,act,tile} from '../campaign.mjs';
import {labels} from '../locks.mjs';
const zero={x:0,z:0,held:false};
const r={round:1};
function step(frames,input=zero){for(let i=0;i<frames;i++)tickRun(r,[input,zero])}
function start(level){restartRun(r,level,false,111);return r.s}
for(const level of levels){
  const s=start(level.index);
  const initial=s.cats[1].x;
  assert(labels[act(s).key]);assert(s.cats.every((_,i)=>objective(s,i).text));
  step(74);assert(!s.won);assert.equal(s.stage,0);
  if(s.boat)continue;
  step(166,{x:-1,z:0,held:false});assert(s.falls>0);assert.equal(s.cats[1].x,initial);
  assert.equal(s.cats[0].pad,0);assert.equal(s.cats[1].pad,0);assert(!s.won);
}
const s=start(1);
step(67,{x:-.45,z:-.92,held:false});step(80);assert(!s.gate.fixed);
const version=()=>({op:'quest',version:s.trial.sideVersion,round:1});
sideQuest(r,0,version());assert(!r.puzzle);sideQuest(r,1,version());assert(r.puzzle);
assert.equal(riddleFor(r,1).sides[0],null);
const t=s.t;step(20);assert.equal(s.t,t);
sideQuest(r,1,{...version(),op:'backToTrail'});assert(!r.puzzle);step(1);assert.equal(s.t,t+1);
sideQuest(r,0,version());sideQuest(r,1,version());
for(const i of [0,1])solve(r,i,{op:'solve',stage:r.puzzle.stage,revision:0,round:1,answer:r.puzzle.answer});
assert.equal(s.trial.solved,1);assert(!r.puzzle);
const train=start(39);signal(train,0);assert.equal(train.cats[0].hit,-1);
const zeroX=tile(train,0,0).x;assert.equal(zeroX,0);
const first=start(1);action(first.cats[0],'jump');step(20);assert(first.cats[0].y>0);
console.log('50 initial states, 49 recovery points, one-sided plate, optional clue isolation, pause/resume, joint answer and early knock verified');
