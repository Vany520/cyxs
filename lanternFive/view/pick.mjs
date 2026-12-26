import {Raycaster,Vector3,Plane} from 'three';
import {belongs,exists,siteAt} from '../core/motion.mjs';

function label(node){
  let action;
  while(node){
    action??=node.userData.action;
    if(node.userData.site)return {key:node.userData.site,action};
    node=node.parent;
  }
  return null;
}
export function target(ray,root){
  const visible=[];
  root.traverseVisible(n=>{
    if(n.isMesh&&n.material.visible&&n.material.opacity>.2&&!n.isInstancedMesh)visible.push(n);
  });
  return label(ray.intersectObjects(visible,false)[0]?.object);
}
export function interact({level,s,p},part){
  let t=siteAt(level,part.key);
  if(!exists(t,s))return null;
  if(p.item){
    if(t.key!==p.item||!belongs(t,p))return null;
    const {choices}=level.inspect(s,p.item,p.seat);
    if(!choices.some(([id])=>id===part.action))return null;
    return {type:'act',...part};
  }
  // 同一个柜体从两边接近。只有换到背面，才能触碰幕和绳。
  if(level.id===4&&!belongs(t,p))t=siteAt(level,t.peer);
  if(!belongs(t,p))return {type:'partner',key:t.key};
  return {type:'go',key:t.key};
}
export function picker(canvas,camera){
  const ray=new Raycaster(),point=new Vector3();
  const floor=new Plane(new Vector3(0,1,0),0);
  return (x,y,ctx)=>{
    if(!ctx)return;
    ray.setFromCamera({x:2*x/canvas.clientWidth-1,y:1-2*y/canvas.clientHeight},camera);
    const item=target(ray,ctx.root);
    if(item)return interact(ctx,item);
    if(!ctx.p.item&&ray.ray.intersectPlane(floor,point))return {type:'point',x:point.x,z:point.z};
  };
}
