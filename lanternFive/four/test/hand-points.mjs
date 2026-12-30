import assert from 'node:assert/strict';
import {Box3,PerspectiveCamera,Raycaster,Vector3} from 'three';
import {machine} from '../view/machine.mjs';
import {hitNode,freeModel} from '../view/press-camera.mjs';
import {placeBoard} from '../view/portable.mjs';
import {support} from '../view/sleeves.mjs';

function eye({width:w,height:h}){
  const camera=new PerspectiveCamera(w/h<.92?86:69,w/h,.022,140);
  camera.updateMatrixWorld();return camera;
}
function hit({model,camera,point},key,{width:w,height:h}){
  const ray=new Raycaster();
  for(const shift of [0,.009,.017,.029,.042])for(let i=0;i<12;i++){
    const x=Math.round((point.x+1)*w*.5+shift*w*Math.cos(i*Math.PI/6));
    const y=Math.round((1-point.y)*h*.5+shift*h*Math.sin(i*Math.PI/6));
    ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},camera);
    if(hitNode(ray,model)===key)return {x,y};
  }
}
export function inPlace(ctx,action,{area,viewport}){
  const camera=eye(viewport),model=machine(ctx);
  support(model,ctx.seat);
  const rect={left:area.x,top:area.y,width:area.width,height:area.height};
  placeBoard(model,camera,{area:rect,size:[viewport.width,viewport.height]});
  const key=model.children.find(n=>n.userData.trigger===action.slice(1));assert.ok(key,action);
  const point=new Box3().setFromObject(key,true).getCenter(new Vector3()).project(camera);
  const result=hit({model,camera,point},key,viewport);freeModel(model);
  assert.ok(result,`${ctx.c.id} 触点 ${action}`);return result;
}
