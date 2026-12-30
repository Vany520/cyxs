import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Box3,Vector3} from 'three';

// Sculta 导出的 glTF 已是 Y 向上。分轴写入，保留倒角两侧原有的硬边法线。
const maxValue=65535,unit=127,axis=['x','y','z'];
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
function planes(a){
  const out=new Uint8Array(a.byteLength),n=a.length;
  for(let i=0;i<n;i++){
    out[i]=a[i]&255;
    if(a.BYTES_PER_ELEMENT===2)out[i+n]=a[i]>>8;
  }
  return bytes(out);
}
function vectors(g){
  const {position,normal}=g.attributes,n=position.count;
  const pos=new Uint16Array(3*n),dir=new Int8Array(3*n);
  const bounds=new Box3().setFromBufferAttribute(position),size=bounds.getSize(new Vector3());
  const start=bounds.min.toArray(),scale=size.toArray().map(s=>s/maxValue);
  for(const j of axis.keys())for(let i=0;i<n;i++){
    pos[j*n+i]=Math.round((position.getComponent(i,j)-start[j])/(scale[j]||1));
    dir[j*n+i]=Math.round(normal.getComponent(i,j)*unit);
  }
  return [start,scale,planes(pos),bytes(dir)];
}
function triangles(g){
  const src=g.index.array;
  if(g.attributes.position.count>maxValue)throw Error('单件顶点超出 16 位索引');
  const delta=Uint16Array.from(src,(v,i)=>v-(src[i-1]||0));
  return planes(delta);
}
const percent=v=>Math.round(v*100);
function finish(material){
  const {color,metalness,roughness,emissive,opacity}=material;
  return [material.name,color.getHex(),percent(metalness),percent(roughness),emissive.getHex(),percent(opacity)];
}
function shape(node){
  const g=node.geometry.clone().applyMatrix4(node.matrixWorld);
  if(node.matrixWorld.determinant()<0){
    const a=g.index.array;
    for(let i=0;i<a.length;i+=3)[a[i],a[i+1]]=[a[i+1],a[i]];
  }
  if(!g.attributes.normal)g.computeVertexNormals();
  return [node.name,finish(node.material),...vectors(g),triangles(g)];
}
export async function pack(buffer,source){
  const data=buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length);
  const {scene}=await new GLTFLoader().parseAsync(data,'');
  scene.updateMatrixWorld(true);
  let triangles=0;
  const pieces=[];
  scene.traverse(node=>{
    if(!node.isMesh)return;
    pieces.push(shape(node));triangles+=node.geometry.index.count/3;
  });
  if(!triangles)throw Error('空的 Sculta 场景');
  return {source,triangles,pieces};
}
