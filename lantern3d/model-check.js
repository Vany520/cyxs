import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {character,clipFor,moves} from './cast.js';

const stage=new T.Scene(),lens=new T.OrthographicCamera(-3,3,1.46,-1.46,.01,50);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1260,610);
document.body.style.margin='0';document.body.appendChild(r.domElement);
stage.background=new T.Color(0xfff5e6);
stage.add(new T.HemisphereLight(0xfff7f4,0xf1ddde,1.7));
const sun=new T.DirectionalLight(0xfff1db,2.09);sun.position.set(-4,6,5);stage.add(sun);
const rim=new T.DirectionalLight(0xffe2aa,2.12);rim.position.set(2,3,-4);stage.add(rim);
lens.position.set(0,1.72,7);lens.lookAt(0,1.21,0);
const toBase64=bin=>new Promise(resolve=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([bin]));
});
const actors=[];
function inspect(asset){
  let faces=0,meshes=0;
  asset.scene.traverse(o=>{
    if(!o.isMesh)return;
    const {index,attributes:a}=o.geometry;faces+=(index?.count||a.position.count)/3;meshes++;
    if(!a.normal.array.every(Number.isFinite)||!a.position.array.every(Number.isFinite))throw Error('invalid mesh');
  });
  const mixer=new T.AnimationMixer(asset.scene),tail=asset.scene.getObjectByName('Tail');
  if(!tail||tail.position.x!==0||tail.position.z>=0||asset.animations.length!==moves.length)throw Error('tail or clips');
  for(const clip of asset.animations){
    mixer.clipAction(clip).play();
    for(let f=0;f<20;f++){
      mixer.update(clip.duration/20);
      if(!Number.isFinite(tail.quaternion.x)||tail.position.x!==0)throw Error('tail pivot drift');
    }
    mixer.stopAllAction();
  }
  const box=new T.Box3().setFromObject(asset.scene,true);
  if(Math.abs(box.min.y)>.025)throw Error('sole '+box.min.y);
  return {faces,meshes,height:box.max.y,tail:tail.position.toArray(),clips:asset.animations.map(c=>c.name)};
}
window.pack=async i=>{
  const a=character(i),animations=moves.map(m=>clipFor(a,m));a.pose(.81);
  const bin=await new GLTFExporter().parseAsync(a.root,{binary:true,animations,trs:true});
  const asset=await new GLTFLoader().parseAsync(bin,'');
  const stats=inspect(asset);actors.push(asset.scene);stage.add(asset.scene);
  return {stats,bin:await toBase64(bin)};
};
window.view=angle=>{
  actors.forEach((actor,i)=>{actor.rotation.y=angle;actor.position.x=i?1.38:-1.38});
  r.render(stage,lens);return r.domElement.toDataURL().split(',')[1];
};
