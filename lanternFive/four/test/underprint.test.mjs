import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../core/session.mjs';
import {secondLook} from '../story/voices.mjs';
import {impression} from '../story/proofs.mjs';
import {reading,possessions,noteLines} from '../view/underprint.mjs';

test('200 件物证的手写批注在三行内，不让句末标点独占下一行',()=>{
  for(const {story:c} of levels)for(const i of c.finds.keys()){
    const text=secondLook(c,i),rows=noteLines(text);
    assert.equal(rows.join(''),text);assert.ok(rows.length<=3,text);
    for(const line of rows){
      assert.ok(line.length<=13&&line.length>1,text);
      assert.doesNotMatch(line,/^[。，！？：；、…」”）》]/u);
    }
  }
});

test('物证未到手不能翻读；两人只看到各自可以递给对方的旧印，不显示复原答案',()=>{
  let samples=0;
  for(const {initial,story:c} of levels){
    const {file}=initial();
    for(const other of [0,1]){
      const ctx={c,file,other},row=c.jig.rows[other],n=row.note.source;
      file.found.fill(-1);file.used=-1;
      assert.equal(reading(ctx,n),null);
      assert.deepEqual(possessions(ctx),[]);
      file.found.fill(0);assert.equal(reading(ctx,n).text,secondLook(c,n));
      file.used=1;file.found[0]=-1;assert.equal(reading(ctx,n).sample,false);
      file.found[0]=1;
      for(const i of [0,1,2,3]){
        const sheet=reading(ctx,i);
        assert.equal(sheet.sample,i===n);
        if(i!==n){assert.equal(sheet.text,secondLook(c,i));continue}
        assert.equal(sheet.view,impression(c,other).view);assert.equal(sheet.title,row.name);
        assert.ok(sheet.text);samples++;
      }
    }
  }
  assert.equal(samples,100);
});
test('举证顺序优先当前站和最近一次拾取，其他站的未收物证不混入',()=>{
  const {initial,story:c}=levels[0],{file}=initial();
  file.found=[1,-1,0,0];
  assert.deepEqual(possessions({c,file,p:{item:'paper'}}),[3,0,2]);
  assert.deepEqual(possessions({c,file,p:{item:'lamp'}}),[0,2,3]);
  file.found=[-1,0,-1,-1];
  assert.deepEqual(possessions({c,file,p:{item:'paper'}}),[1]);
  assert.equal(reading({c,file,other:1},-1),null);
});
