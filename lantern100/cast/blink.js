import * as T from 'three';
import {surface} from './coat.js';
import {boundary} from './expression.js';
import {limit,mix,scale} from './sculpt.js';

// Hide the cornea behind the fur as the eyelids meet, without scaling its UVs.
// Relative position targets can be played in ordinary glTF viewers as well.
const phases=4;
function eyelash(x,y,data){
  const {b,weight,lower}=data;
  const radius=b?27:31,base=(x+radius)/(2*radius);
  const t=Math.acos(1-2*limit(base))/Math.PI;
  const [,upper,bottom]=boundary(t,b);
  const offset=lower?Math.max(-1,Math.min(1,y-bottom)):Math.max(-4,Math.min(4,y-upper));
  const arch=1.8-.0135*x*x+Math.max(0,Math.abs(x)-radius)*1.46;
  const slope=x>radius-5&&!lower?y*.17:0;
  return mix(y,arch+offset+slope,weight);
}
function deformation(mesh,eye,weight){
  const {b,dir,cx,cy,cz,upper,rim}=eye;
  const attr=mesh.geometry.attributes.position,points=new Float32Array(attr.count*3);
  const outline=mesh.material.name==='matte';
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i)*dir/scale,y=attr.getY(i)/scale,z=attr.getZ(i)/scale;
    const lower=i>=upper&&i<rim;
    const dy=eyelash(x,y,{b,weight,lower});
    const at=h=>surface(b,cx+x,cy+h)-cz;
    if(outline){
      points[i*3+1]=(dy-y)*scale;
      const sink=Math.max(0,(weight-.75)*4)*10;
      points[i*3+2]=(at(dy)-at(y)-sink)*scale;
    }else{
      const radius=b?27:31,curve=Math.acos(1-2*limit((x+radius)/(radius*2)))/Math.PI;
      const [,hi,lo]=boundary(curve,b),apex=1.8-.0135*x*x;
      const ceiling=mix(hi,apex,weight)-y,floor=y-mix(lo,apex,weight);
      const lift=Math.min(ceiling,floor)*1.72+(weight===1?-4:.19);
      points[i*3+2]=Math.min(0,at(y)+lift-z)*scale;
    }
  }
  return new T.BufferAttribute(points,3);
}
export function eyelids(eyes,b){
  const controls=[];
  for(const eye of eyes){
    const {x,y,z}=eye.position;
    const options={b,cx:Math.abs(x)/scale,cy:y/scale,cz:z/scale,dir:Math.sign(x),upper:eye.upper,rim:eye.rim};
    for(const m of eye.children){
      const g=m.geometry;g.morphTargetsRelative=true;
      g.morphAttributes.position=Array.from({length:phases},(_,i)=>deformation(m,options,(i+1)/phases));
      m.updateMorphTargets();controls.push(m.morphTargetInfluences);
    }
  }
  return blink=>{
    for(let i=0;i<phases;i++){
      const weight=limit(1-Math.abs(blink*phases-i-1));
      for(const control of controls)control[i]=weight;
    }
  };
}
