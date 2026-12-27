import * as T from 'three';
import {discard} from '../../lantern3d/mesh.js';
import {surroundings} from '../../lanternBox/view/surroundings.mjs';
import {loft} from '../levels/loft.mjs';
import {postRoad} from '../levels/post-road.mjs';
import {byId} from '../core/session.mjs';
import {build as windowRoom} from '../levels/s001.mjs';
import {build as hearth} from '../levels/s002.mjs';
import {build as rooftop} from '../levels/s003.mjs';
import {build as library} from '../levels/s004.mjs';
import {build as cellar} from '../levels/s005.mjs';
import {build as typecase} from '../levels/s006.mjs';
import {build as belfry} from '../levels/s007.mjs';
import {build as foundry} from '../levels/s008.mjs';
import {build as observatory} from '../levels/s009.mjs';
import {build as windowNight} from '../levels/s010.mjs';
import {build as gate} from '../levels/s011.mjs';
import {build as garden} from '../levels/s012.mjs';
import {build as harbor} from '../levels/s013.mjs';
import {build as blossoms} from '../levels/s014.mjs';
import {build as balcony} from '../levels/s015.mjs';
import {build as nursery} from '../levels/s016.mjs';
import {build as glasshouse} from '../levels/s017.mjs';
import {build as windmill} from '../levels/s018.mjs';
import {build as reed} from '../levels/s019.mjs';
import {build as seaside} from '../levels/s020.mjs';
import {build as tide} from '../levels/s021.mjs';
import {build as shore} from '../levels/s022.mjs';
import {build as winds} from '../levels/s023.mjs';
import {build as sandbox} from '../levels/s024.mjs';
import {build as castle} from '../levels/s025.mjs';
import {build as awning} from '../levels/s026.mjs';
import {build as mooring} from '../levels/s027.mjs';
import {build as crossing} from '../levels/s028.mjs';
import {build as cave} from '../levels/s029.mjs';
import {build as dock} from '../levels/s030.mjs';
import {build as booth} from '../levels/s031.mjs';
import {build as carousel} from '../levels/s032.mjs';
import {build as sugar} from '../levels/s033.mjs';
import {build as bubble} from '../levels/s034.mjs';
import {build as wings} from '../levels/s035.mjs';
import {build as mail} from '../levels/s036.mjs';
import {build as launch} from '../levels/s037.mjs';
import {build as crane} from '../levels/s038.mjs';
import {build as parade} from '../levels/s039.mjs';
import {build as wheel} from '../levels/s040.mjs';
import {build as rack} from '../levels/s041.mjs';
import {build as sleeve} from '../levels/s042.mjs';
import {build as clips} from '../levels/s043.mjs';
import {build as photo} from '../levels/s044.mjs';
import {build as yarn} from '../levels/s045.mjs';
import {build as shark} from '../levels/s046.mjs';
import {build as alley} from '../levels/s047.mjs';
import {build as basket} from '../levels/s048.mjs';
import {build as sundial} from '../levels/s049.mjs';
import {build as eaves} from '../levels/s050.mjs';
import {viewCamera} from './camera.mjs';
import {actor} from './actors.mjs';
import {picker} from './pick.mjs';
import {plates} from '../ui/images.mjs';
import {activity} from './play/index.mjs';

const builds=[null,windowRoom,hearth,rooftop,library,cellar,typecase,belfry,foundry,observatory,windowNight,
  gate,garden,harbor,blossoms,balcony,nursery,glasshouse,windmill,reed,seaside,
  tide,shore,winds,sandbox,castle,awning,mooring,crossing,cave,dock,
  booth,carousel,sugar,bubble,wings,mail,launch,crane,parade,wheel,
  rack,sleeve,clips,photo,yarn,shark,alley,basket,sundial,eaves];
