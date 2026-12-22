import assert from 'node:assert/strict';
import {center,branchX,gates} from '../../river.mjs';
import {score} from '../core/game.mjs';

export function boat(g,dir){
  const {s,tick,press}=g;
  for(let j=0;j<205&&!s.won;j++){
    const b=s.boat,target=gates[b.visit],d=b.d;
    let x=target&&target.d-d<9?target.x:center(d+7);
    if(d>17&&d<37){press(0,dir<0?'left':'right');press(1,dir<0?'left':'right')}
    if(d>=26&&d<37)x=center(37)+dir*3;
    if(d>=37&&d<66)x=branchX(d+6,b.fork);
    const err=x-b.x-b.angle*4;
    if(err>-.8||s.t-b.last[0]>139)press(0,'row');
    if(err<.8||s.t-b.last[1]>139)press(1,'row');
    tick(54);
  }
  assert.ok(s.won,JSON.stringify(s.boat));assert.equal(s.boat.fork,dir);
  assert.deepEqual(score(s),[6,6]);assert.ok(s.boat.strokes.every(n=>n>0));return g;
}
