import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {viewCamera} from '../view/camera.mjs';
import {target,interact} from '../view/pick.mjs';
import {levels,number} from '../core/session.mjs';
import {point} from '../core/path.mjs';
import {locations,parts,walks} from './letter-points.mjs';
import {pickPoint} from './physical.mjs';

function hit(ctx,xyz,[width,height]){
  const bounds={left:width>height?width-Math.min(368,width*.42):12,top:height*.58};
  const panel={getBoundingClientRect:()=>bounds};
  const rig=viewCamera({clientWidth:width,clientHeight:height},panel);rig.resize();rig.track(ctx,1);
  const aim=new Vector3(...xyz),ndc=aim.clone().project(rig.camera);
  if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return `画外 ${ndc.x.toFixed(2)} ${ndc.y.toFixed(2)}`;
  const ray=new Raycaster(rig.camera.position,aim.sub(rig.camera.position).normalize());
  const item=target(ray,ctx.root);
  return item&&interact(ctx,item)||item||'空';
}
const sizes=[[1280,800],[390,844],[844,390],[320,568]];
for(const level of levels)test(`${number(level.id)} 支线实物全景可见，四种近景均能直接触碰`,async()=>{
  const {build}=await import(`../levels/s${number(level.id)}.mjs`);
  const view=build({level}),s=level.initial(),root=view.root;
  const players=level.spawn.map((at,seat)=>({...point(at),seat,item:''})),errors=[];
  for(const [seat,key,action] of walks[level.id]){
    const p=players[seat],ctx={level,p,s,root};
    const draw=()=>{view.update({s,seat,key:p.item,players,time:10,dt:1,epoch:1});root.updateMatrixWorld(true)};
    if(!p.item){
      draw();
      for(const size of sizes){
        if(!locations[key]){
          if(!pickPoint(ctx,{key},size))errors.push([key,size[0]]);
          continue;
        }
        const result=hit(ctx,locations[key],size);
        if(result.key!==key)errors.push([key,size[0],result]);
      }
    }
    Object.assign(p,point(level.sites.find(t=>t.key===key).at),{item:key});draw();
    for(const size of sizes){
      if(!parts[key]){
        if(!pickPoint(ctx,{key,action},size))errors.push([key,action,size[0]]);
        continue;
      }
      const result=hit(ctx,parts[key][action],size);
      if(result.type!=='act'||result.action!==action)errors.push([key,action,size[0],result]);
    }
    level.apply(s,{key,seat,action});
  }
  assert.equal(errors.length,0,JSON.stringify(errors));assert.ok(level.stamped(s));
});
