import * as T from 'three';
import {character} from './cast.js';
import {group,torus,flat,discard,blob,box} from './mesh.js';
import {book,ghost,apart,tile,side,last} from './campaign.mjs';
import {decks,lights} from './sets.js';
import {harbor,river} from './port.js';
import {signals} from './signals.js';
import {clamp,objective} from './game.mjs';

const vec=()=>new T.Vector3(),wisp=new T.MeshStandardMaterial({color:0x68d7ee,emissive:0x1c5477,transparent:true,opacity:.64,depthWrite:true});
const shadowPaint=new T.MeshBasicMaterial({color:0x35172e,transparent:true,opacity:.23,depthWrite:false});
function player(i){
  const cat=character(i),parts=[],rig=new T.Group();rig.add(cat.root);
  cat.root.traverse(m=>{if(m.isMesh)parts.push([m,m.material])});
  const halo=torus(rig,lights[i],[[0,.08,0],.67,.043,flat]);
  const shade=blob(rig,shadowPaint,[[0,.04,0],[.76,.039,.52]]);
  const sound=torus(rig,lights[i],[[0,1,0],.51,.063,flat]);
  const wing=group(cat.root,'Wind');
  const landing=torus(rig,lights[i],[[0,0,0],1,.035,flat]);
  for(const d of [-1,1])box(wing,lights[i],[[.86*d,.9,-.13],[1.34,.09,.43],.04,[0,0,d*.33]]);
  let spirit=false;
  return {rig,draw(s,me,t){
    const p=s.cats[i],b=s.boat,dim=ghost(s)&&i!==me;
    if(dim!==spirit){parts.forEach(([m,mat])=>m.material=dim?wisp:mat);spirit=dim}
    rig.visible=!apart(s)||i===me||s.won;
    if(!rig.visible)return;
    const a=tile(s,i,p.pad),next=p.pad<last(s)?tile(s,i,p.pad+1):null;
    if(b)cat.root.position.set(b.x+side(i)*.74*Math.cos(b.angle),.79+.048*Math.sin(t*3),-b.d+side(i)*.74*Math.sin(b.angle));
    else cat.root.position.set(p.x,p.y,p.z);
    cat.root.rotation.y=b?Math.PI-b.angle:s.won?-side(i)*.49:p.angle;
    cat.pose(t,pose(s,i),b?(s.t-b.last[i])*.121:p.step);
    wing.visible=!!p.gliding;
    const spot=next&&Math.abs(p.z-next.z)<next.d/2&&Math.abs(p.x-next.x)<next.w/2?next:a;
    const above=Math.abs(p.z-spot.z)<=spot.d*.5&&Math.abs(p.x-spot.x)<=spot.w*.5;
    shade.visible=!b&&above&&p.y>=spot.y-.1;shade.position.set(p.x,spot.y+.045,p.z);
    halo.visible=me===i&&!b;halo.position.set(p.x,p.y+.12,p.z);
    landing.visible=!b&&p.on&&p.pop>0;landing.position.set(p.x,p.y+.087,p.z);
    if(landing.visible)landing.scale.setScalar(1.19-6.9*p.pop);
    sound.visible=s.ring[i]>65;sound.position.set(p.x,p.y+.69,p.z);sound.scale.setScalar(1+(190-s.ring[i])*.012);
  }};
}
function pose(s,i){
  const p=s.cats[i];
  if(s.boat)return 'Paddle';
  if(s.won)return 'Reunion';
  if(p.burst)return 'Dash';
  if(!p.on)return 'Jump';
  if(Math.hypot(p.dx,p.dz)>.25)return 'Run';
  if(s.ring[i]>52)return 'Knock';
  return s.gate.carry&&!s.gate.fixed?'Carry':'Idle';
}
function setup(l,i){
  const scene=new T.Scene(),hemi=new T.HemisphereLight(0xfff2e9,0xd2b9ff,1.03);
  const sun=new T.DirectionalLight(l.ch===1?0xfff6e0:0xffdfb2,2.02);sun.position.set(-4,8,5);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.024;sun.shadow.bias=-.00032;
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:49});sun.shadow.camera.updateProjectionMatrix();scene.add(sun.target);
  const fill=new T.DirectionalLight(0x9ee4ff,1.53);fill.position.set(3,4,-5);
  scene.add(hemi,sun,fill);
  const port=harbor(scene,l,i),floor=l.index===13?river(scene):decks(scene,l),puzzle=signals(scene);
  scene.traverse(m=>{if(m.isMesh&&m.parent?.name==='Harbor')m.castShadow=false});
  return {scene,port,floor,puzzle,l,sun};
}
function follow(s,i,orbit){
  const p=s.cats[i],b=s.boat,at=tile(s,i,p.pad),f=s.gate.fixed;
  const {yaw,focus,init,dt}=orbit;
  const ahead=b?3.7:s.won?0:f?2.48:1.36;
  const x=b?b.x:p.x+(at.x-p.x)*(at.big&&!f?.37:.05);
  const y=b?.85:Math.max(at.y,p.y*.5+at.y*.5)+.7;
  const z=b?-b.d:p.z;
  const goal=new T.Vector3(x-Math.sin(yaw)*ahead,y,z-Math.cos(yaw)*ahead);
  if(!init||goal.distanceToSquared(focus)>300)focus.copy(goal);
  else focus.lerp(goal,1-Math.exp(-dt*8.6));
  orbit.init=true;
}
function lens(s,me,{camera,orbit,port}){
  follow(s,me,orbit);
  const {yaw,pitch,focus,zoom}=orbit,aspect=camera.aspect;
  const narrow=clamp((1.2-aspect)*1.35,0,1);
  const a=clamp(pitch+narrow*.184,.25,1.28);
  const r=(s.won?6.3:s.boat?10.68:10.82+narrow*2.23)*zoom,h=r*Math.cos(a);
  camera.position.set(Math.sin(yaw)*h,Math.sin(a)*r,Math.cos(yaw)*h).add(focus);
  camera.lookAt(focus);camera.updateMatrixWorld();port.dome.position.copy(camera.position);
}
function reset(orbit){Object.assign(orbit,{yaw:0,pitch:.51,zoom:1.09,init:false})}
export function world(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const camera=new T.PerspectiveCamera(48,1,.12,113),orbit={focus:vec()},actors=[player(0),player(1)];
  let set,key='';reset(orbit);
  function resize(w,h){
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65,Math.sqrt(2500000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=48+clamp((1.22-camera.aspect)*23,0,22);camera.updateProjectionMatrix();
  }
  function release(){
    if(!set)return;
    actors.forEach(c=>c.rig.removeFromParent());
    discard(set.scene);set.port.texture?.dispose();set.sun.shadow.dispose();set.port.dome.material.dispose();set=null;key='';
  }
  function draw(s,me,dt){
    const id=s.level+'-'+(apart(s)?me:'');
    if(id!==key){release();set=setup(book(s.level),me);key=id;reset(orbit);actors.forEach(c=>set.scene.add(c.rig))}
    const {scene,port,floor,puzzle}=set,t=s.t/120;
    const job=objective(s,me);orbit.dt=dt;
    port.draw(s,me,t);floor(s,me,t);puzzle(s,me,{target:job.target,t});actors.forEach(c=>c.draw(s,me,t));
    lens(s,me,{camera,orbit,port});port.background(camera,orbit);
    set.sun.position.copy(orbit.focus).add(new T.Vector3(-8,14,6));set.sun.target.position.copy(orbit.focus);
    renderer.render(scene,camera);
    return job;
  }
  function project(p){const a=new T.Vector3(p.x,p.y,p.z).project(camera);return [(a.x+1)/2,(1-a.y)/2,a.z]}
  return {resize,draw,release,project,renderer,orbit,center:()=>reset(orbit),
    turn(x,y){orbit.yaw-=x*.007;orbit.pitch=clamp(orbit.pitch+y*.006,.26,1.1)},
    zoom(by){orbit.zoom=clamp(orbit.zoom*by,.69,1.54)}};
}
