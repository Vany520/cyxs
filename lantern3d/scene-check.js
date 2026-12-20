import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {book} from './campaign.mjs';
import {mount} from './miniature.js';
import {discard} from './mesh.js';
function inspect(root){
  let meshes=0,triangles=0;
  root.traverseVisible(m=>{
    if(!m.isMesh)return;
    const g=m.geometry,a=g.attributes;
    if(!a.position.array.every(Number.isFinite)||!a.normal.array.every(Number.isFinite))throw Error('mesh '+m.name);
    if(g.index&&!g.index.array.every(v=>v<a.position.count))throw Error('bad vertex reference');
    triangles+=(g.index?.count||a.position.count)/3;meshes++;
  });
  const box=new T.Box3().setFromObject(root,true),size=box.getSize(new T.Vector3()).toArray();
  if(!size.every(n=>n>0&&Number.isFinite(n)))throw Error('bounds');
  return {meshes,triangles,size};
}
const encode=bin=>new Promise(resolve=>{
  const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob([bin]));
});
window.packScene=async n=>{
  const l=book(n),g=new T.Scene();g.name='LanternPort_'+n;g.userData={name:l.name,place:l.place,level:n};
  mount(g,l);
  g.traverse(m=>{if(m.isMesh&&m.geometry.attributes.position.count>900&&!m.geometry.index)m.geometry=mergeVertices(m.geometry,.00001)});
  const start=inspect(g),bin=await new GLTFExporter().parseAsync(g,{binary:true,trs:true});
  const asset=await new GLTFLoader().parseAsync(bin,'');const stats=inspect(asset.scene);
  if(!asset.scene.getObjectByName(l.landmark)||start.triangles!==stats.triangles||start.meshes!==stats.meshes)throw Error('round trip '+JSON.stringify({n,start,stats}));
  if(!l.rows.every((_,j)=>n===13||asset.scene.children.some(o=>o.userData.row===j)))throw Error('missing floor '+n);
  discard(g);discard(asset.scene);
  return {bin:await encode(bin),name:l.name,stats};
};