const cacheLimit=3;
const softLimit=1840000,dprLimit=1.7,shadowSize=1024;
const tones={1:[0xffe5bb,0xbceefe,1.53],4:[0xffca96,0xadcdff,1.34],
  2:[0xffd095,0xfebdc7,1.26],3:[0xffddaa,0x9fe6ff,1.6],5:[0xffb37d,0x95c6ef,1.21],6:[0xffdb95,0xb6e2ff,1.42],
  7:[0xffce7d,0x9ce0eb,1.14],8:[0xffce8c,0xffb7b3,1.39],9:[0xffb297,0x89beff,1.38],10:[0xafbdfa,0x9ad7ff,1.11],
  11:[0xfff4bc,0x9ef6ed,1.59],13:[0xfff6d7,0xa3ddff,1.54],14:[0xffe9a6,0x82e2ea,1.62],15:[0xffdcad,0x97ebff,1.35],
  17:[0xfff7ce,0x7debc5,1.65],18:[0xffdea0,0x7ec6fa,1.51],19:[0xffc4b6,0x95e3fe,1.51],
  12:[0xeafcec,0x99e3ff,1.58],16:[0xffdfbf,0xffb6ce,1.59],20:[0xfff4cc,0x9ddcfb,1.72],
  21:[0xfff0c0,0x88f2ff,1.61],22:[0xffe7bc,0x80f5df,1.57],23:[0xfff8e3,0x89dfff,1.67],
  24:[0xffefbd,0x80ddf6,1.52],25:[0xffdfa9,0x77dff5,1.48],26:[0xfff7e5,0x91eaff,1.68],
  27:[0xffdbbb,0x99d7ff,1.49],28:[0xfff3e2,0x7deadd,1.57],29:[0xbfe8fa,0x7df7da,1.18],30:[0xffb888,0xa0dfff,1.34],
  31:[0xffdeb0,0x93f3ec,1.59],32:[0xffedb0,0xadc9ff,1.56],33:[0xffd6c3,0xabecff,1.61],
  34:[0xfff7d3,0x9fddff,1.66],35:[0xffe6af,0x8adcff,1.62],36:[0xffca84,0x96eff9,1.31],
  37:[0xffe4be,0x77dcff,1.54],38:[0xffce9e,0xaeccff,1.41],39:[0xffc2a7,0x81e9fb,1.39],40:[0xffa183,0x8cbaff,1.22],
  41:[0xffedca,0xabe4ff,1.64],42:[0xfff2d6,0x7cdeff,1.62],43:[0xffedb0,0x99ddff,1.59],
  44:[0xffdbab,0xbeedff,1.53],45:[0xffe5cc,0x8de9ed,1.58],46:[0xffefc7,0x90d4ff,1.57],
  47:[0xf8e6cc,0x97c8ff,1.45],48:[0xffd5a7,0x89e3ff,1.49],49:[0xffc97c,0xaed5ff,1.27],50:[0xffc096,0x92bdff,1.32]};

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
  const indoors=new Set([2,4,5,6,7,8,10]);
  let sea;
  return (id,aspect)=>{
    const coast=(id>=20&&id<=30)||id===18||id===9;
    if(coast&&!sea)sea=texture(plates.sea);
    const image=coast?sea:bay;
    if(!image.image)return;
    const ratio=aspect/(image.image.width/image.image.height);
    image.repeat.set(Math.min(1,ratio),Math.min(1,1/ratio));
    image.offset.set((1-image.repeat.x)*.46,(1-image.repeat.y)*.89);
    scene.background=indoors.has(id)?library:image;
  };
}
function load(level,sky){
  const view=builds[level.id]({level,sky});
  if(level.id<=10)loft(view.root,level.id);
  if(level.id===1||level.id===4)view.shell=surroundings(view.root,level.id===1?'A':'C');
  view.post=postRoad(view.root,level.id);
  return view;
}
function dispose(view){
  discard(view.root);
  const local=new Set();
  view.root.traverse(n=>{
    if(n.isInstancedMesh)n.dispose();
    if(n.material&&(n.material.isShaderMaterial||n.isInstancedMesh||n.material.userData.local))local.add(n.material);
  });
  for(const material of local)material.dispose();
}
function open(cache,level,sky){
  const id=level.id,view=cache.get(id)||load(level,sky);
  cache.delete(id);cache.set(id,view);
  if(cache.size>cacheLimit){
    const first=cache.keys().next().value;
    dispose(cache.get(first));cache.delete(first);
  }
  return {level,view};
}
function locations(scene,rig){
  const cache=new Map(),light=lighting(scene),sky=texture(SKY),skyline=scenery(scene,sky);
  const actors=[actor(scene,0),actor(scene,1)];
  let current=null;
  return ({world:w,seat},dt,feedback)=>{
    const id=w.current,p=w.players[seat],level=byId(id),s=w.states[id];
    if(current?.level!==level){
      current?.view.root.removeFromParent();
      current=open(cache,level,sky);scene.add(current.view.root);light(id);rig.reset();
    }
    const {view}=current;
    const frame={s,id,time:w.elapsed,playTime:w.elapsed,seat,key:p.item,dt,players:w.players,gifts:w.gifts,epoch:w.epoch,
      pair:w.pair,thread:w.thread,...feedback};
    const set=activity(view,frame);
    view.update(frame);view.post(frame);view.shell?.(['screen','cord','type'].includes(p.item)||(!p.item&&seat===1));
    for(const draw of actors)draw(view,frame);
    const ctx={level,p,s,root:view.root,set,arrangement:frame.arrangement,gifts:w.gifts,friend:actors[1-seat].model,calm:frame.calm,
      models:actors.map(draw=>draw.model),players:w.players,pair:w.pair,time:w.elapsed};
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
  const draw=(session,dt,feedback)=>{live=render(session,dt,feedback);renderer.render(scene,rig.camera);return live};
  return {rig,draw};
}
