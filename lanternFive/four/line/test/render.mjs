import * as T from 'three';
import {openings} from '../domain.mjs';
import {walkthrough,play} from './runbook.mjs';
import {eyeCamera} from '../../test/line-of-sight.mjs';
import {point} from '../../../core/path.mjs';
import {cutaway} from '../../view/theatre.mjs';
import {build} from 'scene-entry';

const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const sky=new T.HemisphereLight(0xfff7ee,0xffcdb8,1.4);
const sun=new T.DirectionalLight(0xffdeba,2.15),rim=new T.DirectionalLight(0xc0eeff,1.08);
const fill=new T.DirectionalLight(0xfff6ed,.71);
sun.position.set(-5,10,4);rim.position.set(2,6,-5);fill.position.set(1,2,7);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:38});
sun.shadow.normalBias=.024;sun.shadow.bias=-.00029;sun.shadow.camera.updateProjectionMatrix();
scene.add(sky,sun,rim,fill);
const level=openings[window.index-1],{root,update}=build({level}),moves=walkthrough(level);
scene.add(root);
function aim(ctx,site,size){
  const {p,level,root}=ctx;
  if(site)return eyeCamera(ctx,size,root.userData.gaze?.[site.key]||site.focus);
  const front=level.id!==4||!p.seat;
  return eyeCamera(ctx,size,[0,1,front?-4.2:4.2]);
}
window.frame=({seat=0,key,size,n=0,wide=false})=>{
  const s=level.initial(),site=level.sites.find(t=>t.key===key);
  for(const m of moves.slice(0,n))play(level,s,m);
  const p={seat,hop:0,item:key||'',...point(site?.at||level.spawn[seat])};
  if(site)p.x+=seat?.48:-.48;
  const ctx={id:level.id,epoch:1,level,root,s,key,p,seat,base:p,firstPerson:!wide,time:10,dt:1,calm:true,gifts:{}};
  update(ctx);root.updateMatrixWorld(true);
  renderer.setSize(...size);
  const camera=wide?new T.PerspectiveCamera(40,size[0]/size[1],.1,140):aim(ctx,site,size);
  if(wide){camera.position.set(-1.7,9.1,14.41);camera.lookAt(0,1.42,-.66);camera.updateMatrixWorld()}
  cutaway(ctx,camera);renderer.render(scene,camera);
  return renderer.info.render;
};
