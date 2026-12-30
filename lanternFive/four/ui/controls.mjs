import {controls as original} from '../../ui/controls.mjs';
import {popup} from '../../ui/paper.mjs';
import {worldAxis} from '../view/eyes.mjs';
import {mouseLook} from './freelook.mjs';
export {steering} from '../../ui/controls.mjs';

const drift=.012;
const touchTargets='#menu,#perspective,#swap,#interact,#jump,#fieldBook,#shut,#clearLens,#backToField,#liftTrace,#traceTray button,#palmRail button';
const senses={KeyX:'perspective',KeyL:'handheld',KeyI:'liftTrace'};
function directTouch(){
  const buttons=new Map();
  window.addEventListener('touchstart',e=>{
    const button=e.target.closest(touchTargets);
    if(!button)return;
    for(const t of e.changedTouches)buttons.set(t.identifier,button);
  },{passive:true});
  function end(e){
    for(const t of e.changedTouches){
      const button=buttons.get(t.identifier);
      if(!button)continue;
      buttons.delete(t.identifier);
      if(e.type!=='touchend'||!e.cancelable)continue;
      // 快速转动镜头后 Chromium 偶尔不生成合成 click；一次抬手只触发一个动作。
      e.preventDefault();
      if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
    }
  }
  window.addEventListener('touchend',end,{passive:false});
  window.addEventListener('touchcancel',end,{passive:true});
  window.addEventListener('blur',()=>buttons.clear());
}
export function controls({run,send,rig}){
  directTouch();
  rig.useHeld=key=>run('canvas',{type:'act',key,action:'useKit'});
  let held=null,angle=0;
  function steering(cmd){
    if(cmd.type==='move'){
      angle=rig.yaw;held=cmd.x||cmd.z?worldAxis(cmd,-angle):null;
    }
    send(cmd);
  }
  const input=original({run,send:steering,rig});
  const follow=mouseLook({run,rig});
  window.addEventListener('keydown',e=>{
    if(!senses[e.code]||e.repeat||e.isComposing||e.metaKey||e.ctrlKey||e.altKey||popup().open)return;
    if(e.target.closest?.('input,textarea,[contenteditable]'))return;
    e.preventDefault();run(senses[e.code]);
  });
  return {release:input.release,step(){
    follow();input.step();
    // 持续推摇杆时转头，沿新的前方走；不把相机本身发给另一席。
    if(!held||Math.abs(rig.yaw-angle)<drift)return;
    angle=rig.yaw;send({type:'move',...worldAxis(held,angle)});
  }};
}
