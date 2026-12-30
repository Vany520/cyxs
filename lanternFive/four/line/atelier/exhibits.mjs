import * as T from 'three';
import {openings} from '../domain.mjs';
import {keepsake} from '../scenes/objects.mjs';
import {supply,paths,play} from '../test/runbook.mjs';

const sites=['signal','tanks','east','stage','map'];
const counts=[3,9,9,8,14],framesPerSecond=24,spacing=[21,20,17,20,13];
const intervals=[1.1,1.2,2.4,1.55,4.6];
const transforms=['position','scale','quaternion'];
const positive=1e-5;
function collect(root){
  const items=[];
  root.traverse(n=>items.push({n,position:[],scale:[],quaternion:[],seen:false}));
  return items;
}
function pose(items){
  for(const item of items){
    const {n}=item;
    item.seen||=n.visible;
    item.position.push(...n.position.toArray());item.quaternion.push(...n.quaternion.toArray());
    item.scale.push(...(n.visible?n.scale.toArray():[positive,positive,positive]));
  }
}
function actions(items,times){
  const tracks=[];
  for(const item of items){
    if(!item.seen)continue;
    const {n}=item;n.visible=true;
    for(const key of transforms){
      const array=item[key],rotation=key==='quaternion',length=rotation?4:3;
      n[key].fromArray(array);
      if(!array.some((v,i)=>v!==array[i%length]))continue;
      const Frame=rotation?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
      tracks.push(new Frame(n.uuid+'.'+key,times,array).optimize());
    }
  }
  return tracks;
}
function actionGroup(level,root){
  const id=level.id,key=sites[id-1],unit=new T.Group();
  const parts=root.children.filter(n=>n.userData.site===key);
  if(!parts.length)throw Error('缺少机关模型 '+key);
  unit.add(...parts);
  const site=level.sites.find(t=>t.key===key);
  if(parts.length===1){parts[0].position.setScalar(0);parts[0].rotation.y=0}
  unit.name=site.name;return unit;
}
function recording(level,build,scene){
  const id=level.id,k=id-1,s=level.initial(),{root,update}=build({level});
  const unit=actionGroup(level,root),times=[],items=collect(unit),steps=paths[id].slice(0,counts[k]);
  for(const move of supply(level))play(level,s,move);
  const last=steps.length*spacing[k]+Math.ceil(intervals[k]*framesPerSecond);
  for(let i=0;i<=last;i++){
    const time=i/framesPerSecond,n=i/spacing[k]-1;
    if(Number.isInteger(n)&&steps[n])play(level,s,steps[n]);
    update({id,s,level,epoch:1,time,dt:1/framesPerSecond,calm:i===0});
    times.push(time);pose(items);
  }
  const tracks=actions(items,times);
  scene.animations=[new T.AnimationClip(unit.name,-1,tracks)];return unit;
}
function room(level,build){
  const {root,update}=build({level});
  update({id:level.id,level,s:level.initial(),time:0,epoch:1,dt:1,calm:true});
  const backdrop=root.getObjectByName('远景');if(backdrop)backdrop.visible=false;
  return root;
}
export function exhibit({id,kind,index},build){
  const level=openings[id-1],scene=new T.Scene();
  const subjects={room:()=>room(level,build),machine:()=>recording(level,build,scene),
    kit:()=>keepsake(id),evidence:()=>keepsake(id,index)};
  const object=subjects[kind]();
  Object.assign(object.userData,{episode:id,title:level.title,asset:kind});
  scene.name=`Line_${id}_${kind}`;scene.add(object);return scene;
}
