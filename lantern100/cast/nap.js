import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scale} from './sculpt.js';

const settings={
  Head_ApricotDown:[13900,4.7],Head_VioletDown:[12500,4.7],Head_fur:[3800,3.8],
  EarR_fur:[1760,4.1],EarL_fur:[1760,4.1],Tail_fur:[7900,6.2]
};
function seed(){
  let state=45872;
  return ()=>((state=Math.imul(48271,state)>>>0)/4294967296);
}
function pool(){
  const p=[],n=[],c=[],tex=[],index=[];
  function vertex(v,{n:normal,c:color,uv}){
    p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);
    c.push(color.x,color.y,color.z);tex.push(uv.x,uv.y);index.push(index.length);
  }
  function collect(){
    const geo=new T.BufferGeometry();geo.setIndex(index);
    for(const [name,list] of [['position',p],['normal',n],['color',c],['uv',tex]]){
      geo.setAttribute(name,new T.Float32BufferAttribute(list,name==='uv'?2:3));
    }
    return geo;
  }
  return {vertex,collect};
}
function sample(geometry){
  const r=seed(),attr=geometry.attributes,idx=geometry.index.array;
  const p=new T.Vector3(),v=new T.Vector3(),n=v.clone(),c=v.clone(),uv=new T.Vector2(),uv2=uv.clone();
  return ()=>{
    const tri=3*Math.floor(r()*idx.length/3),i=idx[tri],j=idx[tri+1],k=idx[tri+2],u=r(),t=Math.sqrt(r());
    for(const [point,a,scratch] of [[p,attr.position,v],[n,attr.normal,v],[c,attr.color,v],[uv,attr.uv,uv2]]){
      point.fromBufferAttribute(a,i).lerp(scratch.fromBufferAttribute(a,j),u);
      point.lerp(scratch.fromBufferAttribute(a,k),1-t);
    }
    return {p,n:n.normalize(),c,uv};
  };
}
function masked(name,p,r){
  if(!name.startsWith('Head_'))return false;
  if(p.z>.298&&Math.abs(p.x)<.285&&p.y<.129)return true;
  return name==='Head_fur'&&Math.abs(p.x)>.41&&r()<.78;
}
function strands(m,[count,length]){
  const {vertex,collect}=pool(),next=sample(m.geometry),r=seed();
  const ear=m.name.startsWith('Ear'),tail=m.name==='Tail_fur';
  const axis=new T.Vector3(),across=axis.clone(),tip=axis.clone();
  for(let i=0;i<count;i++){
    const point=next(),{p,n,c,uv}=point;
    if(masked(m.name,p,r))continue;
    const size=length*scale*(.42+r()*.85);
    axis.set(.64*Math.sign(p.x)+r()-.5,ear?1:-.84,-.55+r()*.71);
    if(tail)axis.set(p.x*2,uv.y*.66-.94,-.18+r()*.35);
    across.crossVectors(axis,n).normalize().multiplyScalar(size*(.07+r()*.094));
    axis.addScaledVector(n,-axis.dot(n)).normalize();
    tip.copy(p).addScaledVector(n,size*(.23+r()*.43)).addScaledVector(axis,size);
    p.addScaledVector(n,-.33*scale);c.multiplyScalar(.86+r()*.25);
    vertex(p.sub(across),point);vertex(p.addScaledVector(across,2),point);
    c.multiplyScalar(1.18);vertex(tip,point);
  }
  return collect();
}
export function groom(root){
  root.traverse(m=>{
    const options=settings[m.name];if(!m.isMesh||!options)return;
    const hair=strands(m,options);
    m.geometry=mergeGeometries([m.geometry,hair]);
  });
}
