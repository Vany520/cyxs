import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {grip} from '../view/grip.mjs';
import {build} from '../levels/s001.mjs';
import {byId} from '../core/session.mjs';
import * as theatre from '../view/theatre.mjs';

function lights(room){
  const out=[];
  room.traverseVisible(n=>{if(n.isPointLight)out.push(n)});
  return out;
}
test('把背灯放上三个灯窝或拿下时，灯位正确，光源数量不变',()=>{
  const {root,update}=build({}),s=byId(1).initial(),lamp=root.getObjectByName('背灯');
  for(const name of [false,'far','middle','near',false]){
    s.lamp=name;update({s,dt:.02,time:1,calm:true});root.updateMatrixWorld(true);
    const points=lights(root);assert.equal(points.length,3);
    const desk=points.find(p=>p.distance===4);
    assert.equal(desk.intensity,name?4.8:0);assert.equal(lamp.visible,!!name);
    if(!name)continue;
    const target=lamp.localToWorld(new T.Vector3(0,.54,.27));
    assert.ok(desk.getWorldPosition(new T.Vector3()).distanceTo(target)<1e-6);
  }
});
test('换手、合印和返回第三人称时只保留一个光源，手灯收起后不发光',()=>{
  const camera=new T.PerspectiveCamera(69,1.6,.022,140);camera.updateMatrixWorld();
  const canvas={clientWidth:1280,clientHeight:800,classList:{contains:()=>false}};
  const rig={camera},panel={hidden:true,getBoundingClientRect:()=>({})};
  const scene=new T.Scene(),root=new T.Group();scene.add(root);
  const show=grip(rig,canvas,panel),level=byId(1),s=level.initial();
  const ctx={root,level,s,p:{seat:0},time:1,firstPerson:false};
  const measure=(active,lit)=>{
    show(ctx);const points=lights(scene);assert.equal(points.length,1);
    assert.equal(points[0].intensity>0,lit);
    assert.equal(scene.children.filter(n=>n.name==='掌心提灯'&&n.visible).length,Number(active));
    return points[0];
  };
  const bulb=measure(false,false);ctx.firstPerson=true;measure(true,false);
  rig.handheld();measure(true,true);ctx.p.seat=1;
  assert.equal(measure(true,true),bulb);ctx.pressing=true;measure(false,false);
  ctx.pressing=false;measure(true,true);ctx.firstPerson=false;measure(false,false);
});
test('只在房间初次可绘时准备材质，完整天球内不再绘制底图，超出远平面则保留',()=>{
  const scene=new T.Scene(),root=new T.Group(),cam=new T.PerspectiveCamera(69,1.6,.022,140);
  const dome=new T.Mesh(new T.SphereGeometry(83),new T.MeshBasicMaterial({side:T.BackSide}));
  const surround=new T.Group();surround.name='环景';
  dome.name='天际';surround.add(dome);root.add(surround);scene.add(root);
  let times=0,draws=0;scene.onBeforeRender=()=>{draws++};
  const renderer={compile(s,c){assert.equal(s,scene);assert.equal(c,cam);times++}};
  const draw=()=>{scene.background=new T.Texture();scene.onBeforeRender(renderer,scene,cam)};
  theatre.prepareRoom(root);draw();assert.equal(scene.background,null);
  draw();assert.equal(times,1);assert.equal(draws,2);
  cam.position.z=70;draw();assert.ok(scene.background?.isTexture);
  scene.remove(root);const other=new T.Group();scene.add(other);
  theatre.prepareRoom(other);draw();draw();assert.equal(times,2);assert.equal(draws,5);
  assert.ok(scene.background?.isTexture);
});
