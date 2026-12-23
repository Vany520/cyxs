import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {character,clipFor,moves} from '../cast/index.js';
import {portraitLights} from '../cast/light.js';

const scene=new T.Scene(),actors=[],actions=[];
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const box=g=>new T.Box3().setFromObject(g,true);
const lights=portraitLights(scene),subjects=new T.Group();scene.add(subjects);
function checkLoop(track){
  const n=track.getValueSize();
  if(track.values.some((v,i)=>!Number.isFinite(v)||(i<n&&Math.abs(v-track.values.at(i-n))>1e-5)))throw Error('loop '+track.name);
}
function heldPose(root,clip,iris){
  const closed=root.getObjectByName('Closed');
  if(clip.name==='Reunion'&&(closed.scale.y<.99||iris.morphTargetInfluences.at(-1)<.99))throw Error('Reunion: eyes open');
  if(clip.name==='Paddle'&&root.getObjectByName('Torso').position.y>-.21)throw Error('Paddle: not seated');
}
function checkAnimations(root,clips){
  const mixer=new T.AnimationMixer(root),tail=root.getObjectByName('Tail'),anchor=tail.position.clone();
  const iris=root.getObjectByName('EyeR').children.find(m=>m.material.name.startsWith('Honey'));
  if(iris?.morphTargetInfluences?.length!==4)throw Error('Missing eyelid morph targets');
  for(const clip of clips){
    clip.tracks.forEach(checkLoop);
    mixer.clipAction(clip).play();
    for(let i=0;i<24;i++){
      mixer.update(clip.duration/24);root.updateMatrixWorld(true);
      if(!tail.position.equals(anchor))throw Error('tail shifted');
      heldPose(root,clip,iris);
      root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error('pose '+o.name)});
    }
    mixer.stopAllAction();
  }
}
function validateMesh(m){
  const {index,attributes:a}=m.geometry;
  if(m.name.endsWith('Down')&&m.material.normalMap.repeat.x<2.9)throw Error('Wrong grain: '+m.name);
  for(const attr of Object.values(a))if(!attr.array.every(Number.isFinite))throw Error('invalid '+m.name);
  if(index&&!index.array.every(i=>i<a.position.count))throw Error('index '+m.name);
  return (index?.count||a.position.count)/3;
}
function inspect(root,clips){
  checkAnimations(root,clips);
  let meshes=0,faces=0;
  const maps=new Set();
  root.traverse(m=>{
    if(!m.isMesh)return;
    meshes++;faces+=validateMesh(m);
    if(m.material.normalMap)maps.add(m.material.normalMap);
  });
  const node=name=>root.getObjectByName(name),pos=name=>node(name).getWorldPosition(new T.Vector3());
  const bounds=box(root),chin=box(node('Head')).min.y,shoulder=pos('Arm_R').y;
  const eyeGap=pos('EyeR').distanceTo(pos('EyeL'));
  if(Math.abs(bounds.min.y)>.025)throw Error('sole '+bounds.min.y);
  return {faces,meshes,height:bounds.max.y,chin,eyeGap,shoulder,normalMaps:maps.size,
    tail:node('Tail').position.toArray(),clips:clips.map(c=>c.name)};
}
function encode(bin){
  return new Promise((ok,fail)=>{
    const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=fail;f.readAsDataURL(new Blob([bin]));
  });
}
window.figure=async({id,preview})=>{
  const a=character(id),animations=moves.map(m=>clipFor(a,m));a.pose(.76);
  let root=a.root,clips=animations,bin=null;
  if(!preview){
    const glb=await new GLTFExporter().parseAsync(root,{binary:true,animations,trs:true});
    const asset=await new GLTFLoader().parseAsync(glb,'');
    root=asset.scene;clips=asset.animations;bin=await encode(glb);
  }
  const stats=inspect(root,clips);stats.unshaded=a.unshaded;
  actors.push(root);actions.push(clips);return {bin,stats};
};
function display(id,angle,x){
  const model=clone(actors[id]);model.rotation.y=angle;model.position.x=x;
  subjects.add(model);lights.ground(x,id).rotation.y=angle;return model;
}
function group(id){
  const offsets=id?[-603,-34,608]:[-600,4,591];
  const angles=[0,(id?-1:1)*Math.PI/2,Math.PI];
  angles.forEach((angle,i)=>display(id,angle,offsets[i]/320));
}
window.photo=({mode,id,angle})=>{
  const dims={turn:[id?1945:1944,809,320,374],head:[1080,920,800,602],
    angle:[880,1000,390,380],rear:[980,980,599,361],pair:[1728,1030,398,381]};
  const [w,h,scale,y]=dims[mode];renderer.setSize(w,h);
  Object.assign(camera,{left:-w/scale/2,right:w/scale/2,top:h/scale/2,bottom:-h/scale/2});
  camera.position.set(0,y/320,8);camera.updateProjectionMatrix();
  if(mode==='turn')group(id);
  else if(mode==='pair')actors.forEach((root,i)=>display(i,angle,(i?.876:-.876)+Math.sin(angle)*.133));
  else if(mode==='angle')display(id,id?-.67:.67,id?-.172:.228);
  else display(id,mode==='rear'?Math.PI+.3:0,0);
  renderer.render(scene,camera);
  subjects.traverse(m=>m.skeleton?.dispose());subjects.clear();lights.clear();
  return renderer.domElement.toDataURL().split(',')[1];
};
window.sequence=({id,angle})=>{
  const w=448,h=516,atlas=document.createElement('canvas'),ctx=atlas.getContext('2d');
  atlas.width=4*w;atlas.height=2*h;renderer.setSize(w,h);
  const span=1.41*w/h;
  Object.assign(camera,{left:-span,right:span,top:1.41,bottom:-1.41});
  camera.position.set(0,1.12,8);camera.updateProjectionMatrix();
  const actor=display(id,angle,id?-.19:.16),mixer=new T.AnimationMixer(actor);
  for(const [i,clip] of actions[id].entries()){
    mixer.clipAction(clip).play();mixer.setTime(clip.duration*(i?.24:.55));
    renderer.render(scene,camera);ctx.drawImage(renderer.domElement,(i%4)*w,Math.floor(i/4)*h);
    mixer.stopAllAction();
  }
  subjects.traverse(m=>m.skeleton?.dispose());subjects.clear();lights.clear();
  return atlas.toDataURL().split(',')[1];
};
window.expressions=()=>{
  const w=600,h=428,atlas=document.createElement('canvas'),ctx=atlas.getContext('2d');
  atlas.width=3*w;atlas.height=2*h;renderer.setSize(w,h);
  const span=.55*w/h;
  Object.assign(camera,{left:-span,right:span,top:.55,bottom:-.55});
  camera.position.set(0,1.89,8);camera.updateProjectionMatrix();
  for(const id of [0,1]){
    const a=character(id);subjects.add(a.root);
    for(const [i,time] of [.77,.054,0].entries()){
      a.pose(time-id*2.64/1.83);renderer.render(scene,camera);ctx.drawImage(renderer.domElement,i*w,id*h);
    }
    subjects.clear();a.dispose();
  }
  return atlas.toDataURL().split(',')[1];
};
