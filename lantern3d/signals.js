import * as T from 'three';
import {drum,rod,blob,box,group,torus,bake,flat,star,sides,discard} from './mesh.js';
import {ink,brass,milk,red,jade,glow,ice,bloom,radial} from './landmarks.js';
import {act,base} from './campaign.mjs';
import {onTop} from '../physics.mjs';
import {gems,pairs,mirrors,glyphs,padExit,variety,pulseLit} from './locks.mjs';
import {lights} from './sets.js';

function plate(root,i,c){
  const g=group(root,'Plate'+i);
  drum(g,ink,[[0,.057,0],1.02,1.12,.14,24]);
  torus(g,brass,[[0,.15,0],.96,.065,flat]);
  torus(g,c,[[0,.159,0],.83,.06,flat]);
  if(i===1){
    drum(g,c,[[0,.142,0],.52,.52,.02,28]);drum(g,ink,[[.18,.161,-.12],.42,.42,.03,28]);
  }else{
    drum(g,c,[[0,.14,0],.35,.35,.02]);
    radial(8,(x,z,a)=>box(g,c,[[.57*x,.15,.57*z],[.21,.05,.084],0,[0,-a,0]]));
  }
  bake(g);return g;
}
function badge(g,n){
  for(let j=0;j<n;j++)blob(g,glow,[[(j-(n-1)/2)*.27,.25,.65],[.093,.1,.093],null,8]);
}
function object(g,key,c){
  const a=group(g,key,[0,.74,0]);
  if(key==='seed'||key==='carry')bloom(a,milk,[0,.15,0,.63,-.71]);
  else if(key==='knock'){
    for(const d of sides){box(a,brass,[[d*.84,.66,-.72],[.13,2.82,.17]]);box(a,brass,[[0,.66+d*1.35,-.72],[1.78,.13,.17]])}
    box(a,ice,[[0,.66,-.71],[.056,2.68,.056]]);
  }else if(['dash','swap'].includes(key))torus(a,c,[[0,.3,-.29],1.14,.086]);
  else if(key==='pop'){
    blob(a,0x60cddc,[[0,0,0],[.72,.68,.72]]);blob(a,milk,[[.3,.44,.43],[.19,.13,.1]]);
  }else if(key==='beam'){
    torus(a,c,[[0,.28,0],.72,.08]);rod(a,brass,[[0,.28,0],[0,.94,0],.09]);star(a,glow,[[0,.94,0],.21]);
  }else if(key==='toss')torus(a,c,[[0,.1,0],.4,.096,null,5.28]);
  else if(['chime','duet','reverse','layer','sync','spring','flip'].includes(key)){
    a.position.y=['spring','flip'].includes(key)?4.27:3.19;
    drum(a,brass,[[0,.33,0],.27,.57,.78,12]);torus(a,c,[[0,-.05,0],.53,.062,flat]);
    blob(a,c,[[0,-.16,0],[.19,.18,.19]]);
  }else if(key==='sort'){
    box(a,milk,[[0,.13,0],[1.01,.72,.16],.068]);
    sides.forEach(d=>rod(a,red,[[d*.46,.43,.1],[0,.12,.1],.04]));
  }else if(['pass','return','collect','fuse','pair','hold'].includes(key))star(a,c,[[0,.31,0],.49,5]);
  return bake(a);
}
function points(s,v,key){
  const k=s.gate;
  if(v){
    if(key==='shade')return v.points.slice(2*k.seq,2*k.seq+2);
    if(key==='swap')return k.swapped?v.points.slice(2):v.points.slice(0,2);
    if(['net','gust','magnet'].includes(key))return [v.goal];
    return v.points;
  }
  if(['steps','order','sort','collect'].includes(key))return gems;
  if(['read','signal'].includes(key))return glyphs;
  if(key==='mirror')return mirrors[Math.min(2,k.seq)];
  if(key==='toss')return [k.hook?padExit:pairs[1]];
  return pairs;
}
function wire(g,c){
  const segment=rod(g,c,[[0,0,0],[0,1,0],.066]);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3();
  return (a,b)=>{
    segment.position.copy(a).lerp(b,.5);dir.subVectors(b,a);
    segment.scale.y=dir.length();segment.quaternion.setFromUnitVectors(up,dir.normalize());
  };
}
function movers(g,key,s){
  const item=group(g,'Moving');
  if(key==='carry'){
    box(item,brass,[[0,.89,0],[1.6,.18,2.49],.08]);
    if(s.level===16)bloom(item,milk,[0,1.46,0,.71,-.55]);
    else{drum(item,red,[[0,1.21,0],.65,.61,.58]);drum(item,milk,[[0,1.58,0],.67,.67,.22])}
  }
  if(key==='magnet'){blob(item,jade,[[0,.64,0],[.68,.68,.68]]);torus(item,glow,[[0,.64,0],.7,.046,[1.16,.5,0]])}
  if(key==='gust')box(item,red,[[0,1.11,0],[1.06,1.06,.15],.04,[0,0,.785]]);
  if(key==='shade')box(item,0x5d6298,[[0,.041,0],[9.82,.078,1.76],.03]);
  if(key==='wheel'){
    box(item,brass,[[0,.18,0],[5.28,.088,.14]]);torus(item,brass,[[0,.12,0],2.66,.06,flat]);
    drum(item,jade,[[0,.21,0],.44,.66,.39]);
  }
  bake(item);
  const line=['net','toss'].includes(key)?wire(g,glow):null;
  if(['magnet','carry','fuse'].includes(key))torus(g,glow,[[key==='fuse'?0:2.5,.19,0],1.01,.064,flat]);
  return (s,v,b)=>{
    if(v?.obj)item.position.set(v.obj[0],0,v.obj[1]);
    if(key==='wheel')item.rotation.y=-v.extra.angle;
    if(key==='shade')item.position.z=v.extra.shade;
    if(line){const [a,d]=s.cats.map(p=>new T.Vector3(p.x-b.x,p.y-b.y+.82,p.z-b.z));line(a,d)}
  };
}
function active(s,key,j){
  const k=s.gate;
  if(['pair','seed','hold','spring','flip'].includes(key)){
    const a=base(s);return onTop(s.cats[j],[a.x+pairs[j][0],a.z+pairs[j][1]],1.13);
  }
  if(['steps','order','sort'].includes(key))return k.order[k.seq]===j;
  if(['read','signal'].includes(key))return k.sent&&k.notes[k.seq]===j;
  if(['duet','reverse','layer'].includes(key))return (k.firstRole+k.seq)%2===j;
  if(key==='pulse')return pulseLit(s);
  if(key==='memory')return k.seq<3?[k.first,k.second,k.third].includes(j):s.t<k.replayUntil&&[k.first,k.second,k.third][Math.floor(s.t/39)%3]===j;
  if(key==='pass'||key==='return')return j===(k.seq===2?1-k.firstRole:k.firstRole);
  return !!(k.mask&1<<j)||k.charge>0;
}
export function machine(root,s){
  const key=act(s).key,g=group(root,'Gate_'+key),b=base(s);g.position.set(b.x,b.y,b.z);
  const motion=movers(g,key,s),items=points(s,variety(s),key).map((pt,j)=>{
    const i=['toss','net','magnet'].includes(key)?1:j%2,c=lights[i];
    const pad=plate(g,i,c),prop=object(pad,key,c);
    if(['read','signal','memory'].includes(key))badge(pad,j+1);
    const ring=torus(pad,glow,[[0,.21,0],1.07,.091,flat]);
    return (s,pt,t)=>{
      const k=s.gate;pad.position.set(pt[0],0,pt[1]);ring.visible=!!active(s,key,j);
      if(key==='collect')pad.visible=!(k.mask&1<<j);
      if(['pass','return'].includes(key))prop.visible=ring.visible&&k.seq!==1;
      if(key==='toss')prop.visible=!k.hook;
      if(key==='beam')prop.rotation.z=-k.turn[i]*Math.PI/2;
      else if(key!=='knock')prop.rotation.y=.33*Math.sin(t*2.74+j);
      ring.scale.setScalar(1+.066*Math.sin(t*5));
    };
  });
  return {g,draw(s,t){const v=variety(s),pts=points(s,v,key);motion(s,v,b);items.forEach((f,j)=>f(s,pts[j],t))}};
}
export function signals(root){
  let current,gate;
  const mark=group(root,'Destination');
  const halo=torus(mark,glow,[[0,.21,0],.71,.072,flat]);
  const arrow=drum(mark,glow,[[0,1.62,0],.28,0,.48,4]);
  const stem=drum(mark,ink,[[0,1.95,0],.13,.13,.31,6]);
  return (s,me,{target,t})=>{
    const index=s.gate.fixed?-1:s.stage;
    if(current!==index){
      if(gate){root.remove(gate.g);discard(gate.g);gate=null}
      if(index>=0&&!s.boat)gate=machine(root,s);
      current=index;
    }
    gate?.draw(s,t);mark.visible=!!target&&!s.won;
    if(!mark.visible)return;
    mark.position.set(target.x,target.y,target.z);
    const h=1.79+Math.cos(t*4)*.15;arrow.position.y=h;stem.position.y=h+.26;
    arrow.rotation.y=t*1.74;halo.scale.setScalar(1+.16*Math.sin(t*4));halo.material=lights[me];
  };
}
