import * as T from 'three';
import {surroundings} from '../../lanternBox/view/surroundings.mjs';
import {byId} from '../core/session.mjs';
import {build as windowRoom} from '../levels/s001.mjs';
import {build as library} from '../levels/s004.mjs';
import {build as garden} from '../levels/s012.mjs';
import {build as nursery} from '../levels/s016.mjs';
import {build as seaside} from '../levels/s020.mjs';
import {viewCamera} from './camera.mjs';
import {actor} from './actors.mjs';
import {picker} from './pick.mjs';
import {plates} from '../ui/images.mjs';

const builds={1:windowRoom,4:library,12:garden,16:nursery,20:seaside};
const softLimit=1840000,dprLimit=1.7,shadowSize=1024;
const tones={1:[0xffe5bb,0xbceefe,1.53],4:[0xffca96,0xadcdff,1.34],
  12:[0xeafcec,0x99e3ff,1.58],16:[0xffdfbf,0xffb6ce,1.59],20:[0xfff4cc,0x9ddcfb,1.72]};

function lighting(scene){
  const hemi=new T.HemisphereLight(0xfff7ee,0xffcdb8,1.5);
  const sun=new T.DirectionalLight(0xffebba,2.15),rim=new T.DirectionalLight(0xc0eeff,1.08);
  const fill=new T.DirectionalLight(0xfff6ed,.71);
  sun.position.set(-5,10,4);rim.position.set(2,6,-5);fill.position.set(1,2,7);
  sun.castShadow=true;sun.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:38});
  sun.shadow.normalBias=.024;sun.shadow.bias=-.00029;sun.shadow.camera.updateProjectionMatrix();
  scene.add(hemi,sun,rim,fill);
  return id=>{
    const [warm,cool,power]=tones[id];
    sun.color.setHex(warm);rim.color.setHex(cool);hemi.intensity=power;
  };
}
function texture(src){
  const image=new T.TextureLoader().load(src);image.colorSpace=T.SRGBColorSpace;return image;
}
function scenery(scene,sky){
  const bay=sky.clone(),library=new T.Color(0x262943);
  let sea;
  return (id,aspect)=>{
    if(id===20&&!sea)sea=texture(plates.sea);
    const image=id===20?sea:bay;
    if(!image.image)return;
    const ratio=aspect/(image.image.width/image.image.height);
    image.repeat.set(Math.min(1,ratio),Math.min(1,1/ratio));
    image.offset.set((1-image.repeat.x)*.46,(1-image.repeat.y)*.89);
    scene.background=id===4?library:image;
  };
}
function load(level,sky){
  const view=builds[level.id]({level,sky});
  if(level.id===1||level.id===4)view.shell=surroundings(view.root,level.id===1?'A':'C');
  return view;
}
function locations(scene,rig){
  const cache=new Map(),light=lighting(scene),sky=texture(SKY),skyline=scenery(scene,sky);
  const actors=[actor(scene,0),actor(scene,1)];
  let current=null;
  return (w,seat,dt)=>{
    const id=w.current,p=w.players[seat],level=byId(id),s=w.states[id];
    if(current?.level!==level){
      current?.view.root.removeFromParent();
      if(!cache.has(id))cache.set(id,load(level,sky));
      current={level,view:cache.get(id)};scene.add(current.view.root);light(id);rig.reset();
    }
    const {view}=current;
    const frame={s,id,time:w.elapsed,seat,key:p.item,dt,players:w.players,epoch:w.epoch};
    view.update(frame);view.shell?.(p.item==='screen'||p.item==='cord'||(!p.item&&seat===1));
    for(const draw of actors)draw(view,frame);
    const ctx={level,p,s,root:view.root};
    rig.track(ctx,dt);skyline(id,rig.camera.aspect);
    return ctx;
  };
}
export function stage(canvas,panel){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),rig=viewCamera(canvas,panel),pick=picker(canvas,rig.camera);
  scene.background=new T.Color(0x9ed9de);
  const render=locations(scene,rig),resizeCamera=rig.resize;
  let live;
  rig.resize=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,dprLimit,Math.sqrt(softLimit/(w*h))));
    renderer.setSize(w,h,false);resizeCamera();
  };
  rig.click=(x,y)=>pick(x,y,live);rig.resize();
  const draw=(w,seat,dt)=>{live=render(w,seat,dt);renderer.render(scene,rig.camera)};
  return {rig,draw};
}
