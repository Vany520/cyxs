import {localPoint} from '../../display.js';
import {$} from './common.js';
const buttons={Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyE:'call',KeyR:'rescue',Tab:'swap',KeyQ:'swap',
  KeyC:'center',Escape:'pause',Enter:'chat',KeyF:'quest',KeyJ:'leftOar',KeyK:'rightOar',KeyH:'clue'};
const arrows=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
const acts=['jump','dash','call','rescue'];
function joystick(stick,change){
  const knob=stick.firstElementChild;let finger=null;
  function adjust(e){
    if(finger!==e.pointerId)return;
    const [x,y]=localPoint(e),rect=stick.getBoundingClientRect();
    const [cx,cy]=localPoint({clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2});
    const r=rect.width*.295,mag=Math.hypot(x-cx,y-cy),scale=mag<r*.11?0:1/Math.max(r,mag);
    const a=(x-cx)*scale,b=(y-cy)*scale;
    knob.style.transform=`translate(${a*r}px,${b*r}px)`;change([a,b]);
  }
  function release(e){
    if(e&&finger!==e.pointerId)return;
    finger=null;knob.style.transform='';change([0,0]);
  }
  stick.onpointerdown=e=>{if(finger!=null)return;finger=e.pointerId;stick.setPointerCapture(finger);adjust(e)};
  stick.onpointermove=adjust;stick.onpointercancel=stick.onlostpointercapture=release;
  return release;
}
function look(api){
  let start,last=0;const canvas=$('world');
  canvas.onpointerdown=e=>{
    if(!api.can())return;
    const now=performance.now();if(now-last<255)api.center();last=now;
    start=[...localPoint(e),e.pointerId];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(start?.[2]!==e.pointerId)return;
    const [x,y]=localPoint(e);api.turn(x-start[0],y-start[1]);start=[x,y,e.pointerId];
  };
  canvas.onlostpointercapture=()=>{start=null};
  canvas.onwheel=e=>{if(api.can()){e.preventDefault();api.zoom(Math.exp(e.deltaY*.001))}};
  return ()=>{start=null};
}
export function controls(api){
  const keys=new Set(),fingers=new Map();let axis=[0,0];
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  function move(act){
    if(!api.can())return;
    const x=axis[0]+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const z=axis[1]+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    const a=api.yaw(),c=Math.cos(a),d=Math.sin(a),m=Math.max(1,Math.hypot(x,z));
    const held=keys.has('Space')||[...fingers.values()].includes('jump');
    api.move([(x*c+z*d)/m,(z*c-x*d)/m,held],act);
  }
  const release=joystick($('stick'),a=>{axis=a;move()}),stopView=look(api);
  function keyboardOff(){keys.clear();move()}
  function cancel(){
    keys.clear();fingers.clear();stopView();release();api.stop();
    document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));
  }
  function route(name){
    if(!api.can())return;
    if(acts.includes(name))move(name);
    else if(name==='leftOar'||name==='rightOar')api.row(+(name==='rightOar'));
    else if(!$(name).hidden)$(name).click();
  }
  window.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||e.isComposing||!api.can()||e.altKey||e.ctrlKey||e.metaKey)return;
    if(!buttons[e.code]&&!arrows.includes(e.code))return;
    e.preventDefault();if(e.repeat)return;keys.add(e.code);if(buttons[e.code])route(buttons[e.code]);else move();
  });
  window.addEventListener('keyup',e=>{if(keys.delete(e.code))move()});window.addEventListener('blur',cancel);
  for(const id of ['jump','dash','call','leftOar','rightOar']){
    const el=$(id);
    el.onpointerdown=e=>{
      e.preventDefault();if(!api.can())return;el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,id);
      el.classList.add('pressed');route(id);
    };
    el.onpointercancel=el.onlostpointercapture=e=>{fingers.delete(e.pointerId);el.classList.remove('pressed');move()};
    el.onclick=e=>{if(e.detail===0)route(id)};
  }
  return {cancel,move,keyboardOff};
}
