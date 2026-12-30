import test from 'node:test';
import assert from 'node:assert/strict';
import {windPlayer,fieldCue} from '../sound.mjs';
import {ambience} from '../weather.mjs';
import {sample} from '../../ui/foley.mjs';
import {ambience as base} from '../../../ui/weather.mjs';
import {paths} from './runbook.mjs';
import {pulse} from '../rules/wind.mjs';
import {travel} from '../rules/town.mjs';

test('邮车按车程逐站落戳，收齐后才响到站铃，重进不重复领奖',()=>{
  const s={runs:0},w={current:5,epoch:1,states:{5:s}},events=[],notices=[];
  const update=windPlayer(),audio={play:(w,a)=>events.push(a.data.option)};
  const frame=elapsed=>{w.elapsed=elapsed;update({world:w},audio,text=>notices.push(text))};
  frame(0);s.attempt=travel('RUURRDRUU',1);s.runs=1;s.delivered=true;frame(.1);
  for(let i=1;i<36;i++)frame(.11+i/10);
  assert.deepEqual(events,Array(4).fill('postStamp'));assert.deepEqual(notices,[]);
  frame(3.73);frame(5);w.epoch++;frame(7);
  assert.equal(events.at(-1),'arrivalBell');assert.equal(notices.length,1);
  assert.match(notices[0],/邮局/);
});

test('听筒与四格回声同拍，重听会截断旧声，静音格不出声',()=>{
  const update=windPlayer(),played=[];
  const s={phase:0,chime:0,file:{}},w={states:{3:s},epoch:1,current:3,players:[{item:'west'},{item:'east'}]};
  const audio={play:(w,a)=>played.push([w.elapsed,a.data.option])};
  const tick=n=>{w.elapsed=n*pulse;update({world:w,seat:0},audio)};
  tick(0);s.chime++;s.phase=1;
  for(const n of [0,.4,1.1,2.1,3.1,4.1])tick(n);
  assert.deepEqual(played.map(p=>p[1]),['rimSoft','rimFirm','rimSoft']);
  s.chime++;tick(4.5);w.players[0].item='';tick(5.6);assert.equal(played.length,4);
  assert.equal(fieldCue(3,'rest'),'');
});
test('五幕独立环境声平滑循环，动作音可生成，无削波和非数值',()=>{
  const rate=16000;
  for(const [n,steps] of paths.entries()){
    if(!n)continue;
    const data=ambience(n,rate);assert.notDeepEqual(data,base(n,rate));
    assert.ok(data[0]===0&&data.at(-1)===0&&data.some(v=>Math.abs(v)>.001));
    assert.ok(data.every(v=>Math.abs(v)<.1));
    const cues=new Set(steps.map(m=>fieldCue(n,m[2])));
    for(const key of cues)if(key)assert.ok(sample(key,44100).every(v=>Math.abs(v)<.8));
  }
  assert.deepEqual(ambience(6,rate),base(6,rate));
});
