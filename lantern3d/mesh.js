import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const tau=Math.PI*2;
const shapes=new Map(), paints=new Map();
export const V=a=>new T.Vector3(...a);
function primitive(key,build){
  if(!shapes.has(key))shapes.set(key,build());
  return shapes.get(key);
}
export function paint(color,lit=false){
  if(color?.isMaterial)return color;
  const key=String(color)+lit;
  if(!paints.has(key))paints.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.79}));
  return paints.get(key);
}
export function add(root,item,at=[0,0,0]){
  item.position.fromArray(at);root.add(item);return item;
}
export function group(root,name,at){
  const g=add(root,new T.Group(),at);g.name=name;return g;
}
export function mesh(root,geo,{at,c,size,rot,name}){
  const m=add(root,new T.Mesh(geo,paint(c)),at);
  if(size)m.scale.fromArray(size);
  if(rot)m.rotation.fromArray(rot);
  if(name)m.name=name;
  m.castShadow=m.receiveShadow=m.material.isMeshStandardMaterial===true;
  return m;
}
export function blob(root,c,[at,size,rot,n=14]){
  return mesh(root,primitive('orb'+n,()=>new T.SphereGeometry(1,n,Math.max(6,Math.round(n*.69)))),{at,size,rot,c});
}
export function box(root,c,[at,size,r=0,rot]){
  if(!r)return mesh(root,primitive('box',()=>new T.BoxGeometry()),{at,size,rot,c});
  const geo=primitive('soft'+[...size,r],()=>new RoundedBoxGeometry(...size,1,r));
  return mesh(root,geo,{at,rot,c});
}
export function drum(root,c,[at,top,bottom,h,segments=20,rot]){
  const geo=primitive('drum'+[top,bottom,segments],()=>new T.CylinderGeometry(top,bottom,1,segments));
  return mesh(root,geo,{at,size:[1,h,1],rot,c});
}
export function torus(root,c,[at,r,tube,rot,arc=tau]){
  const geo=primitive('ring'+[tube/r,arc],()=>new T.TorusGeometry(1,tube/r,7,36,arc));
  return mesh(root,geo,{at,c,size:[r,r,r],rot});
}
export function rod(root,c,[start,end,r,n=8]){
  const a=V(start),b=V(end),mid=a.clone().lerp(b,.5);
  const m=drum(root,c,[mid.toArray(),r,r,a.distanceTo(b),n]);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return m;
}
export function thread(root,c,[pts,r,n=12]){
  const path=new T.CatmullRomCurve3(pts.map(V));
  return mesh(root,new T.TubeGeometry(path,n,r,8),{c});
}
export function prism(root,c,[points,thickness,at,rot,bevel=.01]){
  const outline=new T.Shape(points.map(p=>new T.Vector2(...p)));outline.closePath();
  const geo=new T.ExtrudeGeometry(outline,{depth:thickness,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
  return mesh(root,geo,{at,c,rot});
}
export function star(root,c,[at,r,sharp=4]){
  const pts=Array.from({length:sharp*2},(_,i)=>{
    const a=Math.PI*i/sharp+Math.PI/2,k=i%2?.36:1;return [Math.cos(a)*k,Math.sin(a)*k];
  });
  const m=prism(root,c,[pts,.17,at,null,.044]);m.scale.set(r,r*1.08,r);return m;
}
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.81});
const glowing=new T.MeshBasicMaterial({vertexColors:true});
function colored(m){
  m.updateMatrix();
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
  geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv');
  if(m.matrix.determinant()<0){
    for(const a of Object.values(geo.attributes)){
      for(let j=0;j<a.count;j+=3){
        const v=new T.Vector3().fromBufferAttribute(a,j);a.copyAt(j,a,j+1);a.setXYZ(j+1,...v.toArray());
      }
    }
  }
  if(!geo.attributes.color){
    const attr=new Float32Array(geo.attributes.position.count*3);
    for(let j=0;j<attr.length;j+=3)m.material.color.toArray(attr,j);
    geo.setAttribute('color',new T.BufferAttribute(attr,3));
  }
  return geo;
}
// 只合并同一节点上的静态零件，活动的子节点和纹理保留。
export function bake(root){
  for(const mat of [solid,glowing]){
    const list=root.children.filter(m=>m.isMesh&&!m.material.map&&!m.material.transparent&&m.material.type===mat.type);
    if(list.length<2)continue;
    const parts=list.map(colored),merged=mergeGeometries(parts);
    root.remove(...list);parts.forEach(g=>g.dispose());
    mesh(root,merged,{c:mat,name:root.name+(mat===solid?'_model':'_light')});
  }
  return root;
}
export function discard(root){
  const keep=new Set(shapes.values());
  root.traverse(m=>{if(m.geometry&&!keep.has(m.geometry))m.geometry.dispose()});
}
export const sides=[-1,1];
export const flat=[-Math.PI/2,0,0];
