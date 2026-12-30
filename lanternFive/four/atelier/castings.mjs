import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import models from './castings.json' with {type:'json'};
export {models};

const palette=new Map(),library=new Map(),mask=65535;
// 和共用材质一样，有限的母件几何随库常驻；换房和放下道具只清理各自独有的几何。
const retainCasting=()=>{};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function read16(s){
  const raw=bytes(s),n=raw.length/2,out=new Uint16Array(n);
  for(let i=0;i<n;i++)out[i]=raw[i]+256*raw[i+n];
  return out;
}
function shape([,finish,start,scale,coords,normals,triangles],colors){
  const g=new T.BufferGeometry(),pos=read16(coords),n=pos.length/3;
  const dir=new Int8Array(bytes(normals).buffer),indices=read16(triangles);
  const points=new Float32Array(pos.length),vector=new Float32Array(pos.length);
  const color=new T.Color(colors[finish[0]]??finish[1]),dye=new Float32Array(pos.length);
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++){
      points[i*3+j]=start[j]+scale[j]*pos[j*n+i];
      vector[i*3+j]=dir[j*n+i]/127;
    }
    color.toArray(dye,i*3);
  }
  for(let i=1;i<indices.length;i++)indices[i]=(indices[i]+indices[i-1])&mask;
  g.setIndex(new T.BufferAttribute(indices,1));
  g.setAttribute('position',new T.BufferAttribute(points,3));
  g.setAttribute('normal',new T.BufferAttribute(vector,3));g.normalizeNormals();
  g.setAttribute('color',new T.BufferAttribute(dye,3));return g;
}
function material([,,metal,rough,emissive,opacity]){
  const key=[metal,rough,emissive,opacity].join(':');
  if(!palette.has(key)){
    const m=new T.MeshStandardMaterial({vertexColors:true,metalness:metal/100,roughness:rough/100,
      emissive,transparent:opacity<100,opacity:opacity/100,depthWrite:opacity===100});
    m.name='Sculta_'+key.replaceAll(':','_');palette.set(key,m);
  }
  return palette.get(key);
}
export function assemble(id,colors,record=models[id]){
  const root=new T.Group(),buckets=new Map();root.name='CAD_'+id;root.userData.casting=id;
  for(const part of record.pieces){
    const [name,finish]=part,group=name.includes('__')?name.split('__')[0]:'fixed';
    const mat=material(finish),key=group+':'+mat.name;
    if(!buckets.has(key))buckets.set(key,{group,mat,list:[]});
    buckets.get(key).list.push(shape(part,colors));
  }
  for(const {group,mat,list} of buckets.values()){
    let joint=root.getObjectByName(group);
    if(!joint){joint=new T.Group();joint.name=group;root.add(joint)}
    const g=list.length===1?list[0]:mergeGeometries(list);
    g.dispose=retainCasting;
    const mesh=new T.Mesh(g,mat);mesh.name=id+'_'+group+'_'+joint.children.length;
    mesh.receiveShadow=true;mesh.castShadow=!mat.transparent;joint.add(mesh);
  }
  return root;
}
export function make(id,colors={}){
  if(!Object.hasOwn(models,id))throw Error(`未知 Sculta 母件 ${id}`);
  const key=id+JSON.stringify(colors);
  if(!library.has(key))library.set(key,assemble(id,colors));
  return library.get(key).clone(true);
}
export function place(parent,id,{at=[0,0,0],size=1,rot,colors,name}={}){
  const item=make(id,colors);parent.add(item);item.position.fromArray(at);
  if(rot)item.rotation.fromArray(rot);
  if(name)item.name=name;
  if(Array.isArray(size))item.scale.fromArray(size);else item.scale.setScalar(size);
  return item;
}
