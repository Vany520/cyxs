import {levels} from '../levels.mjs';
import {makeRiddle,paths,permutations,validRule,flip,puzzleStages,testAnswer} from '../riddles.mjs';
import {restartRun,solve,riddleFor,tickRun,sideQuest} from '../extreme.mjs';
import assert from 'node:assert/strict';
const family=[0,0,0,0];let tests=0,instances=0;
function validate(q){const halves=q.sides;let solutions=[];if(q.kind===1){const bits=halves[0].map((j,i)=>j<0?halves[1][i]:j);for(let k=0;k<512;k++){const ids=bits.map((_,n)=>n).filter(j=>k>>j&1);if(ids.reduce(flip,bits).every(v=>v===1))solutions.push(ids)}}else if(q.kind===2){solutions=paths(q.n,halves.flat());for(const side of halves)assert(paths(q.n,side).length>1)}else{const all=permutations(q.n);for(const side of halves)assert(all.filter(p=>side.every(r=>validRule(r,p))).length>1);solutions=all.filter(p=>halves.flat().every(r=>validRule(r,p)))}assert.equal(solutions.length,1);assert(testAnswer(q,solutions[0]));return solutions[0]}
for(const l of levels)for(let stage of puzzleStages(l.index,l.stations.length)){
 instances++;for(let k=0;k<12;k++){const q=makeRiddle(l.index,stage,k*5719);validate(q);tests++;family[q.kind]++}}
const r={round:1};restartRun(r,23,false,723);assert(!r.puzzle);sideQuest(r,0,{op:'quest',round:1,version:0});assert(!r.puzzle);sideQuest(r,1,{op:'quest',round:1,version:1});const h=r.s.trial;const a=riddleFor(r,0),b=riddleFor(r,1);assert(!a.sides[1]&&!b.sides[0]&&!a.answer&&!b.answer);let i=0;
const empty=[{x:0,z:0,held:false},{x:0,z:0,held:false}];const send=(id,op,answer=[])=>solve(r,id,{op,stage:r.s.stage,revision:r.puzzle.revision,round:r.round,answer});
const before=r.s.t;for(i=0;i<10000;i++)tickRun(r,empty);assert.equal(r.s.t,before);send(0,'share');assert(riddleFor(r,1).sides[0]&&!riddleFor(r,0).sides[1]);
const right=validate(r.puzzle);
for(let j=0;j<12;j++){
 send(0,'solve',[1]);send(0,'solve',[2]);send(1,'solve',[3]);
 assert.deepEqual(riddleFor(r,0).draft,[1]);assert.deepEqual(riddleFor(r,1).draft,[3]);
 assert.equal(r.puzzle.revision,j+1);assert.equal(h.solved,0);assert.equal(r.s.stage,0)
}
send(0,'solve',right);send(1,'solve',[3]);assert.deepEqual(riddleFor(r,1).submitted,[true,false]);assert.deepEqual(riddleFor(r,1).draft,[3]);
send(1,'solve',right);assert(!r.puzzle&&h.solved===1);const pos=r.s.cats.map(p=>p.x);
for(i=0;i<120*300;i++)tickRun(r,empty);
assert.deepEqual(pos,r.s.cats.map(p=>p.x));assert.equal(r.s.stage,0);assert.equal(h.solved,1);
for(const key of ['failed','clock','lives','penalty','reason','initial'])assert(!(key in h));
console.log({instances,tests,family,privacy:'OK',wrongAnswers:13,confirmedPartner:'retained',idleSeconds:300})