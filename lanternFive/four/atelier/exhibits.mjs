import * as T from 'three';
import {byId,game} from '../core/session.mjs';
import {loft} from '../levels/loft.mjs';
import {surroundings} from '../view/surroundings.mjs';
import {environment} from '../levels/panorama.mjs';
import {scenes} from '../view/traces.mjs';
import {placeSample} from '../view/samples.mjs';
import {evidence} from '../view/evidence.mjs';
import {machine} from '../view/machine.mjs';
import {instrument} from '../view/instruments.mjs';
import {specimen} from '../view/specimens.mjs';

function room(level,build){
  const {id}=level,w=game.create();
  if(id!==1)game.input(w,0,{type:'visit',id,epoch:w.epoch});
  const s=w.states[id],p=w.players[0];
  const frame={id,level,p,s,players:w.players,gifts:w.gifts,epoch:w.epoch,seat:0,key:'',dt:1,time:0,calm:true};
  const {root,update}=build({level});
  if(id<=10)loft(root,id);
  if(id===4)surroundings(root,'C');
  update(frame);
  const trace=scenes[id]?.(root),sample=placeSample(root,level),draw=evidence(root,level);
  environment(root,level)(frame);draw(frame);trace?.(frame,1);sample?.(frame);
  if(id===4){
    for(const name of ['活动书柜','柜前','柜背'])root.getObjectByName(name).visible=true;
    root.getObjectByName('低剖面').visible=false;
  }
  return root;
}
function workshop(level){
  const {file}=level.initial(),c=level.story,root=new T.Group();
  Object.assign(file,{found:[0,1,0,1],maker:1,used:0,shared:[true,true]});
  for(const seat of [0,1]){
    const m=machine({c,file,seat});m.name=c.jig.rows[seat].name;
    m.position.x=(seat?1:-1)*2.61;root.add(m);
  }
  return root;
}
export function exhibit({id,kind,index},build){
  const level=byId(id),c=level.story,scene=new T.Scene();
  const parts={room:()=>room(level,build),bench:()=>workshop(level),kit:()=>instrument(id),evidence:()=>specimen(id,index)};
  const object=parts[kind]();
  object.name=({room:level.place,bench:c.jig.title,kit:c.tool.name,evidence:c.finds[index]?.name})[kind];
  object.userData={...object.userData,episode:id,title:c.title,asset:kind};
  scene.add(object);scene.name=`Letters_${id}_${kind}`;
  return scene;
}
