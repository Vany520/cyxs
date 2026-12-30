import {Box3,MathUtils,Raycaster,Vector3} from 'three';
import {discard} from '../../../lantern3d/mesh.js';
import {target} from '../../view/pick.mjs';
import {instrument} from './instruments.mjs';
import {reach} from './reach.mjs';

const threshold=8,displayTime=970,restTime=510,nearDepth=1.4,armLength=.31;
const maxWidth=167,minWidth=82,fraction=.24;
const chalkMargin=.186;
const retractAt=.67;
const strokes={
  field:u=>[0,.076*Math.sin(u*Math.PI),.118-u*.16],
  print:u=>[0,.21-u*.24,.12],path:u=>[u-.5,.12*Math.sin(u*Math.PI*2),.12-u*.18],
  sort:u=>[(u-.5)*.48,0,.48-u*.51],load:u=>[0,.39*(1-u),.14*Math.sin(u*6)],
  echo:u=>[0,.14*Math.abs(Math.cos(u*Math.PI*2)),.21]
};
function prop(camera,canvas){
  const point=new Vector3(),forward=new Vector3();
  let mesh,number,width;
  function hide(){if(mesh)mesh.visible=false}
  function show(root,id){
    if(number===id)return;
    if(mesh){mesh.removeFromParent();discard(mesh)}
    mesh=instrument(id);number=id;
    const size=new Box3().setFromObject(mesh,true).getSize(point);
    width=Math.max(size.x,size.y);
    mesh.traverse(n=>{n.castShadow=n.receiveShadow=false});
    // 与场景同用一个渲染器，但不进入可拾取物的树，避免器具截走投向实物的射线。
    root.parent.add(mesh);
  }
  function draw(ctx,{x,y},[dx,dy,turn,scale]){
    show(ctx.root,ctx.level.id);mesh.visible=true;
    const {clientWidth:w,clientHeight:h}=canvas;
    const span=Math.min(maxWidth,Math.max(minWidth,Math.min(w,h)*fraction))*scale;
    const depth=ctx.firstPerson?armLength:nearDepth;
    const size=depth*2*span/(h*camera.projectionMatrix.elements[5]);
    point.set(x+2*dx*span/w,y+2*dy*span/h,0).unproject(camera).sub(camera.position);
    camera.getWorldDirection(forward);
    mesh.position.copy(camera.position).addScaledVector(point,depth/point.dot(forward));
    mesh.quaternion.copy(camera.quaternion);mesh.rotateZ(turn);mesh.rotateX(.21);mesh.rotateY(-.19);
    mesh.scale.setScalar(size/width);
  }
  return {draw,hide};
}
function handEvents(panel,canvas,onDrop){
  let drag=null,suppress=false;
  function reset(){
    if(drag)delete drag.button.dataset.held;
    drag=null;canvas.classList.remove('applying');
  }
  function begin(e){
    if(!e.isPrimary||e.button!==0)return;
    suppress=false;
    const button=e.target.closest('button[data-option=useKit]');
    if(!button||button.disabled)return;
    button.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,button,x:e.clientX,y:e.clientY};
  }
  function move(e){
    if(drag?.id!==e.pointerId)return;
    if(!drag.point&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<threshold)return;
    drag.button.dataset.held='';canvas.classList.add('applying');
    drag.point=cursor(canvas,e);suppress=true;
  }
  function end(e){
    if(drag?.id!==e.pointerId)return;
    const {button,point}=drag;reset();
    if(!point||!button.isConnected||panel.hidden)return;
    if(document.elementFromPoint(e.clientX,e.clientY)!==canvas)return;
    if(onDrop(cursor(canvas,e),button.dataset.key))button.click();
  }
  panel.addEventListener('pointerdown',begin);
  panel.addEventListener('pointermove',move);
  panel.addEventListener('pointerup',end);
  panel.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)reset()});
  panel.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)reset()});
  panel.addEventListener('click',e=>{
    if(!suppress||!e.detail)return;
    e.preventDefault();e.stopPropagation();suppress=false;
  },true);
  window.addEventListener('blur',reset);
  window.addEventListener('resize',reset);
  return {reset,held(){
    if(drag&&(panel.hidden||!drag.button.isConnected||document.querySelector('dialog[open]')))reset();
    return drag?.point;
  }};
}
function cursor(canvas,event){
  const box=canvas.getBoundingClientRect();
  return {x:(event.clientX-box.left)*2/box.width-1,y:1-(event.clientY-box.top)*2/box.height};
}
function effect(ctx,age,focus){
  const {calm,p,level}=ctx,{tool,jig}=level.story;
  if(p.item&&p.item!==tool.key||age>(calm?restTime:displayTime))return;
  if(Math.abs(focus.x)>1||Math.abs(focus.y)>1||focus.z>1||focus.z<0)return;
  const u=age/displayTime;
  const motion=calm?[0,0,.095]:strokes[jig.kind](u);
  const scale=calm?1:Math.max(.001,Math.min(1,.56+u*3,(1-u)*4));
  return [...motion,scale*(p.item?1:.56)];
}
export function landsOn(ctx,ray,key){
  const {root,level}=ctx,part=target(ray,root);
  if(part?.key!==key)return false;
  if(level.id!==1||key!=='steps')return true;
  // 门扇、齿轮和鞋灰共用同一地点，拓印纸只认粉线附近的木纹。
  const door=root.getObjectByName('星轮双扇门');
  return part.action==='chalk'&&door.children.some(n=>n.visible&&n.name==='粉线'&&
    ray.ray.intersectsBox(new Box3().setFromObject(n,true).expandByScalar(chalkMargin)));
}
export function delivery(rig,canvas,panel){
  const {camera}=rig;
  const ray=new Raycaster(),model=prop(camera,canvas),focus=new Vector3();
  let live,used,contact,at=-Infinity;
  function land(xy,key,direct=false){
    if(!live||live.p.item!==key||live.s.file.used>=0)return false;
    ray.setFromCamera(xy,camera);
    if(!landsOn(live,ray,key))return false;
    if(live.firstPerson&&key===live.level.story.tool.key){
      const site=live.level.sites.find(t=>t.key===key);
      const distance=focus.fromArray(site.focus).distanceTo(camera.position);
      contact={direct,seat:live.p.seat,world:ray.ray.at(distance,new Vector3())};
    }
    return true;
  }
  const grip=handEvents(panel,canvas,land),carry=reach(rig,canvas,(xy,key)=>land(xy,key,true));
  return ctx=>{
    const now=performance.now(),next=ctx.s.file.used;
    if(live?.root!==ctx.root){grip.reset();at=-Infinity;contact=null}
    else if(next>=0&&used<0)at=now;
    live=ctx;used=next;model.hide();carry(ctx);
    if(ctx.pair||ctx.s.done||ctx.arrangement)return;
    const point=grip.held();
    if(point&&used<0)return model.draw(ctx,point,[0,.105,.097,1]);
    if(used<0||now-at>displayTime)return;
    const {level}=ctx,site=level.sites.find(t=>t.key===level.story.tool.key);
    if(contact?.seat===used)focus.copy(contact.world);else focus.fromArray(site.focus);
    focus.project(camera);
    const age=now-at,pose=effect(ctx,age,focus);
    if(!pose)return;
    if(contact?.direct&&ctx.firstPerson&&used===ctx.p.seat&&ctx.p.item===site.key){
      const amount=ctx.calm?1:1-MathUtils.smoothstep(age/displayTime,retractAt,1);
      ctx.reach={x:focus.x+pose[0]*.18,y:focus.y+pose[1]*.16,amount};
    }else model.draw(ctx,focus,pose);
  };
}
