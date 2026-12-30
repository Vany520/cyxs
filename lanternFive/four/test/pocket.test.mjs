import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../core/session.mjs';
import {useDesk} from '../core/folio.mjs';
import {impression} from '../story/proofs.mjs';
import {description} from '../ui/diagrams.mjs';
import {combine,plateNote,canLift} from '../view/pocket.mjs';

test('未收齐的材料、同一件、已制作过的组合都不能再提交，错误配对不丢物证',()=>{
  const {story:c,initial}=levels[0],s=initial(),{file}=s;
  for(const invalid of [-1,0,1,4,undefined,NaN])assert.equal(combine(file,0,invalid),null);
  file.found=[1,0,-1,1];
  for(const invalid of [-1,0,2,4,undefined,NaN])assert.equal(combine(file,0,invalid),null);
  const action=combine(file,3,1);assert.equal(action,'~make13');
  useDesk(c,s,{seat:0,action});assert.deepEqual(file.found,[1,0,-1,1]);assert.equal(file.maker,-1);
  useDesk(c,s,{seat:0,action:combine(file,1,0)});assert.equal(file.maker,0);
  assert.equal(combine(file,1,0),null);
});
test('五十幕现场台只在互递后展示收到的原样和批注，不泄露反推答案；压好自己的一面就放下',()=>{
  for(const {story:c,initial} of levels)for(const seat of [0,1]){
    const {file}=initial(),ctx={c,file,seat};
    assert.equal(canLift(ctx),false);assert.equal(plateNote(ctx),null);
    Object.assign(file,{found:[0,1,0,1],maker:0,used:1});file.shared[seat]=true;
    assert.equal(plateNote(ctx),null);file.shared[1-seat]=true;
    const {view,rule}=impression(c,seat),row=c.jig.rows[seat],kind=c.jig.kind;
    const text=kind==='sort'?[...view].map(i=>row.trace[+i]).join(' · '):kind==='echo'?[...view].join(' · '):description(kind,row,view);
    assert.deepEqual(plateNote(ctx),{name:row.name,text,rule});assert.equal(canLift(ctx),true);
    file.stamps[seat]=true;assert.equal(canLift(ctx),false);assert.equal(plateNote(ctx),null);
  }
});
