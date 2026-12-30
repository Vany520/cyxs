import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {portraitLights} from '../../../lantern100/cast/light.js';
import {gestures} from './acting.mjs';
import '../../../lantern100/test/portrait.js';

const figure=window.figure;
window.figure=async query=>{
  const result=await figure(query);
  if(result.bin)result.poses=await sheet(result.bin,query.id);
  return result;
};
function setup(width,height){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(width,height);
  const scene=new T.Scene(),span=1.37*width/height;
  const camera=new T.OrthographicCamera(-span,span,1.37,-1.37,.01,30);
  camera.position.set(0,1.2,8);camera.updateProjectionMatrix();
  return {renderer,scene,camera,light:portraitLights(scene)};
}
async function sheet(data,seat){
  const bin=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const pack=await new GLTFLoader().parseAsync(bin.buffer,'');
  const width=456,height=515,board=document.createElement('canvas'),ctx=board.getContext('2d');
  board.width=3*width;board.height=3*height;
  const {scene,camera,renderer,light}=setup(width,height),actor=pack.scene;
  const mixer=new T.AnimationMixer(actor);scene.add(actor);
  const tail=actor.getObjectByName('Tail'),socket=actor.getObjectByName('Tail_socket');
  const a=new T.Vector3(),b=new T.Vector3();
  for(const [i,name] of gestures.entries()){
    const clip=pack.animations.find(c=>c.name===name);
    actor.rotation.y=(seat?-1:1)*.74;
    mixer.clipAction(clip).play();
    mixer.setTime(clip.duration*({Give:.43,Receive:.65}[name]||.52));
    renderer.render(scene,camera);
    if(tail.getWorldPosition(a).distanceTo(socket.getWorldPosition(b))>.00001)throw Error('Tail '+name);
    ctx.drawImage(renderer.domElement,width*(i%3),height*Math.floor(i/3));
    mixer.stopAllAction();
  }
  const png=board.toDataURL().split(',')[1];
  light.release();renderer.dispose();renderer.forceContextLoss();return png;
}
