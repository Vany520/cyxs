import assert from 'node:assert/strict';
import {makeGame,step,operate,objective,still,taskAt,FPS} from '../core/game.mjs';
import {solution} from '../core/devices.mjs';

export function run(id){
  const s=makeGame(id),trace=[],input=[still(),still()],events=[];
  const emit=(name,i)=>events.push([name,i,s.t]);
  function tick(n=1){
    for(let f=0;f<n&&!s.won;f++)step(s,input,emit);
    assert.ok(s.t<60000,`timeout ${id} ${s.stage}`);
  }
  function press(i,cmd='call'){
    trace.push([s.t,i,cmd]);return operate(s,i,cmd,emit);
  }
  function reach(i){
    const goal=objective(s,i);
    if(!goal.near)press(i,'walk');
    for(let n=0;n<600&&s.cats[i].walk&&!s.won;n++)tick();
    tick(12);
    return objective(s,i);
  }
  return {s,tick,trace,input,events,press,reach};
}

export function playOne(game,i){
  const {s,press,reach,tick}=game,initial=objective(s,i),job=reach(i);
  if(initial.kind!==job.kind)return;
  if(s.won||job.kind==='wait'||s.flight)return;
  if(job.kind==='travel'||job.kind==='exit')return;
  assert.ok(job.near,`${s.id} ${i} unreachable ${JSON.stringify(job)}`);
  if(job.kind==='hook'){
    press(i,'one');press(i);
  }else if(job.kind==='device'){
    const {task}=taskAt(s,i);
    const actions=game.decide?.(task.puzzle,i)??solution(task.puzzle,s.devices[i]);
    for(const cmd of actions)press(i,cmd);
  }else press(i);
  tick(16);
}

export function finish(game,start=0){
  const {s,tick}=game;
  for(let n=0;n<100&&!s.won;n++){
    if(s.finishAt!=null){tick(FPS*4);continue}
    if(s.flight){tick(24);continue}
    playOne(game,(n+start)%2);
  }
  assert.ok(s.won,`stuck ${s.id}: ${JSON.stringify([s.stage,...[0,1].map(i=>objective(s,i))])}`);
  return game;
}
