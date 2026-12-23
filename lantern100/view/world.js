import {T,combine} from './craft.js';
import {discard} from '../../lantern3d/mesh.js';
import {vignette,waterway} from './vistas.js';
import {direction} from './direction.js';
import {clamp} from '../../physics.mjs';
import {actor} from './actor.js';
import {atelier} from './atelier.js';
import {floors} from './decks.js';
import {roads} from './routes.js';
import {machinery} from './machines.js';
import {attic,garden,shore} from './places.js';
import {fair,rooftops} from './fair.js';
import {recital} from './recital.js';
import {postal} from './post.js';
import {railway} from './train.js';
import {starSea,harbor} from './return.js';
import {level,seats} from '../core/book.mjs';
import {mix} from '../core/motion.mjs';

const backgrounds=['bay','12','sea','13','bay','11','14','14','15','11'];
const clear=[0x91c5de,0x93d6cf,0x49c5dc,0xf5ac9c,0x87d6e7,0xeaa5a9,0x586ca9,0x273e78,0x173374,0x866590];
const chapters=[attic,garden,shore,fair,rooftops,recital,postal,railway,starSea,harbor];
const look=new T.Vector3(),sunOffset=new T.Vector3(-8,13,5);
export function stage(root,l){
  if(l.event==='boat'){const sail=waterway(root);combine(root);return sail}
  const ground=floors(root,l),show=vignette(root,l);
  const place=chapters[l.ch](root,l),road=roads(root,l),signal=machinery(root,l);
  combine(root);
  return (s,me)=>{ground(s);show(s);place(s,me);road(s);signal(s,me)};
}
function lighting(scene,l){
  const night=l.ch>=6;
  const hemi=new T.HemisphereLight(night?0xbadaff:0xfff9ed,night?0xc5a5ef:0xf4c8d6,night?1.51:1.66);
  const key=new T.DirectionalLight(night?0xffdfa9:0xffedc8,night?1.96:2.21);
  const rim=new T.DirectionalLight(0xa2ebff,night?2.16:1.62);rim.position.set(3,6,-5);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.029;key.shadow.bias=-.00025;
  Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,far:42});key.shadow.camera.updateProjectionMatrix();
  scene.add(key.target,hemi,key,rim);return key;
}
function backdrop(scene,l,{src,retry}){
  let disposed=false,aspect=16/9,texture;
  scene.background=new T.Color(clear[l.ch]);
  scene.fog=new T.Fog(clear[l.ch],21,65);
  function load(){
    if(disposed)return;
    texture?.dispose();
    texture=new T.TextureLoader().load(src(direction(l).sky||backgrounds[l.ch]),loaded=>{
      if(disposed)return;
      loaded.colorSpace=T.SRGBColorSpace;aspect=loaded.image.width/loaded.image.height;
      scene.background=loaded;retry?.(null);
    },undefined,()=>{if(!disposed)retry?.(load)});
  }
  load();
  return {
    draw(camera,orbit){
      const ratio=camera.aspect/aspect;
      texture.repeat.set(Math.min(1,ratio)*.965,Math.min(1,1/ratio)*.965);
      texture.offset.set((1-texture.repeat.x)*(.5+.35*Math.sin(orbit.yaw)),(1-texture.repeat.y)*.76);
    },release(){disposed=true;texture.dispose();retry?.(null)}
  };
}
function reset(o){Object.assign(o,{yaw:o.start?.yaw??0,pitch:o.start?.pitch??.563,zoom:1,init:false})}
function focusOn(s,me,aspect){
  const a=s.cats[me],b=s.cats[1-me],l=level(s.id),at=l.nodes[a.pad][me];
  if(s.boat)return look.set(s.boat.x,1.01,-s.boat.d-2.68);
  const narrow=aspect<.85,full=s.finishAt!=null;
  const share=full||s.flight?.name==='spin'?.5:narrow?.28:.415;
  const x=mix(a.x,b.x,share),z=mix(a.z,b.z,share),height=mix(at.y,a.y,.26);
  const ahead=full?0:Math.max(.15,1.74-Math.abs(a.z-b.z)*.311);
  const arc=s.flight?.name==='toss'?Math.abs(b.y-a.y)*(me?.114:.396):0;
  return look.set(x,height+arc+(full?1.11:narrow?.56:1.033),z-ahead);
}
function lens(s,me,{camera,orbit,dt}){
  const {yaw,pitch,focus,zoom}=orbit,aspect=camera.aspect;
  const dest=focusOn(s,me,aspect);
  if(!orbit.init||focus.distanceTo(dest)>19)focus.copy(dest);
  else focus.lerp(dest,1-Math.exp(-dt*7.68));
  const narrow=clamp((1.27-aspect)*1.3,0,1);
  const pitchNow=clamp(pitch+narrow*.125-(s.boat?.099:0),.29,1.31);
  const spread=Math.abs(s.cats[0].z-s.cats[1].z);
  const ending=level(s.id).event==='farewell'?12.82:8.33;
  const target=(s.finishAt!=null?ending:s.boat?14.26:s.flight?15.62:13.41+spread*.235)+narrow*2.1;
  orbit.distance=orbit.init?mix(orbit.distance,target,1-Math.exp(-dt*4.1)):target;
  const r=orbit.distance*zoom,dx=r*Math.cos(pitchNow);
  camera.position.set(dx*Math.sin(yaw),r*Math.sin(pitchNow),dx*Math.cos(yaw)).add(focus);
  camera.lookAt(focus);camera.updateMatrixWorld();orbit.init=true;
}
function rig(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const camera=new T.PerspectiveCamera(43,1,.1,134),orbit={focus:new T.Vector3()};reset(orbit);
  function resize(w,h){
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.72,Math.sqrt(2300000/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=43+clamp((1.33-camera.aspect)*31,0,32);camera.updateProjectionMatrix();
  }
  return {renderer,camera,orbit,resize,center:()=>reset(orbit),
    turn(dx,dy){orbit.yaw-=dx*.0069;orbit.pitch=clamp(orbit.pitch+dy*.0051,.321,1.135)},
    zoom(k){orbit.zoom=clamp(orbit.zoom*k,.648,1.653)}};
}
export function world(canvas,src,retry){
  const cameraRig=rig(canvas),{renderer,camera,orbit}=cameraRig;
  let set=null,cast=null;
  function release(){
    if(!set)return;
    cast.forEach(a=>a.rig.removeFromParent());discard(set.scene);set.bg.release();set.light.shadow.dispose();
    set=null;delete canvas.dataset.frame;
  }
  function setup(l){
    release();orbit.start=direction(l);reset(orbit);
    const scene=new T.Scene(),light=lighting(scene,l),bg=backdrop(scene,l,{src,retry}),draw=stage(scene,l);
    cast??=seats.map(actor);cast.forEach(a=>scene.add(a.rig));set={scene,bg,light,draw,l};
  }
  function draw(s,me,dt){
    if(set?.l.id!==s.id)setup(level(s.id));
    set.draw(s,me);cast.forEach(a=>a.update(s,me,dt));lens(s,me,{camera,orbit,dt});set.bg.draw(camera,orbit);
    set.light.position.copy(orbit.focus).add(sunOffset);set.light.target.position.copy(orbit.focus);
    renderer.render(set.scene,camera);
    if(canvas.dataset.frame!==s.id)canvas.dataset.frame=s.id;
  }
  function project(p){
    const pt=new T.Vector3(p.x,p.y,p.z).project(camera);return [(pt.x+1)/2,(1-pt.y)/2,pt.z];
  }
  return {...cameraRig,draw,release,project,studio:()=>atelier(renderer,stage)};
}
