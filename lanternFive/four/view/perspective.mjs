import {MathUtils,Vector3} from 'three';
import {siteAt} from '../../core/motion.mjs';
import {overview} from '../../view/camera.mjs';
import {el,icon} from '../../../lanternBox/ui/ink.mjs';
import {aim,vantage,look,frameActors} from './eyes.mjs';
import {sight} from './evidence.mjs';
import {atMailbox} from './mailbox.mjs';
import {pose as atticPose} from '../levels/s001.mjs';

const yAxis=new Vector3(0,1,0),desktopFov=69,mobileFov=86,lensNear=.022;
const pitchOffset=.062,minZoom=.51,maxZoom=1.21,stepTime=.37;
const landing='mailbox',landingTime=.683;
const shoulderTurn=.34;
function state(){return {eye:look(),orbit:look(),detail:look(),station:'',last:null}}
function focusMode(fold){
  const b=el('clearLens');
  if(!b||el('game').classList.contains('clearLens')===fold)return;
  el('game').classList.toggle('clearLens',fold);
  b.title=fold?'展开物件面板':'收起物件面板';b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-expanded',String(!fold));b.innerHTML=icon(fold?'folder-open':'expand');
}
function label(active){
  const button=el('perspective');
  button.title=active?'切换到第三人称':'切换到第一人称';
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(active));
  button.innerHTML=icon(active?'orbit':'eye');
  const hand=el('interact');
  hand.title=active?'调查准心所指的人或物':'触碰身边物件';hand.setAttribute('aria-label',hand.title);
  el('game').classList.toggle('firstPerson',active);
  for(const field of el('arrival').querySelectorAll('[data-view]')){
    field.setAttribute('aria-pressed',String((field.dataset.view==='eye')===active));
  }
}
function optics(cam,fov,near){
  if(cam.fov===fov&&cam.near===near)return;
  cam.fov=fov;cam.near=near;cam.updateProjectionMatrix();
}
function perch({level,p,s}){
  if(atMailbox({level,p,s})&&level.sites.find(site=>site.key===p.item)?.operator===p.seat)return landing;
  if(s.done)return 0;
  if(level.id===1&&p.item==='steps'&&!p.seat)return s.climb;
  if(level.id===12&&p.item==='path'&&!p.seat)return s.crossed;
  if(level.id===15&&p.item==='coat'&&p.seat)return Number(s.hung);
  return 0;
}
function standingPoint(ctx){
  const {p,s,level}=ctx;
  // 踏板有确定的落脚点。模型还在缓动时也从该点取景，避免高度阈值改变横向位置。
  if(level.id===1&&p.item==='steps'&&!p.seat)return atticPose(s,p)||p;
  return ctx.models[p.seat].parent.position;
}
function climb(ctx,view,at){
  const {p,time}=ctx,{eye}=view,height=perch(ctx);
  if(height!==view.height){
    view.height=height;
    view.step=height&&p.item===view.last?{start:time,yaw:eye.yaw,pitch:eye.pitch,from:view.lastAt}:null;
  }
  if(!view.step)return;
  const {start,yaw,pitch,from,manual}=view.step;
  const duration=height===landing?landingTime:stepTime;
  const t=ctx.calm?1:MathUtils.smoothstep(time-start,0,duration);
  if(!manual){
    const goal=aim(at,sight(ctx)),angle=goal.yaw-yaw;
    eye.yaw=yaw+t*Math.atan2(Math.sin(angle),Math.cos(angle));
    eye.pitch=MathUtils.lerp(pitch,goal.pitch,t);
  }
  if(from&&(height===landing||ctx.level.id===1))at.lerp(from,1-t);
  if(t===1)view.step=null;
}
function first(cam,ctx,view){
  const {eye}=view,{p,level}=ctx,site=siteAt(level,p.item,ctx.s);
  const at=vantage(p,standingPoint(ctx),ctx);
  climb(ctx,view,at);
  view.lastAt=at;
  if(view.last!==p.item){
    if(site)Object.assign(eye,aim(at,sight(ctx)));
    else if(view.last===null){
      eye.yaw=level.id===4&&p.seat===1?Math.PI:Math.atan2(p.x,Math.max(4,p.z+4.2));
      eye.pitch=pitchOffset;
    }
    view.last=p.item;eye.zoom=1;
  }
  if(cam.view?.enabled&&(!p.item||el('game').classList.contains('clearLens')))cam.clearViewOffset();
  cam.position.copy(at);cam.rotation.set(-eye.pitch,eye.yaw,0,'YXZ');
  if(cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix()}
  const fov=cam.aspect<.92?mobileFov:desktopFov;
  const angle=level.frameAngle?.(p.item,cam.aspect,fov)??fov;
  optics(cam,angle*eye.zoom,lensNear);
  cam.updateMatrixWorld();
  return eye.yaw;
}
function revolve(cam,ctx,angle){
  if(!angle)return;
  const site=siteAt(ctx.level,ctx.p.item,ctx.s);
  const focus=site?new Vector3(...site.focus):overview(ctx,{w:cam.aspect,h:1}).focus;
  cam.position.sub(focus).applyAxisAngle(yAxis,angle).add(focus);
  cam.rotateOnWorldAxis(yAxis,angle);cam.updateMatrixWorld();
  if(site)return;
  const arm=cam.position.clone().sub(focus),radius=arm.length();
  const lift=1-MathUtils.smoothstep(arm.z/radius,-.68,.29);
  const pitch=Math.asin(arm.y/radius),higher=Math.min(pitch+.477*lift,1.23);
  arm.y=0;arm.setLength(radius*Math.cos(higher));arm.y=radius*Math.sin(higher);
  cam.position.copy(arm).add(focus);cam.lookAt(focus);cam.updateMatrixWorld();
}
export function immersion(rig){
  const {track,reset,drag,zoom,camera}=rig,{fov,near}=camera;
  const originalYaw=Object.getOwnPropertyDescriptor(rig,'yaw').get;
  let views=[state(),state()],active=location.hash==='#eyes',yaw=0,view=views[0],pair=false;
  let quiet=true;
  Object.defineProperty(rig,'yaw',{get:()=>yaw});
  rig.fold=()=>{quiet=!quiet;focusMode(active&&quiet&&!!view.station)};
  rig.toggle=(next=!active)=>{active=next;focusMode(false);label(active);return active};
  rig.reset=()=>{views=[state(),state()];view=views[0];focusMode(false);reset()};
  rig.recenter=seat=>{
    const local=views[seat];
    // 两人分头看线索时，手动回正只属于当前视角。换房才重置全部视角。
    if(active&&!pair){local.eye.reset();local.last=null;local.step=null;return}
    local.orbit.reset();local.detail.reset();reset();
  };
  rig.drag=(dx,dy)=>{
    if(pair)return drag(dx,dy);
    if(active){
      // 只让出朝向，脚下的位移继续到落点。
      if(view.step)view.step.manual=true;
      return view.eye.drag(dx,dy);
    }
    (view.station?view.detail:view.orbit).drag(dx,0);drag(0,dy);
  };
  rig.zoom=factor=>{
    if(!active||pair)return zoom(factor);
    view.eye.zoom=MathUtils.clamp(view.eye.zoom*factor,minZoom,maxZoom);
  };
  rig.track=(ctx,dt)=>{
    if(el('game').classList.contains('firstPerson')!==active)label(active);
    pair=ctx.pair?.phase==='active'||!!ctx.arrangement;
    const firstPerson=active&&!pair;
    focusMode(firstPerson&&quiet&&!!ctx.p.item);
    view=views[ctx.p.seat];ctx.firstPerson=firstPerson;
    if(view.station!==ctx.p.item){view.station=ctx.p.item;view.detail.reset()}
    if(!firstPerson)optics(camera,fov,near);
    if(!firstPerson||(!quiet&&ctx.p.item))track(ctx,dt);
    if(firstPerson)yaw=first(camera,ctx,view);
    frameActors(ctx,camera.position);
    if(firstPerson)return;
    const follow=ctx.level.story.field&&view.station&&!ctx.s.done&&!pair;
    const offset=follow&&view.station!=='map'?(ctx.p.seat?-shoulderTurn:shoulderTurn):0;
    const angle=pair?0:(view.station?view.detail:view.orbit).yaw+offset;
    revolve(camera,ctx,angle);yaw=originalYaw()+angle;
  };
}
