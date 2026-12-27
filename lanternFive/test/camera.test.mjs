import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,BoxGeometry,Mesh,MeshBasicMaterial,PerspectiveCamera,Raycaster,Vector3} from 'three';
import {target,interact} from '../view/pick.mjs';
import {compose,viewCamera} from '../view/camera.mjs';
import {byId} from '../core/session.mjs';

test('不可见的实物不遮挡；有墙则不隔墙取物；动作来自最近可见部件',()=>{
  const root=new Group(),desk=new Group();root.add(desk);desk.userData.site='lamp';
  const box=()=>new Mesh(new BoxGeometry(),new MeshBasicMaterial());
  const knob=box(),wall=box();knob.userData.action='middle';desk.add(knob);
  wall.position.z=2;root.add(wall);root.updateMatrixWorld();
  const ray=new Raycaster(new Vector3(0,0,4),new Vector3(0,0,-1));
  assert.equal(target(ray,root),null);wall.visible=false;
  assert.deepEqual(target(ray,root),{key:'lamp',action:'middle'});
  desk.visible=false;assert.equal(target(ray,root),null);
});

test('第一次只靠近；近看才可直接操作；书柜背面与正面分工',()=>{
  const level=byId(4),s=level.initial(),p={seat:0,item:''};
  const ctx={level,s,p};
  const part={key:'sketch',action:'light'};
  assert.deepEqual(interact(ctx,part),{type:'go',key:'sketch'});
  p.item='sketch';assert.deepEqual(interact(ctx,part),{type:'act',...part});
  p.seat=1;p.item='';assert.deepEqual(interact(ctx,part),{type:'go',key:'screen'});
  p.item='screen';assert.equal(interact(ctx,part),null);
});

test('近看时点击另一件看得见的实物只走过去，不隔空操作；吊篮锁定时不传送',()=>{
  const room=byId(1),p={seat:0,item:'lamp'};
  assert.deepEqual(interact({level:room,s:room.initial(),p},{key:'steps',action:'receive'}),{type:'go',key:'steps'});
  const tower=byId(20),s={...tower.initial(),aboard:true};
  p.item='basket';assert.equal(interact({level:tower,s,p},{key:'kite',action:'unwind'}),null);
});

test('不同屏幕的主体落在栏外视觉中心，离开后恢复全屏',()=>{
  const cam=new PerspectiveCamera(40,1,.1,150);cam.position.z=5;
  cam.updateMatrixWorld();
  for(const [w,h,b] of [[1280,800,{left:923,top:201}],[390,844,{left:10,top:532}],[844,390,{left:516,top:25}]]){
    const bounds=compose(cam,{w,h},b),center=new Vector3().project(cam);
    const x=(1+center.x)*w/2,y=(1-center.y)*h/2;
    assert.ok(x<b.left||y<b.top);assert.ok(Math.abs(x-bounds.width/2)<.01);
    assert.ok(Math.abs(y-(bounds.height/2+bounds.top))<.01);
    compose(cam,{w,h},null);assert.equal(cam.view.enabled,false);
  }
});

test('020 最后摇绞盘可以同时看到花冠和吊篮，未操作的自由镜头不强制转向',()=>{
  const level=byId(20),s=level.initial();
  const p={seat:1,item:'winch',x:4.98,z:-.35};
  const rig=viewCamera({clientWidth:1280,clientHeight:800},{getBoundingClientRect:()=>({left:904,top:172})});
  rig.resize();rig.track({level,s,p},1);s.done=true;rig.track({level,s,p},2);
  for(const y of [1.15,5.3]){
    const point=new Vector3(1.13,y,-2).project(rig.camera);
    assert.ok(point.x>-.95&&point.x<.4&&Math.abs(point.y)<.9);
  }
  p.item='';s.done=false;rig.track({level,s,p},1);
  const before=rig.camera.position.clone();s.done=true;rig.track({level,s,p},2);
  assert.ok(rig.camera.position.distanceTo(before)<.01);
});

test('020 竖屏入场时风车外沿和绞盘都在左右边界内',()=>{
  const level=byId(20),s=level.initial();
  for(const [w,h] of [[390,844],[320,568]])for(const [seat,[x,z]] of level.spawn.entries()){
    const rig=viewCamera({clientWidth:w,clientHeight:h},null);
    rig.resize();rig.track({level,s,p:{seat,item:'',x,z}},1);
    for(const edge of [-5.88,5.54]){
      const aim=new Vector3(edge,2,-2).project(rig.camera);
      assert.ok(Math.abs(aim.x)<.99,`${w}x${h} ${edge} => ${aim.x}`);
    }
  }
});
