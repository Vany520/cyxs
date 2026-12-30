import {el} from '../../../lanternBox/ui/ink.mjs';

const threshold=8;
function available(ctx){
  if(!ctx?.firstPerson||!ctx.p.item||ctx.s.done||ctx.pair||ctx.arrangement)return false;
  const {file}=ctx.s,game=el('game');
  return file.maker>=0&&file.used<0&&game.classList.contains('clearLens')&&!game.classList.contains('examining')&&
    !document.pointerLockElement&&!el('popup').open&&el('chat').hidden;
}
function point(canvas,e){
  const {left,top,width,height}=canvas.getBoundingClientRect();
  return {x:(e.clientX-left)*2/width-1,y:1-(e.clientY-top)*2/height};
}
// 只在握住器具时接管指针。场景其他位置仍由原有的转头、点选、缩放处理。
export function reach(rig,canvas,contact){
  let live,grab;
  function cancel(){grab=null;canvas.classList.remove('carrying')}
  function current(ctx){
    return grab&&available(ctx)&&grab.root===ctx.root&&grab.seat===ctx.p.seat&&grab.key===ctx.p.item;
  }
  function start(e){
    if(grab)return cancel();
    if(!e.isPrimary||e.button!==0||!available(live)||!rig.overLamp(e.clientX,e.clientY))return;
    e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,seat:live.p.seat,key:live.p.item,root:live.root};
  }
  function move(e){
    if(grab?.id!==e.pointerId)return;
    if(!grab.at&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<threshold)return;
    grab.at=point(canvas,e);canvas.classList.add('carrying');
  }
  function finish(e){
    if(grab?.id!==e.pointerId)return;
    const valid=current(live),{at,key}=grab;cancel();
    if(!valid||document.elementFromPoint(e.clientX,e.clientY)!==canvas)return;
    if(at&&!contact(point(canvas,e),key))return;
    rig.useHeld(key);
  }
  canvas.addEventListener('pointerdown',start,true);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',finish);
  for(const name of ['pointercancel','lostpointercapture']){
    canvas.addEventListener(name,e=>{if(grab?.id===e.pointerId)cancel()});
  }
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  document.addEventListener('visibilitychange',cancel);
  return ctx=>{
    live=ctx;if(grab&&!current(ctx))cancel();
    ctx.reach=grab?.at;
  };
}
