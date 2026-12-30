import {MathUtils,Raycaster,Vector3} from 'three';
import {el} from '../../../lanternBox/ui/ink.mjs';
import {palmText} from '../ui/palm.mjs';
import {machine} from './machine.mjs';
import {canLift} from './pocket.mjs';
import {freeModel,hitNode,machineInput} from './press-camera.mjs';
import {backdrop,support} from './sleeves.mjs';

const depth=.181,span=5.187,height=3.37,tilt=-.172,travel=.068;
const movement=.004,slideLimit=.626;
// 使用世界相机，触控区只负责保留手势，实际落点永远由实体模型决定。
export function placeBoard(model,camera,{area,size,tip=[0,0]}){
  const [w,h]=size,{left,top,width:aw,height:ah}=area;
  const x=(2*left+aw)/w-1,y=1-(2*top+ah)/h;
  const line=new Vector3(x,y,0).unproject(camera).sub(camera.position);
  const scale=2*depth*ah/(h*camera.projectionMatrix.elements[5]*Math.max(height,span*ah/aw));
  const axis=camera.getWorldDirection(new Vector3());
  model.position.copy(camera.position).addScaledVector(line,depth/line.dot(axis));
  model.quaternion.copy(camera.quaternion);model.rotateX(tilt+tip[0]);model.rotateY(tip[1]);
  model.scale.setScalar(scale);model.updateMatrixWorld(true);
}
function gestures(camera,canvas,act){
  const ray=new Raycaster();let pressed,start,board,kind,tip=[0,0];
  const hit=el('handSpace');
  function pick(e){
    if(!board)return;
    ray.setFromCamera({x:2*e.clientX/canvas.clientWidth-1,y:1-2*e.clientY/canvas.clientHeight},camera);
    return hitNode(ray,board);
  }
  function release(){
    if(pressed)pressed.position.copy(start);
    pressed=null;tip=[0,0];
  }
  function slide(grab,e){
    if(!pressed)return;
    const dx=(e.clientX-grab.x)*span/hit.clientWidth,dy=(e.clientY-grab.y)*height/hit.clientHeight;
    const clamp=n=>MathUtils.clamp(n,-slideLimit,slideLimit);
    pressed.position.set(start.x+clamp(dx),start.y-clamp(dy),start.z+travel);
  }
  function bend(grab,e){
    const delta=(a,b,max)=>MathUtils.clamp((a-b)*movement,-max,max);
    tip=[delta(e.clientY,grab.y,.245),delta(e.clientX,grab.x,.302)];
  }
  machineInput(hit,{pick,release,touch:act,kind:()=>kind,slide,tilt:bend,
    press(node){pressed=node;start=node.position.clone();node.position.z-=travel}});
  return {show(model,type){release();board=model;kind=type},get tip(){return tip}};
}
export function portable(rig,canvas){
  let controls,model,last,shade;
  function close(){
    if(!model)return;
    controls.show(null);freeModel(model);shade.detach();model=null;last=null;
    el('game').classList.remove('onPress');el('palm').hidden=true;
  }
  function refresh(ctx){
    const {file,seat,c,scene}=ctx,value=file.rows[seat];
    if(model&&value===last)return;
    if(model)freeModel(model);
    last=value;model=machine(ctx);support(model,seat);
    model.traverse(n=>{n.castShadow=n.receiveShadow=false});
    scene.add(model);controls.show(model,c.jig.kind);palmText(ctx);
  }
  function open(ctx){
    if(!canLift(ctx))return;
    controls??=gestures(rig.camera,canvas,key=>{if(model)rig.glass.strike(`~${key}`)});
    shade??=backdrop();shade.attach(ctx.scene);el('traceTray').hidden=true;
    el('game').classList.add('onPress');el('palm').hidden=false;refresh(ctx);
  }
  function draw(ctx){
    refresh(ctx);shade.frame(rig.camera);
    const area=el('handSpace').getBoundingClientRect(),size=[canvas.clientWidth,canvas.clientHeight];
    if(area.width&&area.height)placeBoard(model,rig.camera,{area,size,tip:controls.tip});
  }
  return {open,close,draw,get active(){return !!model}};
}
