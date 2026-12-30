import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {Box3,Mesh,BoxGeometry,Vector3} from 'three';
import {discard} from '../../../lantern3d/mesh.js';

const source=new URL('../atelier/source/',import.meta.url);
const files=readdirSync(source).filter(n=>n.endsWith('.sculta')).sort();
const load=()=>import('../atelier/castings.mjs');

test('所有 Sculta 母件都有可追溯的游戏网格，索引、法线和分件完整',async()=>{
  const {models,make}=await load();
  assert.deepEqual(Object.keys(models).sort(),files.map(n=>n.slice(0,-7)));
  for(const file of files){
    const id=file.slice(0,-7),m=make(id),v=new Vector3();
    const hash=createHash('sha256').update(readFileSync(new URL(file,source))).digest('hex');
    assert.equal(hash,models[id].source,id);
    let faces=0;
    m.traverse(node=>{
      if(!node.isMesh)return;
      const {attributes:{position,normal,color},index}=node.geometry;
      assert.ok(position.array.every(Number.isFinite),id);
      assert.equal(position.count,normal.count,id);assert.equal(position.count,color.count,id);
      for(let i=0;i<normal.count;i++)assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<.01,id);
      assert.ok(index.array.every(i=>i<position.count),id);faces+=index.count/3;
    });
    assert.ok(faces>0,id);assert.equal(models[id].triangles,faces,id);
  }
});
test('信封徽的 65×40 正面朝向镜头，装配件姿态互不污染',async()=>{
  const {make}=await load(),a=make('insignia'),b=make('insignia');
  const bounds=new Box3().setFromObject(a),size=bounds.getSize(new Vector3());
  assert.deepEqual(size.toArray().map(Math.round),[65,40,7]);
  assert.ok(bounds.max.z>5&&bounds.min.z>=-2.01);
  a.rotation.y=1;assert.equal(b.rotation.y,0);
  assert.throws(()=>make('unavailable'),/unavailable/);
});
test('旧房间出缓存时应清理独有几何，不应释放两人掌心和新房间共用的灯罩',async()=>{
  const {make}=await load(),room=make('globe'),hand=make('globe');
  const local=new Mesh(new BoxGeometry()),shared=[];
  let released=0;
  local.geometry.addEventListener('dispose',()=>released++);room.add(local);
  hand.traverse(n=>{
    if(n.isMesh)n.geometry.addEventListener('dispose',()=>shared.push(n.name));
  });
  discard(room);assert.equal(released,1);assert.deepEqual(shared,[]);
});
