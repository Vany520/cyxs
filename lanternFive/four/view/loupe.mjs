import * as T from 'three';
import {discard} from '../../../lantern3d/mesh.js';
import {instrument} from './instruments.mjs';
import {specimen} from './specimens.mjs';

const tilt=.17,roll=.073,slant=.225,margin=1.13,maxDpr=1.65;
const flipTime=346,tapRange=5;

// 第一次翻到器具才申请画布。每次只保留一件模型，静止时不进游戏渲染循环。
function studio(canvas){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,maxDpr));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,14);
  const key=new T.DirectionalLight(0xfff3dc,2.19),edge=new T.DirectionalLight(0xffcca3,1.87);
  key.position.set(-3,4,6);edge.position.set(2,2,-4);camera.position.set(0,0,6);
  scene.add(key,edge,new T.HemisphereLight(0xfffcfb,0xe1c2ae,1.96));
  let item,size,angle=-slant;
  function pose(y=angle){
    angle=y;
    if(!item||!canvas.isConnected)return;
    item.rotation.set(tilt,angle,roll,'ZXY');renderer.render(scene,camera);
  }
  function fit(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h||!size)return;
    renderer.setSize(w,h,false);
    const aspect=w/h,span=Math.hypot(size.x,size.z);
    const height=Math.max(size.y+span*(tilt+roll),(span+roll*size.y)/aspect)*margin;
    const half=height/2;
    Object.assign(camera,{top:half,bottom:-half,left:-half*aspect,right:half*aspect});
    camera.updateProjectionMatrix();pose();
  }
  function replace(id,index){
    if(item){scene.remove(item);discard(item)}
    item=index==null?instrument(id):specimen(id,Number(index));scene.add(item);angle=-slant;
    size=new T.Box3().setFromObject(item,true).getSize(new T.Vector3());
  }
  new ResizeObserver(fit).observe(canvas);
  canvas.addEventListener('webglcontextrestored',fit);
  return {fit,pose,replace};
}
function gestures(canvas,controls){
  let grab;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    grab={id:e.pointerId,x:e.clientX,angle:controls.start()};
  });
  canvas.addEventListener('pointermove',e=>{
    if(grab?.id!==e.pointerId)return;
    controls.move(grab.angle+(e.clientX-grab.x)*Math.PI*2/canvas.clientWidth);
  });
  canvas.addEventListener('pointerup',e=>{
    if(grab?.id!==e.pointerId)return;
    const tap=Math.abs(grab.x-e.clientX)<tapRange;grab=null;
    controls.finish(tap);
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===grab?.id){grab=null;controls.finish(false)}
  });
}
function turntable(draw,calm){
  let angle=-slant,frame;
  function start(){cancelAnimationFrame(frame);return angle}
  function move(y){angle=y;draw(y)}
  function finish(flip){
    const from=start(),nearest=Math.round((from+slant)/Math.PI);
    const to=(nearest+Number(flip))*Math.PI-slant;
    if(calm())return move(to);
    const onset=performance.now();
    function tick(time){
      const t=T.MathUtils.clamp((time-onset)/flipTime,0,1);
      move(from+(to-from)*t*t*(3-2*t));
      if(t<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  return {start,move,finish,refresh:()=>draw(angle)};
}
export function loupe(calm){
  const canvas=document.createElement('canvas'),angles=new Map();
  let shop,id,panel,item='';
  function face(y){
    if(!panel?.isConnected)return;
    angles.set(item,y);
    const back=Math.cos(y)<0;
    panel.dataset.side=back?'back':'front';
    panel.querySelector('.frontLabel').hidden=back;
    panel.querySelector('.reverseLabel').hidden=!back;
    panel.querySelector('[data-act=flipKit] span').textContent=back?'看正面':'看背面';
    shop?.pose(y);
  }
  const turn=turntable(face,calm);
  gestures(canvas,turn);
  function mount(root,c){
    panel=root.querySelector('.instrument');if(!panel)return;
    if(shop===undefined)shop=studio(canvas);
    const index=panel.dataset.index,key=index??'kit';
    if(id!==c.id){angles.clear();item='';id=c.id}
    if(item!==key){turn.start();item=key;shop?.replace(id,index);turn.move(angles.get(item)??-slant)}
    if(shop){
      canvas.setAttribute('aria-label',index==null?c.tool.name:c.finds[index].name);canvas.setAttribute('role','img');
      panel.querySelector('.lens').replaceChildren(canvas);shop.fit();
    }
    turn.refresh();
  }
  return {mount,flip:()=>turn.finish(true)};
}
