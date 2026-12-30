import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {exhibit} from './exhibits.mjs';

const exterior=new Set(['午夜','天际','风中微粒']),epsilon=.002,unindexedLimit=540;
function normals(attr,name){
  if(!attr)return;
  const v=new T.Vector3(),tolerance=.0005;
  for(let i=0;i<attr.count;i++){
    if(Math.abs(v.fromBufferAttribute(attr,i).length()-1)>tolerance)throw Error('无效法线 '+name);
  }
}
function clean(source){
  const omitted=[];
  source.traverseVisible(n=>{
    // 不导出无限天球、运动粒子和实时灯。动态水面保留平面和近岸色。
    if(exterior.has(n.name)||n.isLight||n.isInstancedMesh){
      n.visible=false;omitted.push(n.name||n.type);return;
    }
    if(n.isLine)n.material=new T.MeshBasicMaterial({color:n.material.color,vertexColors:n.material.vertexColors});
    if(!n.isMesh)return;
    if(n.material.isShaderMaterial)n.material=new T.MeshStandardMaterial({color:0x43afbc,roughness:.28});
    if(n.geometry.attributes.normal)n.geometry.normalizeNormals();
    if(!n.geometry.index&&n.geometry.attributes.position.count>unindexedLimit)n.geometry=mergeVertices(n.geometry,.00001);
  });
  return omitted;
}
function audit(root){
  const bounds=new T.Box3();let meshes=0,triangles=0;
  root.updateMatrixWorld(true);
  root.traverseVisible(n=>{
    if(!n.matrixWorld.elements.every(Number.isFinite))throw Error('非有限变换 '+n.name);
    if(!n.isMesh)return;
    const g=n.geometry,a=g.attributes;
    if(Object.values(a).some(attr=>!attr.array.every(Number.isFinite)))throw Error('无效顶点 '+n.name);
    normals(a.normal,n.name);
    if(g.index?.array.some(i=>i>=a.position.count))throw Error('顶点索引超限 '+n.name);
    g.computeBoundingBox();bounds.union(g.boundingBox.clone().applyMatrix4(n.matrixWorld));
    meshes++;triangles+=(g.index?.count??a.position.count)/3;
  });
  const span=bounds.getSize(new T.Vector3()).toArray();
  if(!span.every(v=>Number.isFinite(v)&&v>0)||triangles<1)throw Error('空模型 '+root.name);
  return {meshes,triangles,span};
}
function transfer(bin){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onerror=reject;
    reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([bin]));
  });
}
function motion(result,source){
  if(!source.animations.length)return {};
  const [clip]=result.animations;
  if(!clip||!clip.tracks.length||clip.tracks.length!==source.animations[0].tracks.length)throw Error('回读动画丢失');
  const mixer=new T.AnimationMixer(result.scene);mixer.clipAction(clip).play();
  const poses=new Set();
  for(let i=0;i<11;i++){
    mixer.setTime(i*clip.duration/11);audit(result.scene);
    const frame=[];result.scene.traverseVisible(n=>frame.push(...n.matrixWorld.elements));
    poses.add(frame.join(','));
  }
  if(poses.size<2)throw Error('动作片段全程静止');
  return {motion:{name:clip.name,tracks:clip.tracks.length,seconds:clip.duration,poses:poses.size}};
}
export async function glb(request,build,make=exhibit){
  const source=make(request,build),omitted=clean(source),original=audit(source);
  const bin=await new GLTFExporter().parseAsync(source,{binary:true,trs:true,onlyVisible:true,animations:source.animations});
  const result=await new GLTFLoader().parseAsync(bin,''),stats=audit(result.scene);
  if(stats.meshes!==original.meshes||stats.triangles!==original.triangles)throw Error('回读网格数变化 '+source.name);
  if(stats.span.some((v,i)=>Math.abs(original.span[i]-v)>epsilon))throw Error('回读尺寸变化 '+source.name);
  return {name:source.children[0].name,stats,omitted,...motion(result,source),bin:await transfer(bin)};
}
