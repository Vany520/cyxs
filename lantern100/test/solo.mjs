import assert from 'node:assert/strict';
import {test} from 'node:test';
import {practice} from '../ui/solo.js';

function open(id){
  let frame;
  const game=practice(id,v=>frame=v,()=>{});game.begin();
  return {game,frame,press:cmd=>game.move(0,0,false,cmd)};
}
test('暂停或切到后台时清除引路与排队跳跃，继续时不补走',()=>{
  const {game,press,frame}=open('open-window');
  press('walk');const p=frame.s.cats[0];assert.ok(p.walk);
  const {x,z}=p;game.visibility(true);assert.equal(frame.mode,'pause');assert.equal(p.walk,null);
  game.tick(8);game.send('pause',{value:false});game.tick(.5);assert.equal(p.x,x);assert.equal(p.z,z);
  press('jump');game.send('pause',{value:true});game.send('pause',{value:false});
  game.tick(.2);assert.equal(p.on,true);
});
test('拾光暂停返回时停在原拼图，不能从暂停中移动或转片',()=>{
  const {game,press,frame}=open('open-window');
  game.send('quest');const before=frame.side.tiles.slice();game.send('pause',{value:true});
  press('jump');game.send('turn',{tile:0});game.tick(.2);assert.deepEqual(frame.side.tiles,before);
  assert.equal(frame.s.t,0);game.send('pause',{value:false});assert.equal(frame.mode,'side');
  game.send('return');assert.equal(frame.mode,'play');assert.equal(frame.s.cats[0].on,true);
});
