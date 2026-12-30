import * as T from 'three';
import {discard} from '../../../lantern3d/mesh.js';
import {machine} from './machine.mjs';

const depth=8.84,height=3.37,span=5.187,maxDpr=1.87,deadZone=7;
export function pressCamera(aspect){
  const delta=Math.max(height,span/aspect)/2;
  const fov=T.MathUtils.radToDeg(Math.atan(delta/depth))*2;
  const cam=new T.PerspectiveCamera(fov,aspect,.1,22);
  cam.position.set(0,-1.628,depth);cam.lookAt(0,0,0);cam.updateMatrixWorld();return cam;
}
export function hitNode(ray,model){
  const hit=ray.intersectObject(model,true)[0];
  let node=hit?.object;
  while(node&&node!==model){
    if(node.userData.trigger)return node;
    node=node.parent;
  }
}
export function freeModel(model){
  model.removeFromParent();discard(model);
  model.traverse(n=>{
    if(!n.material?.userData.letters)return;
    n.material.map.dispose();n.material.dispose();
  });
}
function lamps(scene){
  const soft=new T.DirectionalLight(0xffe7cc,2.17),rim=new T.DirectionalLight(0xffb55b,1.53);
  soft.position.set(-3,4,6);rim.position.set(3,2,-1.41);
  scene.add(soft,rim,new T.HemisphereLight(0xfff2e0,0xacc3fc,1.86));
}
function stroke({x,y},target){
  const dx=target.clientX-x,dy=target.clientY-y;
  if(Math.hypot(dx,dy)<deadZone)return '';
  if(Math.abs(dx)>Math.abs(dy))return dx>0?'right':'left';
  return dy>0?'down':'up';
}
export function machineInput(canvas,ui){
  let grab;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    const node=ui.pick(e);
    grab={x:e.clientX,y:e.clientY,id:e.pointerId,node};
    if(node)ui.press(node);
  };
  canvas.onpointermove=e=>{
    if(!grab){canvas.style.cursor=ui.pick(e)?'pointer':'grab';return}
    if(grab.id!==e.pointerId)return;
    if(grab.node?.userData.trigger==='spin')return ui.slide(grab,e);
    if(!grab.node)ui.tilt(grab,e);
  };
  canvas.onpointerup=e=>{
    if(grab?.id!==e.pointerId)return;
    const key=grab.node?.userData.trigger,dir=stroke(grab,e);
    const tapped=ui.pick(e)?.userData.trigger;
    grab=null;ui.release();
    if(dir&&key==='spin')ui.touch(dir);
    else if(tapped&&(!dir||ui.kind()==='path'))ui.touch(tapped);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
    if(grab?.id!==e.pointerId)return;
    grab=null;ui.release();
  };
  canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
}
function board(canvas,context){
  const scene=new T.Scene(),ray=new T.Raycaster();lamps(scene);
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(maxDpr,devicePixelRatio||1));
  let model,cam,down,mode,origin;
  const render=()=>{if(cam&&model&&canvas.isConnected)renderer.render(scene,cam)};
  function fit(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    renderer.setSize(w,h,false);cam=pressCamera(w/h);render();
  }
  function pick(e){
    if(!cam||!model)return;
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-b.left)*2/b.width-1,y:1-(e.clientY-b.top)*2/b.height},cam);
    return hitNode(ray,model);
  }
  const release=()=>{
    if(down)down.position.copy(origin);
    down=null;model?.rotation.set(0,0,0);render();
  };
  const touch=key=>canvas.closest('.myPress')?.querySelector(`button[data-record="~${key}"]:not(:disabled)`)?.click();
  machineInput(canvas,{pick,release,touch,kind:()=>mode,
    press(node){down=node;origin=node.position.clone();node.position.z-=.068;render()},
    slide(grab,e){
      const dx=(e.clientX-grab.x)*span/canvas.clientWidth,dy=(e.clientY-grab.y)*height/canvas.clientHeight;
      const clamp=n=>T.MathUtils.clamp(n,-.626,.626);
      if(down)down.position.set(origin.x+clamp(dx),origin.y-clamp(dy),origin.z+.066);render();
    },
    tilt(grab,e){
      model.rotation.set(T.MathUtils.clamp((e.clientY-grab.y)*.004,-.28,.28),T.MathUtils.clamp((e.clientX-grab.x)*.004,-.43,.43),0);render();
    }});
  new ResizeObserver(fit).observe(canvas);canvas.addEventListener('webglcontextrestored',fit);
  return ctx=>{
    if(model)freeModel(model);down=null;
    mode=ctx.c.jig.kind;model=machine(ctx);scene.add(model);fit();
  };
}
export function pressStudio(){
  const canvas=document.createElement('canvas');
  let draw;
  return (root,ctx)=>{
    const area=root.querySelector('.device');if(!area)return;
    if(draw===undefined){
      const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
      draw=gl?board(canvas,gl):null;
    }
    if(!draw)return;
    root.querySelector('[data-act=showKeys]')?.setAttribute('aria-pressed',String(root.classList.contains('assisted')));
    canvas.setAttribute('aria-label',ctx.c.jig.title);canvas.setAttribute('role','img');
    area.replaceChildren(canvas);draw(ctx);
  };
}
