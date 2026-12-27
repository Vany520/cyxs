import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {number} from '../core/session.mjs';
import {viewCamera} from '../view/camera.mjs';
import {rotation} from '../levels/travel.mjs';

const stops=[
  [2,'stool',{stool:2}],
  [13,'dock',{passenger:true,bottom:0}],
  [14,'buds',{stood:true}],
  [15,'pegs',{ready:true,flat:true}],
  [28,'port',{free:true}],
  [32,'carousel',{rider:true,outer:2}],
  [32,'platform',{passenger:true}],
  [33,'zip',{clipped:true}],
  [34,'basket',{riding:true,air:2}],
  [34,'bubbles',{stepped:true,caught:2}],
  [35,'jumpboard',{wing:true,ready:true}],
  [38,'passenger',{mode:'basket'}],
  [39,'tailgate',{riding:true}],
  [40,'mapcase',{brake:true,turn:4,space:4}],
  [40,'wheel',{board:true,turn:0,space:4}]
];
const views=[[1280,800,913,201],[390,844,10,510],[844,390,510,30],[320,568,10,306]];
test('转台越过零点只走一站，回访不沿旧轮次回放',()=>{
  const turn=rotation(1),before=1.5*Math.PI;
  assert.equal(turn(before,{time:1}),before);turn(0,{time:2});
  assert.ok(turn(0,{time:2.5})>before);assert.equal(turn(0,{time:3}),2*Math.PI);
  assert.equal(turn(Math.PI,{epoch:2,time:3.15}),Math.PI);
});
async function ride([id,key,state]){
  const {level}=await import(`../levels/l${number(id)}.mjs`),s={...level.initial(),...state};
  const p={item:key,seat:level.sites.find(t=>t.key===key).seat};
  const {build}=await import(`../levels/s${number(id)}.mjs`);
  const view=build({level});
  const ctx={level,s,p,epoch:1};
  const draw=(time,calm=false)=>{
    view.update({s,key,time,calm,epoch:ctx.epoch});return view.pose(s,p);
  };
  return {ctx,draw};
}
function contained(ctx,pose,[width,height,left,top]){
  const rig=viewCamera({clientWidth:width,clientHeight:height},{getBoundingClientRect:()=>({left,top})});
  rig.resize();rig.track(ctx,1);
  for(const extra of [0,1.9]){
    const pos=new Vector3(pose.x,pose.y+extra,pose.z).project(rig.camera);
    const x=(1+pos.x)*width*.5,y=(1-pos.y)*height*.5;
    const side=left>width/3;
    assert.ok(x>10&&x<(side?left:width)-10&&y>(side?8:68)&&y<(side?height:top)-5,
      `${width}x${height}：${extra?'头顶':'脚下'} ${x.toFixed(0)}, ${y.toFixed(0)}`);
  }
}
for(const stop of stops)test(`${number(stop[0])} ${stop[1]} 登上装置后镜头还看得见旅人`,async()=>{
  const {ctx,draw}=await ride(stop),pose=draw(1);
  for(const viewport of views)contained(ctx,pose,viewport);
});
test('015 滑过袖筒再落地，回访与减少动效不重复播放',async()=>{
  const {ctx,draw}=await ride(stops.find(([id])=>id===15)),start=draw(1);
  ctx.s.done=true;draw(2);
  const halfway=draw(2.48),land=draw(3.4);
  assert.ok(halfway.x>start.x&&halfway.x<land.x);
  assert.ok(halfway.y>land.y&&halfway.y<start.y);
  ctx.epoch=2;assert.deepEqual(land,draw(10));
  ctx.s.done=false;draw(11);ctx.s.done=true;assert.deepEqual(land,draw(12,true));
});
test('035 飞行峰顶高于两端；回访直接在落点',async()=>{
  const {ctx,draw}=await ride([35,'jumpboard',{wing:true,ready:true}]);const start=draw(1);
  Object.assign(ctx.s,{ready:false,flight:2});draw(2);
  const above=draw(2.51),end=draw(3.2);
  assert.ok(start.x<above.x&&above.x<end.x&&above.y>1.2+Math.max(start.y,end.y));
  for(const viewport of views)contained(ctx,above,viewport);
  ctx.epoch++;assert.deepEqual(draw(10),end);
});
test('038 抛接与吊篮高度不同、落点相同，两路均能看见中段',async()=>{
  const endings=[];
  for(const mode of ['arm','basket']){
    const {ctx,draw}=await ride([38,'passenger',{mode}]),start=draw(1);
    ctx.s.across=true;draw(2);const half=draw(2.6445),end=draw(4);
    assert.ok(start.x<half.x&&half.x<end.x);
    if(mode==='arm')assert.ok(half.y>start.y+1.6);else assert.equal(half.y,start.y);
    for(const viewport of views)contained(ctx,half,viewport);
    endings.push(end);
  }
  assert.ok(Math.abs(endings[0].y-endings[1].y)<.001);assert.equal(endings[0].x,endings[1].x);
});
