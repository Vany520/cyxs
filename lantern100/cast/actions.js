import * as T from 'three';
import {tau} from './sculpt.js';

const duration={Run:.58,Jump:.88,Dash:.41,Knock:1.6,Paddle:1};
const frames=48,epsilon=1e-5;
function channels(actor){
  const list=[];
  actor.root.traverse(node=>{
    if(node.morphTargetInfluences)list.push({node,property:'morphTargetInfluences',values:[],rest:[...node.morphTargetInfluences]});
    if(!node.isGroup||node===actor.root)return;
    for(const property of ['position','quaternion','scale']){
      list.push({node,property,values:[],rest:node[property].toArray()});
    }
  });
  return list;
}
function track(times,channel){
  const {node,property,values,rest}=channel;
  const Track=property==='morphTargetInfluences'?T.NumberKeyframeTrack:
    property==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  const at=idx=>values[idx%rest.length];
  const constant=values.every((v,j)=>Math.abs(v-at(j))<epsilon);
  // A held pose (closed lids or a seated torso) still differs from the bind pose.
  if(constant&&rest.every((v,j)=>Math.abs(v-values[j])<epsilon))return null;
  const name=node.name+'.'+property;
  if(!constant)return new Track(name,times,values);
  return new Track(name,[0,times.at(-1)],values.slice(0,2*rest.length));
}
export function clipFor(actor,mode){
  const seconds=duration[mode]||3,times=[],list=channels(actor);
  for(let i=0;i<=frames;i++){
    const fraction=(i%frames)/frames;
    times.push(i*seconds/frames);actor.loop(seconds*fraction,mode,tau*fraction);
    for(const {node,property,values} of list){
      const value=node[property];values.push(...(Array.isArray(value)?value:value.toArray()));
    }
  }
  for(const {node,property,rest} of list){
    const value=node[property];
    if(Array.isArray(value))Object.assign(value,rest);else value.fromArray(rest);
  }
  return new T.AnimationClip(mode,seconds,list.map(item=>track(times,item)).filter(Boolean));
}
