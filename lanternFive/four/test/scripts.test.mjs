import test from 'node:test';
import assert from 'node:assert/strict';
import {levels,number} from '../../core/session.mjs';
import {cases} from '../story/index.mjs';

test('五十幕合印后，现场发现各自独立，不将操作步骤当作结论',async()=>{
  const {insight}=await import('../story/insights.mjs');
  const lines=cases.map(c=>insight(c.id));
  assert.equal(new Set(lines).size,cases.length);
  for(const text of lines){
    assert.ok(text?.length>=10&&text.length<=26,text);
    assert.doesNotMatch(text,/点击|按下|第一步|下一步|前往|按钮/);
  }
  assert.match(lines[0],/鞋灰.*百叶|百叶.*鞋灰/);
});

test('五章有各自的事件、问题、实物、发现与余音',()=>{
  assert.deepEqual(cases.map(c=>c.id),levels.map(l=>l.id));
  for(const key of ['title','opening','question','truth','after','deduction']){
    assert.equal(new Set(cases.map(c=>c[key])).size,levels.length,key);
    for(const c of cases)assert.ok(c[key]?.length>=4,`${c.id}: ${key}`);
  }
  assert.ok(new Set(cases.map(c=>c.jig.kind)).size>=5);
  assert.match(cases[0].opening,/明天/);
  assert.match(cases[3].question,/页/);
  assert.match(cases[11].truth,/伞/);
  assert.match(cases.at(-1).truth,/十八分/);
});

function validateRow(row,kind){
  assert.ok(row.name.length>0);
  assert.ok(row.trace.length>=3);
  if(kind==='sort')assert.equal(new Set(row.trace).size,row.trace.length);
  if(kind==='load')assert.match(row.trace,/^[左右]{3,4}$/);
  if(kind==='echo')assert.match(row.trace,/^[轻重歇]{4,6}$/);
  if(kind==='print')assert.match(row.trace,/^[0-3][0-2][0-2]$/);
  if(kind==='path'){
    assert.match(row.trace,/^[上下左右]{3,6}$/);
    let x=1,y=1;
    for(const dir of row.trace){
      x+=Number(dir==='右')-Number(dir==='左');y+=Number(dir==='下')-Number(dir==='上');
      assert.ok([x,y].every(n=>n>=0&&n<=2),`${row.name}: ${row.trace}`);
    }
  }
}

for(const l of levels)test(`${number(l.id)} · 四份调查物、器具、两面印迹与机关位置`,async()=>{
  const c=cases[l.id-1];assert.equal(c.id,l.id);
  const site=key=>l.sites.find(t=>t.key===key);
  assert.equal(c.finds.length,4);
  assert.equal(new Set(c.finds.map(f=>f.name)).size,4);
  assert.ok(new Set(c.finds.map(f=>f.key)).size>=3);
  for(const f of c.finds){
    assert.ok(site(f.key),`${l.id} ${f.key}`);
    assert.ok(f.fact.length>=10&&f.verb.length>=2&&f.name.length>=2,f.name);
  }
  assert.ok(site(c.tool.key)&&!site(c.tool.key).extra,c.tool.key);
  assert.ok(c.tool.effect.length>=10&&c.tool.name.length>1&&c.tool.verb);
  assert.ok(['print','sort','path','echo','load'].includes(c.jig.kind));
  assert.equal(c.jig.rows.length,2);c.jig.rows.forEach(row=>validateRow(row,c.jig.kind));
  const {route}=await import(`../../levels/l${number(l.id)}.mjs`);
  assert.ok(route.some(([,key,action])=>key===c.lock.key&&action===c.lock.action),`${l.id} ${c.lock.key}/${c.lock.action}`);
  assert.ok(c.help.length>15&&c.lock.reason.length>5);
});
