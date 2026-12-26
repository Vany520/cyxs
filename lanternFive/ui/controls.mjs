import {el} from '../../lanternBox/ui/ink.mjs';
import {popup} from './paper.mjs';

const directions={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],
  KeyD:[1,0],ArrowRight:[1,0],KeyA:[-1,0],ArrowLeft:[-1,0]};
const hot={KeyQ:'swap',KeyE:'interact',Space:'jump',KeyC:'look',KeyR:'home',KeyM:'journal',
  KeyH:'peek',KeyF:'wave',KeyG:'album',Escape:'escape'};
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
function keys(run,vector){
  const pressed=new Set();
  function refresh(){
    let x=0,z=0;
    for(const code of pressed){x+=directions[code][0];z+=directions[code][1]}
    vector(x,z);
  }
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(popup().open){
      if(e.key==='Enter'&&e.target.id==='joinCode')run('joinRoom');
      return;
    }
    const key=e.code;
    if(key==='Space'&&e.target.matches('button:focus-visible'))return;
    if(hot[key]||directions[key])e.preventDefault();
    if(e.repeat)return;
    if(directions[key]){pressed.add(key);refresh();return}
    if(/^Digit[1-9]$/.test(key))el('puzzle').querySelectorAll('[data-option]')[Number(e.key)-1]?.click();
    if(hot[key])run(hot[key]);
  });
  window.addEventListener('keyup',e=>{if(pressed.delete(e.code))refresh()});
  return ()=>pressed.clear();
}
function joystick(vector){
  const stick=el('stick'),knob=stick.firstElementChild;
  let touch;
  function move(e){
    if(e.pointerId!==touch)return;
    const box=stick.getBoundingClientRect(),r=box.width/2;
    const x=e.clientX-box.left-r,z=e.clientY-box.top-r;
    const s=Math.max(r*.54,Math.hypot(x,z));
    knob.style.transform=`translate(${x/s*r*.54}px,${z/s*r*.54}px)`;
    vector(x/s,z/s);
  }
  function reset(){touch=null;knob.style.transform='';vector(0,0)}
  stick.onpointerdown=e=>{touch=e.pointerId;stick.setPointerCapture(touch);move(e)};
  stick.onpointermove=move;
  stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===touch)reset()};
  return reset;
}
function canvasEvents(rig,run,release){
  const canvas=el('world'),pointers=new Map();
  let dragged=false,length=0;
  const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    dragged=pointers.size>1;if(dragged)length=gap();
  };
  canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const x=e.clientX,y=e.clientY,dx=x-prev.x,dy=y-prev.y;
    if(!dragged&&Math.hypot(dx,dy)<5)return;
    pointers.set(e.pointerId,{x,y});dragged=true;
    if(pointers.size===1)rig.drag(dx,dy);
    else{const next=gap();rig.zoom(length/Math.max(1,next));length=next}
  };
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)||dragged||popup().open)return;
    const cmd=rig.click(e.clientX,e.clientY);
    if(cmd){release();run('canvas',cmd)}
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();rig.zoom(Math.exp(clamp(e.deltaY,-200,200)*.0015))};
}
export function controls({run,send,rig}){
  let move=null,active=false;
  const vector=(x,z)=>{move={x,z}};
  const clear=keys(run,vector),stick=joystick(vector);
  function release(){
    clear();stick();move=null;
    if(active)send({type:'move',x:0,z:0});
    active=false;
  }
  window.addEventListener('blur',release);
  window.addEventListener('resize',()=>{release();rig.resize()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
  canvasEvents(rig,run,release);
  el('game').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&!b.disabled)run(b.dataset.act||b.id,b.dataset);
  });
  return {release,step(){
    if(!move)return;
    const {x,z}=move,s=Math.sin(rig.yaw),c=Math.cos(rig.yaw);move=null;
    active=!!(x||z);send({type:'move',x:c*x+s*z,z:c*z-s*x});
  }};
}
