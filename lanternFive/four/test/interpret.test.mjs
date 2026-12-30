import assert from 'node:assert/strict';
import test from 'node:test';
import {cases,caseAt} from '../story/index.mjs';
import {openFile} from '../core/folio.mjs';
import {targetOf,applyPlate,route,totals} from '../core/plates.mjs';
import {impression} from '../story/proofs.mjs';

function verify(jig,seat,raw){
  const {kind,rows}=jig;
  assert.equal(raw.length,rows[seat].trace.length);
  if(kind==='print')assert.match(raw,/^[0-3][0-2]{2}$/);
  if(kind==='sort')assert.deepEqual([...raw].sort(),[...targetOf(kind,rows[seat])]);
  if(kind==='path')assert.ok(route(raw).flat().every(n=>n>=0&&n<=2));
  if(kind==='load')assert.match(raw,/^[左右]+$/);
  if(kind==='echo')assert.match(raw,/^[轻重歇]+$/);
}
test('入门保留直读，后段原件有能读懂的物理差异，勉强照抄不会通过',()=>{
  const harder=new Set(),kinds=new Set();
  for(const c of cases)for(const seat of [0,1]){
    const {view,rule}=impression(c,seat),{kind,rows}=c.jig,target=targetOf(kind,rows[seat]);
    verify(c.jig,seat,view);
    if(!rule){assert.equal(view,target);continue}
    assert.ok(c.id>5);assert.ok(rule.length>8&&rule.length<43,rule);
    assert.notEqual(view,target,`${c.id} ${seat} ${rule}`);
    const file=openFile(c);file.shared=[true,true];file.rows[seat]=view;
    applyPlate(c,file,{seat,action:'~press'});assert.equal(file.stamps[seat],false);
    file.rows[seat]=target;applyPlate(c,file,{seat,action:'~press'});assert.ok(file.stamps[seat]);
    harder.add(c.id);kinds.add(kind);
  }
  assert.ok(harder.size>=30);assert.equal(kinds.size,5);
});
test('从镜后看左右相反，回声和胶卷逆读，冲偏的配重需要归位',()=>{
  assert.equal(impression(caseAt(17),0).view,'310');
  assert.equal(impression(caseAt(29),0).view,'歇轻轻重');
  assert.equal(impression(caseAt(36),1).view,'3210');
  assert.equal(impression(caseAt(28),0).view,'左下右右上');
  assert.deepEqual(totals(impression(caseAt(30),0).view),[3,4]);
});

test('第十二幕第三拍脚步已停，伞轮却多走了一格才停；海螺的回声晚一拍',()=>{
  const [feet,wheels]=caseAt(12).jig.rows.map(row=>row.trace);
  assert.equal(feet.indexOf('歇'),2);
  assert.equal(wheels.indexOf('歇'),feet.indexOf('歇')+1);
  assert.equal(wheels[2],'轻');
  const [voice,echo]=caseAt(29).jig.rows.map(row=>row.trace);
  assert.equal(echo,voice.at(-1)+voice.slice(0,-1));
});

test('同一张合印必须在两席都盖好后才显出两行复原结果',async()=>{
  const {comparison}=await import('../ui/compare.mjs');
  for(const c of cases){
    const file=openFile(c),ctx={c,file};
    file.rows=c.jig.rows.map(row=>targetOf(c.jig.kind,row));
    file.stamps[0]=true;
    assert.equal(comparison(ctx),'');
    file.stamps[1]=true;
    const html=comparison(ctx);
    for(const row of c.jig.rows)assert.ok(html.includes(row.name),`${c.id}: ${row.name}`);
    assert.ok(!html.includes('undefined'));
    assert.equal(html.includes('data-side="both"'),c.jig.kind==='echo');
  }
});

test('合听的另一排使用单独的短音，沿用机关音量，不改变原始单听和其他声音',async()=>{
  const {sample,cue}=await import('../ui/foley.mjs');
  const {channelFor}=await import('../../ui/audio.mjs');
  const w={current:12,gifts:{}},rate=48000;
  const lengths=['cuff','knock','rimSoft','rimFirm'].map(option=>{
    const name=cue(w,{name:'option',data:{option}}),data=sample(name,rate);
    assert.equal(channelFor('option',name),'motion');
    const peak=data.reduce((v,s)=>Math.max(v,Math.abs(s)),0);
    assert.ok(peak>.03&&peak<.45);
    return Math.round(data.length*1000/rate);
  });
  assert.deepEqual(lengths,[130,170,85,122]);
  assert.equal(cue(w,{name:'photo'}),'shutter');
});
