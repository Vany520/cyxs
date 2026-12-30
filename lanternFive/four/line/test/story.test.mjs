import test from 'node:test';
import assert from 'node:assert/strict';
import {space,point} from '../../../core/path.mjs';
import {levels as old} from '../../core/session.mjs';
import {titles,paths,walkthrough,supply,play} from './runbook.mjs';

const upcoming=async()=> (await import('../domain.mjs')).openings;
const keySet=arr=>new Set(arr.map(x=>x.key));
for(const [i,title] of titles.entries()){
  const id=i+1;
  test(`${id} · ${title} 有新站位和新的案卷`,async()=>{
    const l=(await upcoming())[i],prior=old[i],c=l.story;
    assert.equal(l.id,id);assert.equal(l.title,title);assert.notEqual(l.place,prior.place);
    assert.equal(c.finds.length,4);assert.equal(keySet(c.finds).size,4);
    assert.ok(c.field);assert.equal(c.jig.rows.length,2);
    assert.deepEqual(c.jig.rows.map(r=>r.note.source).sort(),[2,3]);
    for(const field of ['opening','question','truth','after','help','deduction']){
      assert.ok(c[field].length>=10);assert.notEqual(c[field],prior.story[field]);
    }
    const area=space(l),sites=keySet(l.sites);
    for(const p of l.spawn)assert.ok(area.free(point(p)));
    assert.equal(sites.size,l.sites.length);assert.ok(sites.has(c.tool.key));
    for(const f of c.finds)assert.ok(sites.has(f.key)&&!prior.story.finds.some(x=>x.name===f.name));
    for(const t of l.sites){
      assert.ok(!keySet(prior.sites).has(t.key),t.key);
      assert.ok(area.free(point(t.at)),t.key);
      for(const dx of [-.48,.48])assert.ok(area.free({x:t.at[0]+dx,z:t.at[1]}),t.key);
      for(const start of [...l.spawn,...l.sites.map(v=>v.at)])assert.ok(area.route(point(start),point(t.at)),t.key);
    }
  });
  test(`${id} · 裸解和旧答案无效，取证与现场操作不能相互替代`,async()=>{
    const l=(await upcoming())[i],s=l.initial();
    const {route}=await import(`../../../levels/l00${id}.mjs`);
    for(const [seat,key,action] of route)l.apply(s,{seat,key,action});
    assert.deepEqual(s,l.initial());
    for(const [seat,key,action] of paths[id])l.apply(s,{seat,key,action});
    assert.ok(!s.done&&!s.file.ending);
    const halfway=l.initial();
    for(const m of supply(l).slice(0,-1))play(l,halfway,m);
    for(const [seat,key,action] of paths[id])l.apply(halfway,{seat,key,action});
    assert.ok(!halfway.done&&!halfway.file.ending);
    const wrong=l.initial();
    for(const m of supply(l).slice(0,4))play(l,wrong,m);
    play(l,wrong,[0,null,'~make12']);assert.equal(wrong.file.maker,-1);
    play(l,wrong,[0,null,'~make01']);
    const elsewhere=l.story.finds.find(t=>t.key!==l.story.tool.key);
    play(l,wrong,[1,elsewhere.key,'useKit']);assert.equal(wrong.file.used,-1);
  });
  test(`${id} · 岗位交接和手中传递均可完成；两席不能代操作`,async()=>{
    const l=(await upcoming())[i];
    for(const field of [true,false]){
      const s=l.initial(),moves=walkthrough(l,field);
      for(const move of moves){
        assert.equal(s.done,false,move.join(' '));
        const [seat,key,action]=move,site=l.sites.find(t=>t.key===key);
        if(site?.operator===seat&&!/^take|useKit/.test(action)){
          const clone=structuredClone(s);l.apply(clone,{seat:1-seat,key,action});assert.deepEqual(clone,s);
        }
        assert.ok(play(l,s,move),move.join(' '));
      }
      assert.equal(s.done,true);assert.deepEqual(s.file.shared,[true,true]);
      assert.deepEqual(s.file.stamps,[true,true]);assert.equal(s.file.ending,false);
      const copy=structuredClone(s);l.apply(copy,{seat:1,key:l.anchors[1],action:'~clear'});assert.deepEqual(copy,s);
    }
  });
  test(`${id} · 错交不消耗，双席可以异步合作，回信不影响主路`,async()=>{
    const l=(await upcoming())[i],s=l.initial(),extra=l.sites.find(t=>t.extra);
    for(const m of supply(l).slice(0,-2))play(l,s,m);
    for(const seat of [1,0]){
      const m=[seat,null,`~send${l.story.jig.rows[seat].note.source}`];
      const prior=structuredClone(s);
      assert.ok(play(l,s,m));assert.deepEqual(prior,s);
      play(l,s,supply(l,false)[6+seat]);
    }
    assert.ok(!l.stamped(s));
    for(const m of walkthrough(l).slice(8))play(l,s,m);
    assert.ok(s.done);assert.equal(play(l,s,[1,extra.key,'souvenir']),l.letter);
    assert.ok(l.stamped(s));assert.equal(l.inspect(s,extra.key,0).choices.length,0);
    assert.ok(!l.stamped(l.initial()));
  });
}
