import {place} from './castings.mjs';
import {scale} from '../../../lantern100/cast/sculpt.js';

const pixel=at=>at.map(v=>v*scale);
function fit(parent,id,{at=[0,0,0],size=1,...opts}={}){
  const value=Array.isArray(size)?pixel(size):scale*size;
  return place(parent,id,{size:value,at:pixel(at),...opts});
}
function replace(node,id,opts){
  node.clear();return fit(node,id,opts);
}
function footwear(get,b){
  for(const d of [-1,1]){
    const side=d<0?'R':'L',shoe=get('Shoe_'+side);
    replace(shoe,'sole',b?{size:[.765,1,.82],at:[0,0,3]}:{});
    fit(shoe,b?'boot':'mary');
    if(!b)fit(shoe,'buckle',{at:[d*34,57,33],size:.69,rot:[-.63,d*.86,0]});
  }
}
function lamplighter(get){
  const body=get('Torso'),lamp=get('Lantern');
  const piece=replace(lamp,'globe',{rot:[0,Math.PI,0]});
  fit(body,'bib',{at:[0,348,86]});
  for(const d of [-1,1]){
    fit(body,'buckle',{at:[d*62,407,52],size:.89,rot:[-.25,d*.21,-d*.16]});
  }
  const ring=piece.getObjectByName('loop'),glass=piece.getObjectByName('glass');
  const lights=[];
  glass.traverse(node=>{
    if(!node.isMesh)return;
    node.material=node.material.clone();lights.push(node.material);
  });
  function animate(time,run,calm){
    const phase=calm?0:Math.sin(time*(run?10:2.3));
    lamp.rotation.x=phase*(run?.098:.023);ring.rotation.y=phase*.18;
    for(const m of lights)m.emissiveIntensity=.9+phase*.18;
  }
  function show(amount){for(const m of lights)m.emissiveIntensity+=amount*.78}
  return {animate,show};
}
function messenger(get){
  replace(get('Insignia'),'insignia',{at:[0,0,2]});
  for(const name of ['Hasp355','Hasp279'])replace(get(name),'buckle',{size:[.93,1.13,1]});
  const bag=get('Postbag'),base=bag.rotation.clone(),piece=replace(bag,'satchel');
  const note=piece.getObjectByName('letter'),lid=piece.getObjectByName('lid');
  function animate(time,run,calm){
    const swing=calm?0:Math.sin(time*(run?10:2.4));
    bag.rotation.x=base.x+swing*(run?.112:.017);bag.rotation.z=base.z+swing*(run?.086:.013);
    note.position.y=run?Math.abs(swing)*3:0;lid.rotation.x=0;lid.position.z=0;
  }
  function show(amount){
    note.position.y+=amount*24;
    lid.rotation.x=-.37*amount;lid.position.z=7*amount;
  }
  return {animate,show};
}
export function tailor(root,seat){
  const get=name=>root.getObjectByName(name),b=seat===1;
  footwear(get,b);
  const socket=get('Tail_socket');socket.position.copy(get('Tail').position);
  replace(socket,'socket',{size:b?.895:1.087,rot:[0,Math.PI,0]});
  return b?messenger(get):lamplighter(get);
}
