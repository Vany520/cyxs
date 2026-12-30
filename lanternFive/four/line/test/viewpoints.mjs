import {point,space} from '../../../core/path.mjs';
import {eyeCamera,pickEye,sources} from '../../test/line-of-sight.mjs';
import {openings} from '../domain.mjs';
import {walkthrough,play} from './runbook.mjs';

export const devices=[[1366,768],[390,844],[360,800]];
export async function model(id){
  const level=openings[id-1],s=level.initial(),area=space(level);
  const {build}=await import(`../scenes/s00${id}.mjs`);
  const {root,update}=build({level});
  const players=level.spawn.map((at,seat)=>({...point(at),seat,item:'',hop:0}));
  function draw(seat,key,clock=10){
    const site=level.sites.find(t=>t.key===key),p=players[seat],at=point(site.at);
    Object.assign(p,at,{x:at.x+(seat?.48:-.48),item:key});
    if(!area.free(p))throw Error('站位冲突 '+key);
    const ctx={id,s,key,p,base:p,seat,root,level,epoch:1,gifts:{},players,time:clock,calm:true,dt:1,firstPerson:true};
    update(ctx);root.updateMatrixWorld(true);
    return ctx;
  }
  return {level,s,root,draw};
}
export function lens(ctx,size){
  const {level,root,key}=ctx,t=level.sites.find(t=>t.key===key);
  const camera=eyeCamera(ctx,size,root.userData.gaze?.[key]||t.focus);
  if(level.frameAngle){
    camera.fov=level.frameAngle(t.key,camera.aspect,camera.fov);camera.updateProjectionMatrix();
  }
  return camera;
}
export function reach(ctx,action,size){
  const {root,key}=ctx,goal={key,action},nodes=sources(root,goal);
  const camera=lens(ctx,size);
  return pickEye(ctx,goal,{camera,nodes,size});
}
export function assess(scene,size){
  const {level,s,draw}=scene,problems=[],route=[];
  const extra=level.sites.find(t=>t.extra);
  for(const move of [...walkthrough(level),[0,extra.key,'souvenir']]){
    const [seat,key,action]=move;
    if(key){
      const ctx=draw(seat,key),spot=reach(ctx,action,size);
      if(!spot)problems.push(`${seat}/${key}/${action}`);
      route.push({move,spot});
    }else route.push({move});
    play(level,s,move);
  }
  return {problems,route};
}
