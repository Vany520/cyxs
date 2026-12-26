import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cue,sample} from '../ui/foley.mjs';
import {newGift,play} from '../core/gifts.mjs';

function sound(g,option){return cue({current:1,gifts:{4:g}},{name:'toy',data:{option},gift:4})}
test('翻到书铃所在页或拨铃发清响，塞纸改闷响，换页只听纸声',()=>{
  const g=newGift(4),w={current:1,gifts:{4:g}};
  const page=id=>cue(w,{name:'page',data:{id:String(id)}});
  assert.equal(sound(g,'ring'),'bell');assert.equal(page(4),'bell');assert.equal(page(12),'paper');
  play(g,1,'paper');assert.equal(sound(g,'ring'),'dull');assert.equal(page(4),'dull');
  play(g,0,'pin:1');assert.equal(page(4),'paper');
  assert.equal(cue(w,{name:'journal'}),'dull');assert.equal(cue(w,{name:'pin',data:{id:'1'}}),'dull');
  play(g,1,'paper');assert.equal(cue(w,{name:'journal'}),'bell');
});
test('点实物与点动作同一声，木齿、布料、落水都能区分；移动地面不响',()=>{
  for(const [current,key,action,name] of [[1,'steps','receive','paper'],[4,'cord','pull','gear'],
    [12,'path','step','rain'],[16,'seam','vent','cloth'],[20,'winch','haul','gear']]){
    const w={current,gifts:{}};
    assert.equal(cue(w,{name:'canvas',data:{type:'act',key,action}}),name);
    assert.equal(cue(w,{name:'option',data:{key,option:action}}),name);
    assert.equal(cue(w,{name:'canvas',data:{type:'point'}}),'');
  }
});
test('单次拟音有起落，无削波，书铃有持续余声且闷响明显缩短',()=>{
  const rate=48000;
  for(const name of ['tap','wood','bell','dull','gear','rain','paper','cloth','wind']){
    const data=sample(name,rate);
    assert.ok(data.length>rate*.04&&data.length<rate*1.5);
    let peak=0;
    for(const v of data)peak=Math.max(peak,Math.abs(v));
    assert.ok(peak>.025&&peak<.75,`${name}: ${peak}`);
    assert.ok(Math.abs(data[0])<.001&&Math.abs(data.at(-1))<.001);
  }
  assert.ok(sample('bell',rate).length>3*sample('dull',rate).length);
});
