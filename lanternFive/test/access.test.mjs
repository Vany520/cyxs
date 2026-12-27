import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from 'three';
import {viewCamera} from '../view/camera.mjs';
import {interact,target} from '../view/pick.mjs';
import {game,levels,number} from '../core/session.mjs';
import {wideA,nearA} from './points-a.mjs';
import {wideB,nearB} from './points-b.mjs';
import {wideC,nearC} from './points-c.mjs';
import {pickPoint} from './physical.mjs';

const points={...wideA,...wideB,...wideC},detail={...nearA,...nearB,...nearC};
const sizes=[[1280,800],[390,844],[844,390],[320,568]];
function validateGeometry(root){
  const checked=new Set();
  root.traverse(m=>{
    if(!m.isMesh||checked.has(m.geometry))return;
    checked.add(m.geometry);
    const points=m.geometry.attributes.position.array;
    assert.ok(points.every(Number.isFinite),`${m.name||m.parent.name} 包含无效顶点`);
  });
}
function validatePose(root){
  root.traverseVisible(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite),`${n.name} 坐标无效`));
}
const cmd=(w,seat,c)=>game.input(w,seat,{epoch:w.epoch,rev:w.rev,...c});
function hit(ctx,xyz,[width,height]){
  const landscape=width>height;
  const panel={getBoundingClientRect:()=>({left:landscape?width-Math.min(374,width*.42):12,top:height*.61})};
  const rig=viewCamera({clientWidth:width,clientHeight:height},panel);
  rig.resize();rig.track(ctx,1);
  const point=new Vector3(...xyz),origin=rig.camera.position,ndc=point.clone().project(rig.camera);
  if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return '画外';
  const ray=new Raycaster(origin,point.sub(origin).normalize());
  const item=target(ray,ctx.root);
  return item?interact(ctx,item):null;
}
function check(ctx,test,missed){
  const {goal,value,xyz}=test;
  for(const size of sizes){
    if(!xyz){
      const part=goal==='key'?{key:value}:{key:ctx.p.item,action:value};
      if(!pickPoint(ctx,part,size))missed.push([ctx.level.id,part,size[0]]);
      continue;
    }
    const part=hit(ctx,xyz,size);
    if(part?.[goal]!==value)missed.push([ctx.level.id,value,size[0],part]);
  }
}
function walk(state,key,missed){
  const {ctx,w,view}=state,{level,p,s}=ctx;
  cmd(w,p.seat,{type:'close'});
  view.update({s,time:1,dt:1,key:'',players:w.players,seat:p.seat});view.root.updateMatrixWorld(true);
  check(ctx,{goal:'key',value:key,xyz:points[level.id]?.[key]},missed);
  cmd(w,p.seat,{type:'go',key});
  for(let i=0;i<160&&!p.item;i++)game.tick(w,1/30);
  assert.equal(p.item,key);
}
for(const level of levels){
  test(`${number(level.id)} 按实际走位检查四个窗口的全景与特写，不穿过挡板`,async()=>{
    const source=number(level.id),{route}=await import(`../levels/l${source}.mjs`);
    const {build}=await import(`../levels/s${source}.mjs`);
    const w=game.create(),view=build({level}),missed=[];
    validateGeometry(view.root);
    cmd(w,0,{type:'visit',id:level.id});const s=w.states[level.id];
    for(const [i,[seat,key,action]] of route.entries()){
      const p=w.players[seat],ctx={level,p,s,root:view.root};
      if(p.item!==key)walk({ctx,w,view},key,missed);
      if(level.id>20)view.update({s,time:0,dt:1,key,players:w.players,seat});
      view.update({s,time:2,dt:1,key,players:w.players,seat});view.root.updateMatrixWorld(true);
      validatePose(view.root);
      check(ctx,{goal:'action',value:action,xyz:detail[level.id]?.[i]},missed);
      cmd(w,seat,{type:'act',key,action});
      if(key==='path'&&s.crossed)assert.ok(p.z<1,'水帘下的实际停留位置还在院口');
    }
    assert.deepEqual(missed,[]);assert.ok(s.done);
  });
}
