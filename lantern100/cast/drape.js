import * as T from 'three';
import {scale,sides,soft} from './sculpt.js';

// The collar and the mail strap stay anchored. Thread, piping and lining use
// the same deformation at their shared edge, on each shoulder independently.
function shoulder(position,d){
  const delta=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++){
    const x=d*position.getX(i)/scale,y=position.getY(i)/scale,z=position.getZ(i)/scale;
    const side=soft((x-22)/57),front=soft((z+12)/76),hem=soft((17-y)/91);
    const gather=side*hem*front;
    delta[3*i]=scale*d*5.8*gather;
    delta[3*i+1]=scale*80*gather;
    delta[3*i+2]=scale*14.3*gather;
  }
  return new T.BufferAttribute(delta,3);
}
function tension(arm){
  const {x,z}=arm.rotation;
  const reach=soft((-x-.14)/1.007),spread=soft((Math.abs(z)-.56)/.724);
  return Math.max(reach,spread,.42*soft(x/.86));
}
export function drape(cape,limbs){
  if(!cape)return ()=>{};
  const controls=[],sling=cape.getObjectByName('Sling');
  for(const child of cape.children){
    if(!child.isMesh)continue;
    const g=child.geometry;
    const targets=sides.map(d=>shoulder(g.attributes.position,d));
    if(!targets.some(t=>t.array.some(v=>v!==0)))continue;
    g.morphTargetsRelative=true;g.morphAttributes.position=targets;
    child.updateMorphTargets();controls.push(child.morphTargetInfluences);
  }
  return ()=>{
    // As the cape billows the strap pivots at its rivet, not at the collar.
    const {x}=cape.rotation;
    sling.rotation.x=-.58*x;sling.scale.z=1+1.03*Math.sin(x);
    for(const [i,limb] of limbs.entries()){
      const weight=tension(limb.arm);
      for(const control of controls)control[i]=weight;
    }
  };
}
