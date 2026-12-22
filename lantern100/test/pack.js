import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {discard} from '../../lantern3d/mesh.js';
import {level} from '../core/book.mjs';
import {stage} from '../view/world.js';
import {model} from '../view/props.js';
import {displaySet} from '../view/exhibit.js';

function assert(v,message){if(!v)throw Error(message)}
function inspect(root){
  let meshes=0,triangles=0;
  root.updateMatrixWorld(true);
  const bounds=new T.Box3();
  root.traverseVisible(m=>{
    assert(m.matrixWorld.elements.every(Number.isFinite),'transform '+m.name);
    if(!m.isMesh)return;
    const g=m.geometry,a=g.attributes;
    for(const attr of Object.values(a))assert(attr.array.every(Number.isFinite),'mesh '+m.name);
    if(g.index)assert(g.index.array.every(v=>v<a.position.count),'bad vertex reference');
    g.computeBoundingBox();bounds.union(g.boundingBox.clone().applyMatrix4(m.matrixWorld));
    triangles+=(g.index?.count||a.position.count)/3;meshes++;
  });
  const size=bounds.getSize(new T.Vector3()).toArray();
  assert(size.every(n=>n>0&&Number.isFinite(n)),'bounds');return {meshes,triangles,size};
}
function assemble(request){
  const g=new T.Scene();g.name='Homeward_'+request.id;
  g.userData={name:request.name,id:request.id,exhibit:true};
  if(request.type==='道具')g.add(model(request.id));
  else{
    const l=level(request.id);g.userData.event=l.event;g.userData.chapter=l.ch+1;
    const show=displaySet(g,l,stage);show(.32);
  }
  g.traverseVisible(m=>{
    if(!m.isMesh||m.geometry.index||m.geometry.attributes.position.count<384)return;
    m.geometry=mergeVertices(m.geometry,.00001);
  });
  return g;
}
function encode(bin){
  return new Promise((resolve,reject)=>{
    const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.onerror=reject;f.readAsDataURL(new Blob([bin]));
  });
}
window.packageModel=async request=>{
  const source=assemble(request),start=inspect(source);
  const bin=await new GLTFExporter().parseAsync(source,{binary:true,trs:true,onlyVisible:true});
  const asset=await new GLTFLoader().parseAsync(bin,''),stats=inspect(asset.scene);
  assert(start.triangles===stats.triangles&&start.meshes===stats.meshes,request.file+' incomplete');
  assert(stats.size.every((value,i)=>Math.abs(start.size[i]-value)<.001),request.file+' changed bounds');
  discard(source);discard(asset.scene);return {stats,bin:await encode(bin)};
};
