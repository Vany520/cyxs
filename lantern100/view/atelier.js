import {T,group,drum,bake,flat,torus,star,brass} from './craft.js';
import {discard} from '../../lantern3d/mesh.js';
import {moves} from '../cast/index.js';
import {portraitStage} from './portrait.js';
import {clamp} from '../../physics.mjs';
import {level} from '../core/book.mjs';
import {model} from './props.js';
import {displaySet} from './exhibit.js';

function pedestal(scene){
  const g=group(scene,'灯港转台');
  drum(g,0x145963,[[0,-.169,0],2.976,2.878,.316,96]);
  drum(g,brass,[[0,-.26,0],2.938,2.921,.056,96]);
  drum(g,0xf7e5c6,[[0,-.034,0],2.961,2.984,.063,96]);
  for(const r of [2.494,2.781])torus(g,brass,[[0,0,0],r,.016,flat]);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    star(g,j%4?brass:0x319482,[[Math.cos(a)*2.64,.005,Math.sin(a)*2.64],j%4?.045:.097]).rotation.x=-Math.PI/2;
  }
  return bake(g);
}
function frameMap(l,aspect,full){
  const river=l.event==='boat',portrait=aspect<1,last=l.rows.at(-1);
  if(river&&full)return riverPanorama(portrait);
  const yaw=portrait?.12:.51,pitch=portrait?.89:.688;
  const depth=2.65-last.z;
  const reach=river?26:24+depth*.878;
  const range=portrait?Math.max(reach*1.45,26/aspect):reach*1.108;
  const center=river?[0,.44,-7.3]:[last.x*.5,last.y*.5+1,2.65-depth*.52];
  return {center,range:full?range*1.58:range,yaw,pitch};
}
function riverPanorama(portrait){
  return {center:[0,0,-58],range:portrait?202:152,yaw:portrait?.03:1.5,pitch:1.13};
}
function frameItem(aspect){
  return {center:[0,.884,0],range:Math.max(5.91,4.87/aspect),yaw:0,pitch:.279};
}
function placeItem(scene,id){
  const item=model(id),box=new T.Box3().setFromObject(item,true);
  const size=box.getSize(new T.Vector3()),scale=1.844/Math.max(...size.toArray());
  item.scale.setScalar(scale);box.getCenter(item.position).multiplyScalar(-scale);item.position.y+=.983;
  scene.add(item);return item;
}
function exhibitLight(scene){
  const key=new T.DirectionalLight(0xfff1db,2.18);key.position.set(-3,6,4);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.012;key.shadow.bias=-.00025;
  const rim=new T.DirectionalLight(0xdfffff,2.046);rim.position.set(3,4,-5);
  scene.add(key,rim,new T.HemisphereLight(0xfff8f2,0xcbe1f8,1.52));
  return key;
}
function resolution(renderer){
  let baseRatio=renderer.getPixelRatio(),hiRatio=baseRatio;
  return (portrait,w,h)=>{
    if(w&&h){
      baseRatio=renderer.getPixelRatio();
      hiRatio=Math.min(Math.max(1.5,devicePixelRatio||1),2.5,Math.sqrt(4000000/(w*h)));
    }
    const ratio=portrait?hiRatio:baseRatio;
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  };
}
function exhibitView(scene,camera,mesh){
  const color=new T.Color();
  return (orbit,location,wire)=>{
    const {yaw,pitch,range,zoom,focus}=orbit,r=range*zoom,dx=r*Math.cos(pitch);
    camera.position.set(dx*Math.sin(yaw),r*Math.sin(pitch),dx*Math.cos(yaw)).add(focus);
    camera.lookAt(focus);scene.overrideMaterial=wire?mesh:null;
    const night=location?.ch>=6;
    scene.background=color.setHex(wire?0x172e39:night?0x48597e:location?0x9bcdd7:0x9cd5ce);
  };
}
export function atelier(renderer,stage){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.035,680);
  const key=exhibitLight(scene),density=resolution(renderer);
  const mesh=new T.MeshBasicMaterial({color:0xffedd5,wireframe:true});
  const base=pedestal(scene),cast=portraitStage(renderer,mesh),view=exhibitView(scene,camera,mesh);
  const orbit={focus:new T.Vector3()},state={playing:true,turn:false,wire:false,motion:moves[0],pan:false};
  let portrait=true,time=.74,subject=null,animate=null,location=null;
  function reset(reverse=false,full=false){
    state.pan=false;cast.reset();orbit.level=0;
    if(portrait){orbit.yaw=reverse?Math.PI:0;orbit.pitch=.018;return}
    const f=location?frameMap(location,camera.aspect,full):frameItem(camera.aspect);
    orbit.focus.fromArray(f.center);
    if(location&&camera.aspect<1)orbit.focus.z+=f.range*.066;
    Object.assign(orbit,{yaw:f.yaw+(reverse?Math.PI:0),pitch:f.pitch,range:f.range,zoom:1});
  }
  function clear(){if(subject){subject.removeFromParent();discard(subject)}subject=animate=location=null}
  function show(next,id){
    clear();time=.74;
    const map=next==='map';portrait=!map&&next!=='prop';
    base.visible=key.castShadow=next==='prop';base.scale.setScalar(.475);
    if(map){
      location=level(+id);subject=group(scene,location.id);subject.userData.exhibit=true;
      animate=displaySet(subject,location,stage);
    }else if(portrait)cast.show(next);else subject=placeItem(scene,id);
    density(portrait);reset();
  }
  function draw(dt){
    if(state.playing)time+=dt;
    if(state.turn)orbit.yaw+=dt*.44;
    if(portrait)return cast.draw(orbit,state,time);
    if(animate)animate(time);
    view(orbit,location,state.wire);renderer.render(scene,camera);
  }
  function resize(w,h,space){
    density(portrait,w,h);
    cast.resize({w,h,...space});camera.aspect=w/h;camera.updateProjectionMatrix();
    if(!portrait)reset();
  }
  function turn(x,y){
    if(portrait&&state.pan)return cast.move(x,y);
    orbit.yaw-=x*.009;orbit.pitch=clamp(orbit.pitch+y*.006,portrait?-.81:-.153,portrait?1.21:1.51);
  }
  function setZoom(value){orbit.level=value;orbit.zoom=Math.exp(-value*.01)}
  function release(){
    density(false);clear();cast.release();discard(scene);key.shadow.dispose();mesh.dispose();
  }
  return {show,draw,reset,state,resize,turn,release,moves,setZoom,faceStop:cast.faceStop};
}
