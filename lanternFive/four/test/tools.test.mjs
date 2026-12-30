import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {discard} from '../../../lantern3d/mesh.js';
import {cases} from '../story/index.mjs';
import {instrument} from '../view/instruments.mjs';
import {reverseNote} from '../story/tools.mjs';
import {relic} from '../ui/relics.mjs';

test('逐件登记物证图样：同一幕四张剪影不重复，衬膜不是砂瓶，水线不是线轴',()=>{
  for(const c of cases){
    const icons=c.finds.map((item,n)=>relic(c.id,item.name,n));
    const shapes=icons.map(svg=>svg.replaceAll(/#[0-9a-f]{6}/gi,'').replaceAll(/rotate\((5|-6) /g,'rotate(0 '));
    assert.equal(new Set(shapes).size,4,c.title);
    assert.ok(icons.every(s=>!s.includes('undefined')));
  }
  assert.doesNotMatch(relic(4,'磨砂衬膜',1),/M34 12H53/);
  assert.doesNotMatch(relic(10,'灯耳水平线',2),/M25 18H58/);
});

test('五十件器具按实物独立成形，背面线索不提前泄露结局',()=>{
  const shapes=new Set(),hints=new Set();
  for(const c of cases){
    const model=instrument(c.id),line=reverseNote(c.id);
    const bounds=new Box3().setFromObject(model,true),size=bounds.getSize(new Vector3());
    assert.ok(size.toArray().every(n=>Number.isFinite(n)&&n>.09&&n<5),`${c.id}: ${size.toArray()}`);
    assert.ok(bounds.getCenter(new Vector3()).length()<.001,c.title);
    let faces=0;
    model.traverse(n=>{if(n.isMesh)faces+=n.geometry.attributes.position.count});
    assert.ok(faces>=120&&faces<100000,`${c.title} ${faces}`);
    shapes.add(`${faces}:${size.toArray()}`);
    assert.ok(line.length>12&&line.length<46&&!line.includes(c.truth),line);hints.add(line);
    discard(model);
  }
  assert.equal(shapes.size,50);assert.equal(hints.size,50);
});
