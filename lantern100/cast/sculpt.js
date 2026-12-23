import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {fabric} from './textile.js';

// The sculpt is measured on the approved sheets, in pixels up from the soles.
export const scale=1/320,tau=2*Math.PI,sides=[-1,1];
export const mix=(a,b,t)=>a+(b-a)*t;
export const limit=v=>Math.max(0,Math.min(1,v));
export const soft=v=>{const k=limit(v);return k*k*(3-2*k)};
export const gauss=x=>Math.exp(-x*x);
export const raised=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
const colors=new Map();
export function rgb(c){
  if(c?.isColor)return c;
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
export const tint=(a,b,t)=>rgb(a).clone().lerp(rgb(b),limit(t));
export function part(root,name,xyz=[0,0,0]){
  const node=new T.Group();node.name=name;node.position.fromArray(xyz);
  node.fine=root.fine;root.add(node);return node;
}
const steps=(root,n,min=4)=>root.fine?n:Math.max(min,Math.round(n*.5));
function seam(geometry,w,h){
  const normals=geometry.attributes.normal,v=new T.Vector3(),last=new T.Vector3();
  for(let i=0;i<=h;i++){
    const j=i*(w+1);
    v.fromBufferAttribute(normals,j).add(last.fromBufferAttribute(normals,j+w)).normalize();
    normals.setXYZ(j,v.x,v.y,v.z);normals.setXYZ(j+w,v.x,v.y,v.z);
  }
}
function grid(obj,w,h){
  const {sample,flip,tile=[1,1],wrap}=obj;
  const points=[],colors=[],uv=[],index=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const u=i/w,v=j/h,k=j*(w+1)+i;
    const [x,y,z,c,shade=1,s=u,t=v]=sample(u,v,j),color=rgb(c);
    points.push(x,y,z);colors.push(color.r*shade,color.g*shade,color.b*shade);uv.push(s*tile[0],t*tile[1]);
    if(i===w||j===h)continue;
    const b=k+1,d=k+w+1,e=d+1;
    if(flip)index.push(k,d,b,b,d,e);else index.push(k,b,d,d,b,e);
  }
  const geo=new T.BufferGeometry();geo.setIndex(index);
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();if(wrap)seam(geo,w,h);
  return geo;
}
function install(root,style,geo){
  const mat=typeof style==='string'?fabric(style,root.fine):style;
  const node=new T.Mesh(geo,mat);root.add(node);return node;
}
export function patch(root,style,[cols,rows,sample,opts={}]){
  const w=steps(root,cols,opts.min||4),h=steps(root,rows,2);
  return install(root,style,grid({...opts,sample},w,h));
}
export function smooth(points,t){
  const last=points.length-1,u=limit(t)*last,i=Math.min(last-1,Math.floor(u)),f=u-i;
  const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(last,i+2)];
  return b.map((m,j)=>m+.5*f*(c[j]-a[j]+f*(2*a[j]-5*m+4*c[j]-d[j]+f*(3*(m-c[j])+d[j]-a[j]))));
}
// Ring profiles are [height, half width, half depth, horizontal drift, depth drift].
export function form(root,style,[color,rings,opts={}]){
  const {n=40,rows=(rings.length-1)*3,power=1,shape,tile,ao=.16}=opts;
  const values=rings.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]);
  const cache=[];
  return patch(root,style,[n,rows,(u,v,j)=>{
    const [y,w,d,cx,cz]=cache[j]??=smooth(values,v),a=(u-.5)*tau;
    const x=raised(Math.sin(a),power)*Math.max(.025,w),z=raised(Math.cos(a),power)*Math.max(.025,d);
    const p=[x+cx,y,z+cz,color,1-ao*(gauss(v*5)+.46*gauss((1-v)*6))];
    return shape?shape(p,a,v):p;
  },{wrap:true,tile}]);
}
export function ball(root,style,[c,at,size,rot=null,n=20]){
  const node=patch(root,style,[n,Math.max(6,Math.ceil(n*.63)),(u,v)=>{
    const a=(u-.5)*tau,b=(v-.5)*(Math.PI-.002),k=Math.cos(b);
    return [Math.sin(a)*k*size[0],Math.sin(b)*size[1],Math.cos(a)*k*size[2],c,.92+.08*Math.sin(b)];
  },{wrap:true,min:6}]);
  node.position.fromArray(at);if(rot)node.rotation.fromArray(rot);return node;
}
export function block(root,style,[c,at,size,r,rot]){
  const geo=new RoundedBoxGeometry(...size,root.fine?3:1,r);
  const count=geo.attributes.position.count,colors=new Float32Array(count*3);
  const col=rgb(c);
  for(let i=0;i<count;i++)col.toArray(colors,i*3);
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.setIndex(Array.from({length:count},(_,i)=>i));geo.clearGroups();
  const node=install(root,style,geo);node.position.fromArray(at);
  if(rot)node.rotation.fromArray(rot);return node;
}
function frames(curve,n,axis){
  const base=axis&&new T.Vector3(...axis),q=new T.Quaternion();
  let prev=curve.getTangent(0),across=new T.Vector3(1,0,0);
  if(Math.abs(prev.x)>.85)across.set(0,1,0);
  across.cross(prev).normalize();
  return Array.from({length:n+1},(_,i)=>{
    // Transport on the same parameter as the points, not arc-length samples.
    const v=i/n,at=curve.getPoint(v),t=curve.getTangent(v);
    across=base?base.clone().cross(t).normalize():across.clone().applyQuaternion(q.setFromUnitVectors(prev,t));
    prev=t;return [at,across,t.clone().cross(across).normalize()];
  });
}
// Cross sections follow the stroke. The fourth and fifth control coordinates
// taper the strand independently along its width and thickness.
export function lock(root,style,[c,pts,width,opts={}]){
  const {axis,n=10,length=4*(pts.length-1),shape,tile,ao=.11}=opts;
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p.slice(0,3))));
  const dims=pts.map(p=>[p[3]??width,p[4]??p[3]??width]);
  const rows=steps(root,length,2),path=frames(curve,rows,axis);
  const sizes=path.map((_,j)=>smooth(dims,j/rows));
  return patch(root,style,[n,length,(u,v,j)=>{
    const [at,a,b]=path[j],[w,d]=sizes[j],ang=tau*u;
    const x=Math.cos(ang)*Math.max(.025,w),z=Math.sin(ang)*Math.max(.025,d);
    const p=[at.x+a.x*x+b.x*z,at.y+a.y*x+b.y*z,at.z+a.z*x+b.z*z,c,1-ao*(1-v)];
    return shape?shape(p,ang,v):p;
  },{wrap:true,tile,min:5}]);
}
export function bead(root,style,[c,at,r,thick,rot,ratio=1]){
  const a=patch(root,style,[r>15?44:24,10,(u,v)=>{
    const x=tau*u,b=tau*v,k=r+thick*Math.cos(b);
    return [k*Math.cos(x),k*ratio*Math.sin(x),thick*Math.sin(b),c];
  },{wrap:true}]);
  a.position.fromArray(at);if(rot)a.rotation.fromArray(rot);return a;
}
export function pipe(root,style,[c,path,r=1.5,opts={}]){
  return lock(root,style,[c,path,r,{n:8,length:Math.max(4,path.length*3),...opts}]);
}
export function stitch(root,color,[pts,r=.66,gap=6]){
  if(!root.fine)return;
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const n=Math.ceil(curve.getLength()/gap);
  for(let j=0;j<n;j++){
    const a=curve.getPointAt((j+.14)/n),b=curve.getPointAt((j+.76)/n);
    const size=[r,r,a.distanceTo(b)*.57];
    const stone=ball(root,'matte',[color,a.clone().lerp(b,.5).toArray(),size,null,6]);
    stone.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),b.sub(a).normalize());
  }
}
function bake(node){
  const sets=new Map();
  for(const m of [...node.children]){
    if(m.isGroup){bake(m);continue}
    m.updateMatrix();const g=m.geometry.applyMatrix4(m.matrix);
    if(m.matrix.determinant()<0){
      const a=g.index.array;
      for(let j=0;j<a.length;j+=3)[a[j],a[j+1]]=[a[j+1],a[j]];
    }
    g.scale(scale,scale,scale);
    if(!sets.has(m.material))sets.set(m.material,[]);
    sets.get(m.material).push(g);node.remove(m);
  }
  for(const [mat,parts] of sets){
    const g=parts.length===1?parts[0]:mergeGeometries(parts);
    const m=new T.Mesh(g,mat);m.name=node.name+'_'+mat.name;
    m.castShadow=mat.name!=='glint';m.receiveShadow=mat.name!=='iris';node.add(m);
  }
  node.position.multiplyScalar(scale);
}
export function tailored(root){bake(root);return root}
