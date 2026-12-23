import * as T from 'three';
import {character} from '../cast/index.js';
import {portraitLights} from '../cast/light.js';
import {clamp} from '../../physics.mjs';
import {discard} from '../../lantern3d/mesh.js';
import {seats,side} from '../core/book.mjs';

const faceStop=80,lerp=T.MathUtils.lerp;
const create=(scene,lights,i)=>{
  const actor=character(i);actor.shadow=lights.ground(0,i);scene.add(actor.root);return actor;
};
function lenses(view,pair,motion){
  const {w,h,top,bottom}=view,space=Math.max(64,h-top-bottom);
  const jump=motion==='Jump',reach=jump?2.976:2.556;
  const full=Math.min(space/reach,w/(pair?3.924:2.226));
  const face=Math.min(space/1.112,w/(pair?2.678:1.179));
  return {full,face,mid:(h+top-bottom)*.5};
}
function frame(camera,view,state){
  const {level,pair,motion,pan,pitch,lift}=state,{w,h}=view;
  const {full,face,mid}=lenses(view,pair,motion),fraction=clamp(level/faceStop,0,1);
  const span=level<0?full*Math.exp(level*.01):lerp(full,face,fraction);
  const pixels=span*Math.exp(Math.max(0,level-faceStop)/47);
  const low=motion==='Jump'?1.394:1.19;
  const clearance=Math.max(0,(h-view.top-view.bottom)/pixels-1.15);
  const headroom=clamp(clearance*.379,0,.57);
  const high=(motion==='Dash'?1.73:1.896)+lift-headroom;
  const y=lerp(low,high,fraction)+pan.y,focus=new T.Vector3(pan.x,y,0);
  // Asymmetric frustum keeps the face centred between the actual toolbars.
  camera.left=-w/(2*pixels);camera.right=-camera.left;
  camera.top=mid/pixels;camera.bottom=(mid-h)/pixels;
  camera.position.set(0,8*Math.sin(pitch),8*Math.cos(pitch)).add(focus);
  camera.lookAt(focus);camera.updateProjectionMatrix();return pixels;
}
function arrange(actor,i,state){
  const {time,motion,pair,yaw,level,lift,pitch}=state,{root,shadow}=actor;
  const fraction=clamp(level/faceStop,0,1),isWide=motion==='Jump';
  const align=(i?-.079:.121)*Math.cos(yaw)+.149*Math.sin(yaw);
  const spacing=lerp(isWide?.938:.786,.677,fraction);
  const x=pair?side(i)*spacing+.135*Math.sin(yaw)*(1-fraction):align*(1-fraction);
  actor.pose(time,motion,time*(motion==='Paddle'?2*Math.PI:11));
  root.position.set(x,lift+(motion==='Paddle'?.22:0),0);root.rotation.y=yaw;
  shadow.position.x=x;shadow.rotation.y=yaw;
  shadow.scale.y=1+3.45*Math.max(0,Math.sin(pitch));shadow.visible=pitch>-.125;
}
export function portraitStage(renderer,wire){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
  const models=[],lights=portraitLights(scene),pan=new T.Vector2();
  let view={w:1,h:1,top:0,bottom:0},pixels=1,pair=true;
  function show(mode){
    pair=mode==='pair';pan.set(0,0);
    for(const i of seats){
      const show=pair||mode===String(i);
      if(show&&!models[i])models[i]=create(scene,lights,i);
      if(models[i])models[i].root.visible=models[i].shadow.visible=show;
    }
  }
  function draw(orbit,state,time){
    const {motion}=state,lift=motion==='Jump'?.382*Math.abs(Math.sin(time*3)):0;
    const settings={...orbit,motion,time,pair,pan,lift};
    for(const [i,a] of models.entries())if(a?.root.visible)arrange(a,i,settings);
    pixels=frame(camera,view,settings);scene.overrideMaterial=state.wire?wire:null;
    lights.enable(true,state.wire);renderer.render(scene,camera);
  }
  function move(dx,dy){
    pan.x=clamp(pan.x-dx/pixels,-1.1,1.1);pan.y=clamp(pan.y+dy/pixels,-1.866,1.1);
  }
  function release(){models.forEach(a=>a.dispose());lights.release();discard(scene)}
  return {draw,show,release,move,faceStop,resize:bounds=>view=bounds,reset:()=>pan.set(0,0)};
}
