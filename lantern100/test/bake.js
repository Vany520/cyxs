import * as T from 'three';
import {character} from '../cast/index.js';
import {signature} from '../cast/finish.js';

// Offline multi-view visibility bake. Orthogonal projections from a Fibonacci
// sphere preserve soft contact on the tiny stitches as well as the whole coat.
const resolution=832,scale=resolution/3.54,views=96;
const vector=()=>new T.Vector3();
function append(data,m){
  const {position,normal}=m.geometry.attributes,at=vector(),direction=vector();
  const from=data.p.length/3,count=position.count,key=signature(m);
  const normals=new T.Matrix3().getNormalMatrix(m.matrixWorld);
  for(let i=0;i<count;i++){
    at.fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld);
    direction.fromBufferAttribute(normal,i).applyNormalMatrix(normals);
    data.p.push(at.x,at.y-1.17,at.z);data.n.push(direction.x,direction.y,direction.z);
  }
  // Moving lids must not leave the silhouette of the open eye on the cheek.
  if(!/^(Eye[RL]|Closed)_/.test(m.name))for(const i of m.geometry.index.array)data.tri.push(i+from);
  data.parts.push({from,count,key,name:m.name});
}
function collect(root){
  const data={p:[],n:[],tri:[],parts:[]};root.updateMatrixWorld(true);
  root.traverse(m=>{if(m.isMesh&&!m.material.isMeshBasicMaterial)append(data,m)});
  data.p=Float32Array.from(data.p);data.n=Float32Array.from(data.n);data.tri=Uint32Array.from(data.tri);
  const n=data.p.length/3;
  return {...data,screen:new Float32Array(n*3),depth:new Float32Array(resolution**2),
    blocked:new Float32Array(n),weight:new Float32Array(n)};
}
function project(data,view){
  const {p,screen}=data;
  const z=(view+.5)*2/views-1,b=Math.sqrt(1-z*z),a=view*2.39996323;
  const c=Math.cos(a),s=Math.sin(a);
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],h=p[i+2],u=s*x+c*h;
    screen[i]=resolution/2+scale*(c*x-s*h);
    screen[i+1]=resolution/2+scale*(b*y-z*u);
    screen[i+2]=b*u+z*y;
  }
  return [b*s,z,b*c];
}
function triangle({screen:v,tri,depth},f){
  const i=tri[f]*3,j=tri[f+1]*3,k=tri[f+2]*3;
  const x=v[i],y=v[i+1],z=v[i+2],u=v[j]-x,w=v[j+1]-y,s=v[k]-x,t=v[k+1]-y;
  const size=u*t-w*s;if(Math.abs(size)<.0001)return;
  const l=Math.ceil(x+Math.min(0,u,s)),r=Math.floor(x+Math.max(0,u,s));
  const first=Math.ceil(y+Math.min(0,w,t)),last=Math.floor(y+Math.max(0,w,t));
  const dz=v[j+2]-z,dh=v[k+2]-z;
  for(let b=first;b<=last;b++)for(let a=l;a<=r;a++){
    const F=((a-x)*t-(b-y)*s)/size;if(F<0||F>1)continue;
    const G=((b-y)*u-(a-x)*w)/size;if(G<0||F+G>1)continue;
    const index=b*resolution+a,d=z+F*dz+G*dh;
    if(depth[index]<d)depth[index]=d;
  }
}
function raster(data){
  data.depth.fill(-10);
  for(let f=0;f<data.tri.length;f+=3)triangle(data,f);
}
function visibility(data,[dx,dy,dz]){
  const {screen,depth,n,weight,blocked}=data;
  for(let k=0,i=0;i<screen.length;k++,i+=3){
    const cosine=dx*n[i]+dy*n[i+1]+dz*n[i+2];
    if(cosine<.085)continue;
    weight[k]+=cosine;
    const x=Math.round(screen[i]),y=Math.round(screen[i+1]);
    const d=depth[x+y*resolution]-screen[i+2];
    if(d>.0034/cosine+.0007)blocked[k]+=cosine*(.58+.42/(1+14*d));
  }
}
function filter(data,light){
  const {tri}=data,sums=new Float32Array(light.length),counts=new Uint8Array(light.length);
  for(let f=0;f<tri.length;f+=3){
    const i=tri[f],j=tri[f+1],k=tri[f+2];
    sums[i]+=light[j]+light[k];sums[j]+=light[i]+light[k];sums[k]+=light[i]+light[j];
    counts[i]+=2;counts[j]+=2;counts[k]+=2;
  }
  return light.map((v,i)=>counts[i]?v*.47+sums[i]/counts[i]*.53:v);
}
function encode(data){
  const {parts,blocked,weight}=data;
  const raw=blocked.map((v,i)=>v/Math.max(.01,weight[i]));
  const value=filter(data,filter(data,raw));
  const values={};
  for(const {key,name,count,from} of parts){
    const a=new Uint8Array(Math.ceil(count/2));
    const intensity=/Honey|Eye|Closed|glow|Tail_/.test(name)?.38:/Leg_|Arm_|Elbow_/.test(name)?.82:1.25;
    for(let j=0;j<count;j++){
      const k=Math.min(1,value[from+j]*intensity);
      a[j>>1]|=Math.round(k*15)<<(4*(j%2));
    }
    if(values[key])throw Error('duplicate mesh '+key);
    values[key]=btoa(String.fromCharCode(...a));
  }
  return values;
}
window.bakeCast=({id,fine})=>{
  const actor=character(id,fine,false),data=collect(actor.root);
  for(let i=0;i<views;i++){
    const d=project(data,i);raster(data);visibility(data,d);
  }
  return {name:actor.root.name+(fine?'':'Lite'),values:encode(data),points:data.p.length/3};
};
