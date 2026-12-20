import {localPoint} from '../display.js';
const $=id=>document.getElementById(id);
const map={Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyE:'call',KeyR:'rescue',Tab:'swap',KeyQ:'swap',KeyC:'center',Escape:'pause',Enter:'chat',KeyF:'quest',KeyJ:'leftOar',KeyK:'rightOar'};
const arrows=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
export function controls(api){
  const keys=new Set(),fingers=new Map(),stick=$('stick'),knob=stick.firstElementChild;
  let start,axis=[0,0],last=0,stickId=null;
  const held=()=>keys.has('Space')||[...fingers.values()].includes('jump');
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  function axisNow(){
    const x=axis[0]+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const z=axis[1]+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    const a=api.yaw(),c=Math.cos(a),d=Math.sin(a),m=Math.max(1,Math.hypot(x,z));
    return [(x*c+z*d)/m,(z*c-x*d)/m,held()];
  }
  function move(act){if(api.can())api.move(axisNow(),act)}
  function cancel(){
    keys.clear();fingers.clear();start=null;axis=[0,0];stickId=null;knob.style.transform='';
    document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));api.stop();
  }
  function route(name){
    if(!api.can())return;
    if(['jump','dash','call','rescue'].includes(name))move(name);
    else if(name==='leftOar'||name==='rightOar')api.row(+(name==='rightOar'));
    else if(!$(name).hidden)$(name).click();
  }
  window.addEventListener('keydown',e=>{
    if(e.target.tagName==='INPUT'||document.querySelector('dialog[open]')||!api.can()||e.altKey||e.ctrlKey||e.metaKey)return;
    if(!map[e.code]&&!arrows.includes(e.code))return;
    e.preventDefault();if(e.repeat)return;keys.add(e.code);if(map[e.code])route(map[e.code]);else move();
  });
  window.addEventListener('keyup',e=>{if(keys.delete(e.code))move()});
  window.addEventListener('blur',cancel);
  function handle(e){
    if(e.pointerId!==stickId)return;
    const [x,y]=localPoint(e),rect=stick.getBoundingClientRect();
    const [cx,cy]=localPoint({clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2});
    const r=rect.width*.295,mag=Math.max(r,Math.hypot(x-cx,y-cy));axis=[(x-cx)/mag,(y-cy)/mag];
    knob.style.transform=`translate(${axis[0]*r}px,${axis[1]*r}px)`;move();
  }
  stick.onpointerdown=e=>{if(stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);handle(e)};
  stick.onpointermove=handle;
  stick.onlostpointercapture=e=>{if(stickId===e.pointerId){stickId=null;axis=[0,0];knob.style.transform='';move()}};
  for(const id of ['jump','dash','call','leftOar','rightOar']){
    const el=$(id);
    el.onpointerdown=e=>{e.preventDefault();if(!api.can())return;el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,id);el.classList.add('pressed');route(id)};
    el.onlostpointercapture=e=>{fingers.delete(e.pointerId);el.classList.remove('pressed');move()};
    el.onclick=e=>{if(e.detail===0)route(id)};
  }
  const world=$('world');
  world.onpointerdown=e=>{if(!api.can())return;const now=performance.now();if(now-last<280)api.center();last=now;start=[...localPoint(e),e.pointerId];world.setPointerCapture(e.pointerId)};
  world.onpointermove=e=>{
    if(start?.[2]!==e.pointerId)return;
    const [x,y]=localPoint(e);api.turn(x-start[0],y-start[1]);start=[x,y,e.pointerId];
  };
  world.onlostpointercapture=()=>{start=null};world.onwheel=e=>{if(api.can()){e.preventDefault();api.zoom(Math.exp(e.deltaY*.001))}};
  return {cancel,move};
}
