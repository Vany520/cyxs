import test from 'node:test';
import assert from 'node:assert/strict';
import {chapter,optional,paths,perChapter} from '../../core/voyage.mjs';
import {game,levels} from '../core/session.mjs';
import {cases} from '../story/index.mjs';
import {letters,clipping,excerpt,departures} from '../story/letters.mjs';

test('五封原信只展现走过的页，不把同章未解的真相透给跳关的玩家',()=>{
  const w=game.create();
  assert.equal(letters.length,5);
  const lines=new Set();
  for(const {id} of levels){
    const note=clipping(id);
    assert.ok(note.text.length>10&&note.text.length<90,note.text);
    assert.ok([0,1].includes(note.seat),id);
    lines.add(note.text);w.gifts[id]={id};
    const parts=excerpt(w,id);
    assert.equal(parts.length,perChapter);
    assert.deepEqual(parts.filter(p=>p.text).map(p=>p.id),[id]);
    assert.ok(parts.every(p=>chapter(p.id)===chapter(id)));
    delete w.gifts[id];
  }
  assert.equal(lines.size,levels.length);
  assert.doesNotMatch(JSON.stringify(cases),/她们/);
});
test('顺着第一条主线能到终章，不依赖小径，结局和单独跳关都有退路',()=>{
  const w=game.create(),visited=[];
  while(w.current!==50&&visited.length<50){
    const id=w.current;visited.push(id);w.gifts[id]={id};
    const options=departures(w);
    assert.ok(options.length>0&&options.length<=2,id);
    assert.ok(options.every(n=>paths(w).includes(n)),`${id} -> ${options}`);
    if(id===1)assert.deepEqual(options,[4,2]);
    w.current=options[0];
  }
  assert.deepEqual(visited,levels.map(l=>l.id).filter(n=>n!==50&&!optional.includes(n)));
  w.gifts[50]={id:50};assert.deepEqual(departures(w),[]);
  const direct=game.create();direct.current=36;direct.gifts[36]={id:36};
  assert.equal(departures(direct)[0],37);
});
test('五十幕所用器具在正确现场显示对应动词，别处不泄露正确用法',()=>{
  for(const l of levels){
    const s=l.initial(),{tool}=l.story;s.file.maker=1;
    for(const site of l.sites.filter(t=>!t.extra)){
      const page=l.inspect(s,site.key,0);
      const label=page.choices.find(([tag])=>tag==='useKit')[1];
      assert.ok(label.includes(tool.name));
      assert.equal(label.includes(tool.verb),site.key===tool.key,l.title);
    }
  }
});

test('跳到章末再出发，不把毫无关系的前一章遗漏当作下一站',()=>{
  const w=game.create();w.gifts[1]={id:1};
  for(const id of [10,20,30,40]){
    w.current=id;w.gifts[id]={id};
    assert.deepEqual(departures(w),[id+1]);
  }
});

test('暗纹布巷的手迹与现场一致：两面各画半扇，合出一扇门',()=>{
  const note=clipping(47),room=levels.find(l=>l.id===note.id);
  assert.equal(note.seat,1);
  assert.match(room.story.opening,/半扇/);
  assert.match(room.story.truth,/一人补了半扇/);
  assert.match(note.text,/半扇/);
  assert.doesNotMatch(note.text,/两扇门/);
});
