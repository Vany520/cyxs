import {Raycaster,Vector3,Plane} from 'three';
import {belongs,exists,siteAt,station} from '../core/motion.mjs';

function label(node){
  let action;
  while(node){
    if(node.userData.postRoad)return {postRoad:true};
    if(node.userData.gift)return {gift:node.userData.gift};
    action??=node.userData.action;
    if(node.userData.site)return {key:node.userData.site,action};
    node=node.parent;
  }
  return null;
}
function nearest(ray,root){
  const visible=[];
  root.traverseVisible(n=>{
    if(n.isMesh&&n.material.visible&&n.material.opacity>.2&&!n.isInstancedMesh)visible.push(n);
  });
  return ray.intersectObjects(visible,false)[0];
}
export function target(ray,root,friend){
  const hit=nearest(ray,root),part=label(hit?.object);
  if(!friend||part)return part;
  const companion=nearest(ray,friend);
  if(companion&&(!hit||companion.distance<hit.distance))return {friend:true};
  return null;
}
export function interact({level,s,p,gifts},part){
  if(part.postRoad)return !p.item&&s.done&&gifts?.[level.id]?{type:'roads'}:null;
  if(part.friend)return {type:'wave'};
  if(part.gift)return level.id===1&&gifts?.[part.gift]?{type:'gift',id:part.gift}:null;
  let t=siteAt(level,part.key);
  if(!exists(t,s))return null;
  if(t.extra&&part.action==='postcard'&&level.stamped(s))return {type:'postcard'};
  if(p.item){
    if(!belongs(t,p))return null;
    if(t.key!==p.item)return station(s,p)?null:{type:'go',key:t.key};
    const {choices}=level.inspect(s,p.item,p.seat);
    if(!choices.some(([id])=>id===part.action))return null;
    return {type:'act',...part};
  }
  // 同一个柜体从两边接近。只有换到背面，才能触碰幕和绳。
  if(level.id===4&&!belongs(t,p))t=siteAt(level,t.peer);
  if(!belongs(t,p))return {type:'partner',key:t.key};
  return {type:'go',key:t.key};
}
function playPick(ray,{set,pair}){
  let node=nearest(ray,set)?.object;
  while(node&&node!==set){
    const slot=node.userData.slot;
    if(Number.isInteger(slot))return {type:'choose',slot,serial:pair.serial,step:pair.play.step};
    node=node.parent;
  }
}
export function picker(canvas,camera){
  const ray=new Raycaster(),point=new Vector3();
  const floor=new Plane(new Vector3(0,1,0),0);
  return (x,y,ctx)=>{
    if(!ctx)return;
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    if(ctx.set)return playPick(ray,ctx);
    const item=target(ray,ctx.root,ctx.p.item?null:ctx.friend);
    if(item)return interact(ctx,item);
    if(!ctx.p.item&&ray.ray.intersectPlane(floor,point))return {type:'point',x:point.x,z:point.z};
  };
}
