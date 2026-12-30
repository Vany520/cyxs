import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {game,levels} from '../core/session.mjs';
import {viewCamera} from '../../view/camera.mjs';

function views(level){
  const w=game.create();
  if(level.id>1)game.input(w,0,{type:'visit',epoch:w.epoch,id:level.id});
  const sources=level.sites.filter(t=>level.story.finds.some(i=>i.key===t.key));
  return sources.map(t=>{
    const seat=t.operator??0;
    game.input(w,seat,{type:'go',key:t.key,epoch:w.epoch});
    for(let i=0;i<120&&w.players[seat].path.length;i++)game.tick(w,.05);
    const p={...w.players[seat],item:''};
    return {level,p,players:w.players,s:w.states[level.id],from:t.key,sources};
  });
}
function measure(rig,study){
  const outside=[];
  for(const ctx of study){
    const {p,from,sources,level}=ctx,prior=p.x;
    rig.reset();rig.track(ctx,1);assert.equal(p.x,prior);
    for(const t of sources){
      const v=new Vector3(...t.focus).project(rig.camera);
      if(Math.abs(v.x)>.98||Math.abs(v.y)>.82)outside.push([level.id,from,t.key]);
    }
  }
  return outside;
}
test('竖屏调查离开近景，哪怕站在边上，另一端的证物仍在默认取景内',async()=>{
  const study=levels.flatMap(views);
  const sizes=[[320,568],[390,844],[375,960],[768,1024],[1280,800],[1920,1080]];
  for(const [clientWidth,clientHeight] of sizes){
    const canvas={clientWidth,clientHeight},panel={hidden:true};
    const rig=viewCamera(canvas,panel);rig.resize();
    if(clientWidth===390)assert.ok(measure(rig,study).some(([id,,key])=>id===47&&key==='board'));
    const {keepField}=await import('../view/field-view.mjs');
    keepField(rig,canvas,panel);
    assert.deepEqual(measure(rig,study),[],`${clientWidth}x${clientHeight}`);
  }
});
test('近看、手动放大与同框活动维持原有的焦点，复位恢复全景',async()=>{
  const {keepField}=await import('../view/field-view.mjs');
  const ctx=views(levels[46]).find(v=>v.from==='lining');
  const canvas={clientWidth:390,clientHeight:844},panel={hidden:true,getBoundingClientRect:()=>({left:15,top:590})};
  const a=viewCamera(canvas,panel),b=viewCamera(canvas,panel);
  keepField(b,canvas,panel);
  function same(context,zoom=1){
    for(const rig of [a,b]){rig.resize();rig.reset();if(zoom!==1)rig.zoom(zoom);rig.track(context,1)}
    return a.camera.position.distanceTo(b.camera.position)<.001;
  }
  assert.ok(same(ctx,.8));assert.ok(!same(ctx));
  assert.ok(same({...ctx,p:{...ctx.p,item:ctx.from}}));
  const pair={phase:'active',action:'lean',start:0};
  assert.ok(same({...ctx,time:1,pair}));
});
