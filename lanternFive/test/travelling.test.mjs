import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {byId,number} from '../core/session.mjs';
import {target} from '../view/pick.mjs';
import {viewCamera} from '../view/camera.mjs';
import {point} from '../core/path.mjs';
import {fixedApproach,pickPoint} from './physical.mjs';

async function frame(id,values){
  const level=byId(id),{build}=await import(`../levels/s${number(id)}.mjs`);
  const {root,update}=build({level}),s={...level.initial(),...values};
  const nodes=name=>root.getObjectsByProperty('name',name);
  const key={40:'wheel',28:'channel',36:'belt',37:'vane',50:'box'}[id]||'';
  const draw=(time,focus=key,seat=0)=>{update({s,time,epoch:1,key:focus,seat});root.updateMatrixWorld(true)};
  draw(0);return {level,root,s,nodes,draw};
}
function vaneRays(ctx,[w,h,left,top]){
  const panelBounds={left,top},panel={getBoundingClientRect:()=>panelBounds};
  const rig=viewCamera({clientWidth:w,clientHeight:h},panel);
  rig.resize();rig.track(ctx,1);
  return ['east','west'].map(action=>{
    const goal={key:'vane',action},ray=new Raycaster();
    const spot=pickPoint({...ctx,panelBounds},goal,[w,h]);
    assert.ok(spot,`${w} ${action}`);
    ray.setFromCamera({x:spot.x*2/w-1,y:1-spot.y*2/h},rig.camera);
    return {ray,goal,w};
  });
}
test('037 去返两程的风旗都能直接触摸，摆动一整周不落到布面之外',async()=>{
  const {level,s,root,draw}=await frame(37,{pin:2,fold:1}),p={seat:1,item:'vane'};
  const sizes=[[1280,800,906,276],[390,844,12,533],[844,390,488,78],[320,568,12,319]];
  const passages=[-1,0,1].flatMap(wind=>[0,1].map(mark=>({wind,mark})));
  for(const passage of passages){
    Object.assign(s,passage);draw(10,p.item,p.seat);
    const points=sizes.flatMap(size=>vaneRays({level,s,root,p},size));
    for(let i=0;i<=48;i++){
      draw(i*.03,p.item,p.seat);
      for(const {ray,goal,w} of points){
        assert.deepEqual(target(ray,root),goal,`${w} ${goal.action} 风 ${s.wind} 弧 ${s.mark} 第 ${i} 帧`);
      }
    }
  }
});
test('040 两只座舱和物证中的红蓝对应，转动途中仍能点同一处正转与倒转',async()=>{
  const {level,s,root,nodes,draw}=await frame(40,{board:true,space:4});
  assert.equal(nodes('红舱').length,1);assert.equal(nodes('蓝舱').length,1);
  const p={seat:0,item:'wheel'},panel={getBoundingClientRect:()=>({left:906,top:220})};
  const rig=viewCamera({clientWidth:1280,clientHeight:800},panel);
  rig.resize();rig.track({level,s,p},1);
  const source=rig.camera.position,ray=new Raycaster();
  for(let turn=0;turn<=8;turn+=2){
    s.turn=turn%8;
    for(let t=0;t<=1.3;t+=.09){
      draw(2*turn+t);
      for(const d of [-1,1]){
        const point=new Vector3(d*1.772,.852,-2.921+1.133);
        ray.set(source,point.sub(source).normalize());
        assert.deepEqual(target(ray,root),{key:'wheel',action:d<0?'return':'rise'},`${turn} 第 ${t} 秒`);
      }
    }
  }
});
test('048 连收两层索，镜头从绞盘回到全景即可点选货井中段，不必等篮子停稳',async()=>{
  const {level,s,root,draw}=await frame(48,{floor:0,loaded:true,hook:2,lock:true});
  const p={seat:1,item:'',...point(level.sites.find(t=>t.key==='windlass').at)};
  const rig=viewCamera({clientWidth:1280,clientHeight:800});rig.resize();rig.track({level,s,p},1);
  const ray=new Raycaster();ray.setFromCamera({x:671/640-1,y:1-271/400},rig.camera);
  for(let i=0;i<=23;i++){
    s.floor=i<3?1:2;draw(i*.05);
    assert.equal(target(ray,root)?.key,'shaft',`第 ${i} 帧`);
  }
});
test('036 方袋转动时，方窗下的托盘不触发环带再转一站',async()=>{
  const {level,s,root,draw}=await frame(36,{fork:1}),p={seat:0,item:'belt'};
  const panel={getBoundingClientRect:()=>({left:906,top:278})};
  const rig=viewCamera({clientWidth:1280,clientHeight:800},panel);
  rig.resize();rig.track({level,s,p},1);
  const ray=new Raycaster();ray.setFromCamera({x:610/640-1,y:1-423/400},rig.camera);
  s.pos=1;
  for(let i=0;i<15;i++){
    draw(i*.04);
    assert.deepEqual(target(ray,root),{key:'belt',action:'split'},`第 ${i} 帧`);
  }
  Object.assign(s,{square:true,empty:true,inserted:true,pos:0,back:true});draw(1);draw(2);
  s.pos=3;draw(2.15);s.hook=true;
  ray.setFromCamera({x:305/640-1,y:1-466/400},rig.camera);
  for(let i=0;i<15;i++){
    draw(2.25+i*.04);
    assert.deepEqual(target(ray,root),{key:'belt',action:'drop'},`第 ${i} 帧`);
  }
});
test('043 竖屏下夹槽的空位也能选中台面',async()=>{
  const {level,s,root,draw}=await frame(43,{loose:true}),p={item:'',seat:1,...point([1.12,2.2])};
  const rig=viewCamera({clientWidth:390,clientHeight:844});rig.resize();rig.track({level,s,p},1);
  const ray=new Raycaster();ray.setFromCamera({x:338/195-1,y:1-405/422},rig.camera);
  s.line='L_LSS';
  for(let i=0;i<13;i++){
    draw(i*.04);assert.equal(target(ray,root)?.key,'short');
  }
});
test('023 桅杆在卷帆时保持可点，不必等到帆面转回来',async()=>{
  const {level,s,root,draw}=await frame(23,{cork:2}),p={seat:1,item:'',...point([-3.28,-1.38])};
  const rig=viewCamera({clientWidth:1280,clientHeight:800});rig.resize();rig.track({level,s,p},1);
  const ray=new Raycaster();ray.setFromCamera({x:1086/640-1,y:1-462/400},rig.camera);
  for(let i=0;i<25;i++){
    draw(i*.1);assert.equal(target(ray,root)?.key,'canvas',`第 ${i} 帧`);
  }
});
test('050 退回装箱台时可以接住移动中的灯箱重新推上轨道',async()=>{
  const {level,root,s,draw}=await frame(50,{lined:true,lamp:true,sealed:true,pos:1});
  const p={item:'box',seat:0},panel={getBoundingClientRect:()=>({left:906,top:277})};
  const rig=viewCamera({clientWidth:1280,clientHeight:800},panel);
  rig.resize();rig.track({level,s,p},1);
  const ray=new Raycaster(),from=rig.camera.position;
  s.pos=0;
  for(let i=0;i<=18;i++){
    draw(1+i*.08);
    if(i<7)continue;
    const center=new Vector3();
    root.traverseVisible(n=>{if(n.name==='耐雨箱')n.getWorldPosition(center)});
    center.y+=.68;
    ray.set(from,center.sub(from).normalize());
    assert.deepEqual(target(ray,root),{key:'box',action:'push'},`第 ${i} 帧`);
  }
});
test('050 送箱期间转角和檐梯的固定前缘都能接近，箱上操作不串到出发点',async()=>{
  const {level,root,s,draw}=await frame(50,{lined:true,lamp:true,sealed:true,pos:0});
  const p={seat:1,item:'',...point([0,-1.2])},ray=new Raycaster();
  for(const [stage,key] of ['bend','eaves'].entries()){
    Object.assign(s,{pos:stage+1,ramp:stage*2});
    for(let n=0;n<=16;n++){
      draw(stage*2+1+n*.1,'');
      for(const [w,h] of [[1280,800],[390,844],[320,568],[844,390]]){
        const rig=viewCamera({clientWidth:w,clientHeight:h});rig.resize();rig.track({level,p,s},1);
        const v=new Vector3(...fixedApproach[50][key]).project(rig.camera);
        ray.setFromCamera({x:Math.round((v.x+1)*w/2)*2/w-1,y:1-Math.round((1-v.y)*h/2)*2/h},rig.camera);
        assert.equal(target(ray,root)?.key,key,`${key} ${w} 第 ${n} 帧`);
      }
    }
  }
});
test('050 两个方向都只看得到一只灯箱，途中轮子紧挨轨道，檐梯落定后两人同行',async()=>{
  const level=byId(50),{build}=await import('../levels/s050.mjs');
  const {root,update,pose}=build({level}),s={...level.initial(),lined:true,lamp:true,sealed:true};
  const players=[{seat:0,item:'ramp'},{seat:1,item:'eaves'}];
  const visible=()=>{const result=[];root.traverseVisible(n=>{if(n.name==='耐雨箱')result.push(n)});return result};
  const draw=time=>{update({s,time,epoch:1,players,key:s.done?'eaves':'',seat:1});root.updateMatrixWorld(true)};
  draw(0);
  for(const [j,pos] of [1,0,1,2,3].entries()){
    s.pos=pos;s.ramp=j>=3?2:0;s.ladder=pos===3;
    for(let i=0;i<=16;i++){
      draw(2*j+1+i*.1);
      assert.equal(visible().length,1,`第 ${j} 段第 ${i} 帧`);
      if(!i||i>12||pos===3)continue;
      const origin=visible()[0].getWorldPosition(new Vector3());
      const rails=root.getObjectsByProperty('name','双轨').filter(n=>n.visible);
      const ray=new Raycaster(origin.clone().add(new Vector3(0,.08,0)),new Vector3(0,-1,0));
      assert.ok(ray.intersectObjects(rails,true).some(hit=>hit.distance<.24),`第 ${j} 段第 ${i} 帧轮下没有承托`);
    }
  }
  s.done=true;draw(11);draw(13);
  const [a,b]=players.map(p=>pose(s,p));
  assert.ok(a.z>3.3&&b.z>3.3&&b.x-a.x>1&&b.x-a.x<1.8);
  assert.ok(a.y>0&&b.y>0);
  update({s,time:14,epoch:1,players,key:'',seat:1});
  assert.equal(pose(s,{item:'',seat:0}),undefined,'离开檐梯后可以自由走动');
  for(const [epoch,pos,calm] of [[2,0,false],[2,2,true],[3,3,false]]){
    Object.assign(s,{pos,done:false,ladder:pos===3});
    update({s,time:14,epoch,players,key:'',seat:1,calm});root.updateMatrixWorld(true);
    assert.equal(visible().length,1);
    const at=visible()[0].getWorldPosition(new Vector3());
    assert.ok(Math.abs(at.y-[.694,.686,.798,.318][pos])<.001,'回访或减少动画应直接就位');
  }
});
test('028 六道灯门经过船头时分到两舷，浮灯不穿过甲板',async()=>{
  const {s,draw,nodes}=await frame(28,{free:true}),pairs=nodes('一对浮灯');
  assert.equal(pairs.length,6);
  for(let gate=1;gate<=6;gate++){
    s.gate=gate;
    for(let t=0;t<1;t+=.07){
      draw(gate+t);
      for(const pair of pairs){
        const {x,z}=pair.getWorldPosition(new Vector3());
        const half=Math.min(6.82,Math.max(0,(9.36+z)*1.6));
        if(z>-9.6)assert.ok(Math.abs(x)>half+1.55,`门 ${gate}: ${x},${z}`);
      }
    }
  }
});
