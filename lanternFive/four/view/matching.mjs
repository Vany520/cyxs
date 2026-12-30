import {Vector3} from 'three';
import {el,icon} from '../../../lanternBox/ui/ink.mjs';
import {combine,canLift} from './pocket.mjs';

const printWidth=2.71,depth=.152,half=.5;
const centered={x:0,y:.027,span:1};
function split(canvas,first){
  const {clientWidth:w,clientHeight:h}=canvas,sign=first?-1:1;
  if(w>h*1.18)return {x:sign*.486,y:.015,span:Math.min(.82,w/h*.48)};
  return {x:0,y:-sign*Math.min(.379,w/h*.625),span:Math.min(.92,h/w*.69)};
}
export function stance(camera,canvas,item,first=null){
  const {clientWidth:w,clientHeight:h}=canvas,{model,angle,tilt,scale}=item;
  const {x,y,span}=first===null?centered:split(canvas,first);
  const cap=Math.min(w*.795,h*.794)*scale*span;
  const ray=new Vector3(x,y,0).unproject(camera).sub(camera.position);
  const forward=camera.getWorldDirection(new Vector3());
  model.position.copy(camera.position).addScaledVector(ray,depth/ray.dot(forward));
  model.quaternion.copy(camera.quaternion);model.rotateX(tilt);model.rotateY(angle);
  model.scale.setScalar(2*depth*cap/(printWidth*h*camera.projectionMatrix.elements[5]));
}
export function matchingButton(item,pin){
  const {file}=item.ctx,button=el('joinTrace');
  const print=canLift(item.ctx),possible=file.maker<0&&item.group.length>1;
  button.hidden=!print&&!possible;
  if(button.hidden){delete button.dataset.mode;return}
  const mode=print?'press':pin?'join':'pin';
  const action=print?'举起合印台':pin?`组合${pin.name}和${item.name}`:`夹住${item.name}`;
  button.dataset.mode=mode;button.title=action;button.setAttribute('aria-label',action);
  button.innerHTML=icon(mode==='pin'?'pin':'puzzle');
}
export function clipping({canvas,rig}){
  let pin;
  function release(){pin?.art.release();pin=null}
  function touch(x,y){
    if(!pin)return false;
    const {clientWidth:w,clientHeight:h}=canvas;
    return w>h*1.18?x<w*half:y<h*half;
  }
  function action(item){
    if(!pin){pin=item;return null}
    const code=combine(item.ctx.file,pin.index,item.index);
    return code?{record:code}:null;
  }
  function display(item){
    if(pin)stance(rig.camera,canvas,{model:pin.model,angle:.079,tilt:.026,scale:.94},true);
    stance(rig.camera,canvas,item,pin?false:null);
  }
  return {release,touch,display,action,get pin(){return pin}};
}
